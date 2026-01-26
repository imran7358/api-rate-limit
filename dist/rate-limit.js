"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimit = rateLimit;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const redis_1 = require("./redis");
const lua = fs_1.default.readFileSync(path_1.default.join(__dirname, "token-bucket.lua"), "utf8");
async function rateLimit({ key, capacity, refillRate }) {
    const now = Math.floor(Date.now() / 1000);
    const result = await redis_1.redis.eval(lua, {
        keys: [key],
        arguments: [capacity.toString(), refillRate.toString(), now.toString()],
    });
    // Ensure numeric values
    const [allowedRaw, remainingRaw] = result;
    const allowed = Number(allowedRaw) === 1;
    const remaining = Math.floor(Number(remainingRaw));
    return { allowed, remaining };
}
