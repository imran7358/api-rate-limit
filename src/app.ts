import express from "express";
import { connectRedis } from "./redis";
import { limiter } from "./middleware";

const app = express();
app.use(express.json());

app.post("/login", limiter({ capacity: 5, refillRate: 1 / 60 }), (req, res) => {
  res.send("login ok");
});

app.get("/search", limiter({ capacity: 1, refillRate: 1/60 }), (req, res) => {
  res.send("search ok");
});

async function start() {
  await connectRedis();
  app.listen(3000, () => console.log("Server running on :3000"));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
