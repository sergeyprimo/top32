-- ============================================================================
-- Supabase Schema + Server-Side PIN Verification RPC (P0 Security)
-- Run in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.drift_state (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at BIGINT NOT NULL DEFAULT 0
);

ALTER TABLE public.drift_state ENABLE ROW LEVEL SECURITY;

-- Public read only; revoke direct anon INSERT/UPDATE (writes go through RPC)
DROP POLICY IF EXISTS "Public read drift_state" ON public.drift_state;
CREATE POLICY "Public read drift_state"
  ON public.drift_state FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anon upsert drift_state" ON public.drift_state;
DROP POLICY IF EXISTS "Anon update drift_state" ON public.drift_state;

REVOKE INSERT, UPDATE, DELETE ON public.drift_state FROM anon, authenticated;
GRANT SELECT ON public.drift_state TO anon, authenticated;

-- Server-side PIN-verified upsert RPC
CREATE OR REPLACE FUNCTION public.save_drift_state(
  p_key TEXT,
  p_data JSONB,
  p_pin_hash TEXT
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_top32 JSONB;
  v_admin_hash TEXT;
  v_judge_hash TEXT;
BEGIN
  IF p_key NOT IN ('top32', 'season') THEN
    RAISE EXCEPTION 'Invalid state key';
  END IF;

  SELECT data INTO v_top32 FROM public.drift_state WHERE key = 'top32';

  v_admin_hash := COALESCE(
    NULLIF(v_top32->>'admin_pin_hash', ''),
    '68b9fed8c8b9fe1a80d7505028882d43cb96982c2eb2ba320282ca51d8f3c83a'
  );
  v_judge_hash := COALESCE(
    NULLIF(v_top32->>'judge_pin_hash', ''),
    '60d80e72b32a4959f74c729a77da97052b02c65bfaed5a0e69a221e8f2239b54'
  );

  IF p_pin_hash IS NULL OR (p_pin_hash <> v_admin_hash AND p_pin_hash <> v_judge_hash) THEN
    RAISE EXCEPTION 'Unauthorized PIN hash';
  END IF;

  INSERT INTO public.drift_state(key, data, updated_at)
  VALUES (p_key, p_data - 'admin_pin' - 'judge_pin', (EXTRACT(EPOCH FROM now()) * 1000)::BIGINT)
  ON CONFLICT (key) DO UPDATE
    SET data = EXCLUDED.data,
        updated_at = EXCLUDED.updated_at;

  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.save_drift_state(TEXT, JSONB, TEXT) TO anon, authenticated;
