-- 0.17.1 A27. PREPROD ONLY until reviewed. No data deletion.
BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE t9a_private.tmt_demo_templates_v14 ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;
ALTER TABLE t9a_private.tmt_demo_sessions_v14 ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;
ALTER TABLE t9a_private.tmt_demo_sessions_v14 ALTER COLUMN last_seen_at SET DEFAULT clock_timestamp();
-- Patch only exact, expected fragments of the existing functions. Abort on drift.
DO $migration$
DECLARE
 def text;
 old_fragment text;
 new_fragment text;
 target regprocedure;
BEGIN
 target := 'public.tmt_demo_list_v14()'::regprocedure;
 def := pg_catalog.pg_get_functiondef(target);
 old_fragment := $old$'token',t.token,'name',t.name,'team_size'$old$;
 new_fragment := $new$'token',t.token,'name',t.name,'is_public',t.is_public,'inactive_sessions',(SELECT count(*) FROM t9a_private.tmt_demo_sessions_v14 s WHERE s.token=t.token AND s.last_seen_at < now()-interval '30 days'),'team_size'$new$;
 IF strpos(def,new_fragment)=0 THEN
   IF length(def)-length(replace(def,old_fragment,''))<>length(old_fragment) THEN RAISE EXCEPTION 'Unexpected definition: %', target; END IF;
   EXECUTE replace(def,old_fragment,new_fragment);
 END IF;
 target := 'public.tmt_demo_open_v14(text)'::regprocedure;
 def := pg_catalog.pg_get_functiondef(target);
 old_fragment := $old$IF FOUND THEN RETURN jsonb_build_object('tournament_id',sess.tournament_id$old$;
 new_fragment := $new$IF FOUND THEN
 UPDATE t9a_private.tmt_demo_sessions_v14 SET last_seen_at=clock_timestamp() WHERE token=p_token AND user_id=u AND (last_seen_at IS NULL OR last_seen_at < clock_timestamp()-interval '5 minutes');
 RETURN jsonb_build_object('tournament_id',sess.tournament_id$new$;
 IF strpos(def,new_fragment)=0 THEN
   IF length(def)-length(replace(def,old_fragment,''))<>length(old_fragment) THEN RAISE EXCEPTION 'Unexpected definition: %', target; END IF;
   EXECUTE replace(def,old_fragment,new_fragment);
 END IF;
END $migration$;
CREATE OR REPLACE FUNCTION public.tmt_demo_catalog_v171() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('token',t.token,'name',t.name,'team_size',t.team_size) ORDER BY t.name,t.token),'[]'::jsonb)
 FROM t9a_private.tmt_demo_templates_v14 t WHERE t.is_public AND t.revoked_at IS NULL;
$$;
REVOKE ALL ON FUNCTION public.tmt_demo_catalog_v171() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tmt_demo_catalog_v171() TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.tmt_demo_visibility_v171(p_token text,p_public boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT t9a_private.is_admin() THEN RAISE EXCEPTION 'Accès refusé' USING ERRCODE='42501'; END IF;
 IF p_public IS NULL OR p_token IS NULL OR p_token !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid parameters' USING ERRCODE='22023'; END IF;
 UPDATE t9a_private.tmt_demo_templates_v14 SET is_public=p_public WHERE token=p_token AND revoked_at IS NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'Démonstration indisponible' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('is_public',p_public);
END $$;
REVOKE ALL ON FUNCTION public.tmt_demo_visibility_v171(text,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tmt_demo_visibility_v171(text,boolean) TO authenticated;
REVOKE ALL ON FUNCTION public.tmt_demo_list_v14() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.tmt_demo_list_v14() TO authenticated;
REVOKE ALL ON FUNCTION public.tmt_demo_open_v14(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.tmt_demo_open_v14(text) TO authenticated;
COMMIT;
