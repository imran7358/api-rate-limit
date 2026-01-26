import fs from "fs";
import path from "path";
import { redis } from "./redis";

const lua = fs.readFileSync(path.join(__dirname, "token-bucket.lua"), "utf8");

export interface RateLimitConfig {
  key: string;
  capacity: number;
  refillRate: number; // tokens per second
}

export async function rateLimit({ key, capacity, refillRate }: RateLimitConfig) {
  const now = Math.floor(Date.now() / 1000);

  const resultRaw = (await redis.eval(lua, {
    keys: [key],
    arguments: [capacity.toString(), refillRate.toString(), now.toString()],
  })) as Array<number>;

    console.log('Lua eval result:', resultRaw);  // <--- Add this log


  if (!Array.isArray(resultRaw) || resultRaw.length !== 2) {
    throw new Error("Unexpected result from Lua script");
  }

  const [allowedRaw, remainingRaw] = resultRaw;
  const allowed = Number(allowedRaw) === 1;
  const remaining = Math.floor(Number(remainingRaw));
    console.log(`allowed: ${allowed}, remaining: ${remaining}`); // <--- And this log


  return { allowed, remaining };
}
