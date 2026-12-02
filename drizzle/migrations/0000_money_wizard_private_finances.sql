DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['mw_accounts','mw_income_streams','mw_expenses','mw_categories','mw_debts','mw_debt_payments','mw_savings_accounts','mw_goals','mw_bills','mw_businesses','mw_business_scenarios','mw_business_months','mw_business_assumptions','mw_hires'] LOOP EXECUTE format('CREATE TABLE IF NOT EXISTS public.%I (user_id uuid NOT NULL, id text NOT NULL, data jsonb NOT NULL DEFAULT ''{}'', position integer NOT NULL DEFAULT 0, PRIMARY KEY(user_id,id))',t); EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated',t); EXECUTE format('GRANT ALL ON public.%I TO service_role',t); EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t); EXECUTE format('DO $p$ BEGIN CREATE POLICY owner_access ON public.%I FOR ALL TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $p$',t); END LOOP; END $$;
CREATE TABLE IF NOT EXISTS public.mw_dashboard_layouts (user_id uuid NOT NULL, device text NOT NULL, data jsonb NOT NULL DEFAULT '{}', PRIMARY KEY(user_id,device));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mw_dashboard_layouts TO authenticated;
GRANT ALL ON public.mw_dashboard_layouts TO service_role;
ALTER TABLE public.mw_dashboard_layouts ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN CREATE POLICY owner_access ON public.mw_dashboard_layouts FOR ALL TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE OR REPLACE FUNCTION public.replace_finance_bundle(bundle jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE collection text; tbl text; item jsonb; ordinal integer; uid uuid := auth.uid();
BEGIN
IF uid IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
FOREACH collection IN ARRAY ARRAY['accounts','income_streams','expenses','categories','debts','debt_payments','savings_accounts','goals','bills','businesses','business_scenarios','business_months','business_assumptions','hires'] LOOP
tbl := 'mw_' || collection;
IF jsonb_typeof(bundle->collection) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Invalid collection %',collection; END IF;
IF jsonb_array_length(bundle->collection)>1000 THEN RAISE EXCEPTION 'Too many items'; END IF;
EXECUTE format('DELETE FROM public.%I WHERE user_id=$1',tbl) USING uid;
ordinal:=0;
FOR item IN SELECT value FROM jsonb_array_elements(bundle->collection) LOOP
IF jsonb_typeof(item->'id') IS DISTINCT FROM 'string' OR jsonb_typeof(item->'name') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'Invalid item'; END IF;
EXECUTE format('INSERT INTO public.%I (user_id,id,data,position) VALUES ($1,$2,$3,$4)',tbl) USING uid,item->>'id',item,ordinal;
ordinal:=ordinal+1;
END LOOP;
END LOOP;
END; $$;
REVOKE ALL ON FUNCTION public.replace_finance_bundle(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.replace_finance_bundle(jsonb) TO authenticated;
