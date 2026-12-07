CREATE TABLE public.admin_todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  site_id uuid REFERENCES public.construction_sites(id) ON DELETE CASCADE,
  due_date date NOT NULL,
  title text NOT NULL,
  detail text,
  link text,
  done_at timestamptz,
  done_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, site_id, due_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_todos TO authenticated;
GRANT ALL ON public.admin_todos TO service_role;
ALTER TABLE public.admin_todos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin gestisce todo" ON public.admin_todos FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));