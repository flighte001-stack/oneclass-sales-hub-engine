
do $$ declare c record; begin
 for c in select conname from pg_constraint where conrelid='public.role_permissions'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%module%'
 loop execute format('alter table public.role_permissions drop constraint %I',c.conname); end loop;
end $$;
