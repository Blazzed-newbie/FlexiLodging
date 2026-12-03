-- Persistent, server-only rate-limit buckets for serverless API instances.
CREATE TABLE IF NOT EXISTS api_rate_limits (
    bucket_key TEXT NOT NULL,
    route_key TEXT NOT NULL,
    window_started_at BIGINT NOT NULL,
    request_count INTEGER NOT NULL CHECK (request_count >= 0),
    updated_at TEXT NOT NULL,
    PRIMARY KEY (bucket_key, route_key)
);
CREATE INDEX IF NOT EXISTS api_rate_limits_updated_idx ON api_rate_limits(updated_at);
ALTER TABLE api_rate_limits ENABLE ROW LEVEL SECURITY;
