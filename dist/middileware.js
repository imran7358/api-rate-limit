"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.limiter = limiter;
const rate_limit_1 = require("./rate-limit");
function limiter(config) {
    return async (req, res, next) => {
        try {
            const identity = req.user?.id ??
                req.headers["x-api-key"] ??
                req.ip;
            const route = req.route?.path ?? "global";
            const key = `rate:${identity}:${route}`;
            const { allowed, remaining } = await (0, rate_limit_1.rateLimit)({
                key,
                capacity: config.capacity,
                refillRate: config.refillRate,
            });
            res.setHeader("X-RateLimit-Remaining", remaining.toString());
            if (!allowed) {
                res.setHeader("Retry-After", "1");
                return res.status(429).json({ error: "Too many requests" });
            }
            next();
        }
        catch (err) {
            // Redis failure strategy: fail open (change for auth)
            next();
        }
    };
}
