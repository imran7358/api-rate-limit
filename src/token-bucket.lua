local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

-- fetch existing tokens
local data = redis.call("HMGET", KEYS[1], "tokens", "ts")
local tokens = tonumber(data[1])
local ts = tonumber(data[2])

if not tokens then
  tokens = capacity
  ts = now
end

-- refill tokens
local delta = now - ts
tokens = math.min(capacity, tokens + delta * refill_rate)

-- check if allowed
local allowed = 0
if tokens >= 1 then
  tokens = tokens - 1
  allowed = 1
end

-- save updated state
redis.call("HMSET", KEYS[1], "tokens", tokens, "ts", now)

-- set TTL to 2 * time to refill full bucket
local ttl = math.ceil(capacity / refill_rate * 2)
redis.call("EXPIRE", KEYS[1], ttl)

return {allowed, tokens}
