-- Legal cases analysis table
CREATE TABLE IF NOT EXISTS legal_analysis (
  id SERIAL PRIMARY KEY,
  case_name TEXT NOT NULL,
  citation TEXT,
  court TEXT,
  case_date DATE,
  user_query TEXT,
  analysis JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  session_id TEXT
);

-- Chat sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMP DEFAULT NOW(),
  last_activity TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_legal_analysis_case_name ON legal_analysis(case_name);
CREATE INDEX IF NOT EXISTS idx_legal_analysis_session ON legal_analysis(session_id);
