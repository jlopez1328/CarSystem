CREATE TABLE public.cdc_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number bigint GENERATED ALWAYS AS IDENTITY,
  contact_name text NOT NULL,
  contact text NOT NULL,
  vehicle text NOT NULL,
  need text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  summary text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Nueva',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cdc_quotes TO authenticated;
GRANT ALL ON public.cdc_quotes TO service_role;
ALTER TABLE public.cdc_quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotes_team_read ON public.cdc_quotes FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) OR (select public.has_role((select auth.uid()), 'advisor')));
CREATE INDEX cdc_quotes_created_idx ON public.cdc_quotes (created_at desc);