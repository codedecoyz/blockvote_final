-- Supabase Schema for BlockVote Application
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create proposals table
CREATE TABLE IF NOT EXISTS proposals (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  blockchain_address TEXT,
  is_active BOOLEAN DEFAULT true,
  total_votes INTEGER DEFAULT 0,
  chain_txn_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create voting_options table
CREATE TABLE IF NOT EXISTS voting_options (
  id SERIAL PRIMARY KEY,
  proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  vote_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
  id SERIAL PRIMARY KEY,
  proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  option_id INTEGER NOT NULL REFERENCES voting_options(id) ON DELETE CASCADE,
  voter_address TEXT NOT NULL,
  blockchain_tx_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(proposal_id, voter_address)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_proposals_is_active ON proposals(is_active);
CREATE INDEX IF NOT EXISTS idx_proposals_ends_at ON proposals(ends_at);
CREATE INDEX IF NOT EXISTS idx_voting_options_proposal_id ON voting_options(proposal_id);
CREATE INDEX IF NOT EXISTS idx_votes_proposal_id ON votes(proposal_id);
CREATE INDEX IF NOT EXISTS idx_votes_option_id ON votes(option_id);
CREATE INDEX IF NOT EXISTS idx_votes_voter_address ON votes(voter_address);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for proposals table
DROP TRIGGER IF EXISTS update_proposals_updated_at ON proposals;
CREATE TRIGGER update_proposals_updated_at
  BEFORE UPDATE ON proposals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE voting_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access to proposals" ON proposals
  FOR SELECT USING (true);

CREATE POLICY "Allow public read access to voting_options" ON voting_options
  FOR SELECT USING (true);

CREATE POLICY "Allow public read access to votes" ON votes
  FOR SELECT USING (true);

-- Create policies for insert/update/delete (you can customize these based on your auth needs)
CREATE POLICY "Allow public insert to proposals" ON proposals
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to proposals" ON proposals
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete to proposals" ON proposals
  FOR DELETE USING (true);

CREATE POLICY "Allow public insert to voting_options" ON voting_options
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to voting_options" ON voting_options
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete to voting_options" ON voting_options
  FOR DELETE USING (true);

CREATE POLICY "Allow public insert to votes" ON votes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to votes" ON votes
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete to votes" ON votes
  FOR DELETE USING (true);
