-- One entry per finished play, already sorted by day (IST), group and score, so the TV reads only the rows it shows.
-- The leaderboard query in src/worker.js must use the same day expression and the same WHERE terms.
CREATE INDEX idx_sessions_top ON sessions ((created_at + 19800000) / 86400000, mode, score DESC, updated_at)
  WHERE hidden = 0 AND answered > 0;
