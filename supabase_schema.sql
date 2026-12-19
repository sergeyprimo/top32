-- ============================================================================
-- Supabase Schema for Race Crew / Vedro Drift Cup Live Sync (P0)
-- Run once in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.drift_state (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at BIGINT NOT NULL DEFAULT 0
);

-- Enable Row Level Security (public read, anon write guarded by app PINs)
ALTER TABLE public.drift_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read drift_state" ON public.drift_state;
CREATE POLICY "Public read drift_state"
  ON public.drift_state FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anon upsert drift_state" ON public.drift_state;
CREATE POLICY "Anon upsert drift_state"
  ON public.drift_state FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon update drift_state" ON public.drift_state;
CREATE POLICY "Anon update drift_state"
  ON public.drift_state FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Enable Realtime replication for instant (< 300ms) viewer & judge updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.drift_state;

-- Grant REST access to anon & authenticated roles
GRANT SELECT, INSERT, UPDATE ON public.drift_state TO anon, authenticated;
