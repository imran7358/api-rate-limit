"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const redis_1 = require("./redis");
const middileware_1 = require("./middileware");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.post("/login", (0, middileware_1.limiter)({ capacity: 5, refillRate: 1 / 60 }), (req, res) => {
    res.send("login ok");
});
app.get("/search", (0, middileware_1.limiter)({ capacity: 5, refillRate: 2 }), (req, res) => {
    res.send("search ok");
});
async function start() {
    await (0, redis_1.connectRedis)();
    app.listen(3000, () => {
        console.log("Server running on :3000");
    });
}
start();
