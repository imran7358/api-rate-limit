import { Request, Response, NextFunction } from "express";
import { rateLimit } from "./rate-limit";

export function limiter(config: { capacity: number; refillRate: number }) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const identity =
        (req as any).user?.id?.toString() ??
        req.headers["x-api-key"]?.toString() ??
        req.ip ??
        "anon";

      // Use only the route path without query params
      const route = req.route?.path ?? req.path;
      const key = `rate:${identity}:${route}`;

      const { allowed, remaining } = await rateLimit({
        key,
        capacity: config.capacity,
        refillRate: config.refillRate,
      });

      res.setHeader("X-RateLimit-Remaining", remaining.toString());

     if (!allowed) {
  res.setHeader("Retry-After", Math.ceil(1 / config.refillRate).toString());
  return res.status(429).json({ error: "Too many requests" });
}

      next();
    } catch (err) {
      console.error("Rate limiter error:", err);
      next();
    }
  };
}
