with expected(schema_name, table_name) as (
  values
    ('public', 'skills'),
    ('public', 'projects'),
    ('public', 'certificates'),
    ('public', 'Visitors'),
    ('storage', 'objects')
), relations as (
  select e.*, c.oid, c.relrowsecurity
  from expected e
  left join pg_namespace n on n.nspname = e.schema_name
  left join pg_class c on c.relnamespace = n.oid
    and c.relname = e.table_name and c.relkind in ('r', 'p')
), client_roles as (
  select oid, rolname from pg_roles where rolname in ('anon', 'authenticated')
), audit as (
  select 'table' as category, schema_name || '.' || table_name as resource,
         jsonb_build_object(
           'exists', t.oid is not null,
           'rls_enabled', t.relrowsecurity,
           'table_grants', (
             select jsonb_object_agg(r.rolname, jsonb_build_object(
               'select', has_table_privilege(r.oid, t.oid, 'SELECT'),
               'insert', has_table_privilege(r.oid, t.oid, 'INSERT'),
               'update', has_table_privilege(r.oid, t.oid, 'UPDATE'),
               'delete', has_table_privilege(r.oid, t.oid, 'DELETE')
             )) from client_roles r
           ),
           'policies', coalesce((
             select jsonb_agg(jsonb_build_object(
               'name', p.policyname, 'roles', p.roles, 'command', p.cmd,
               'mode', p.permissive, 'using', p.qual, 'check', p.with_check
             ) order by p.policyname)
             from pg_policies p
             where p.schemaname = t.schema_name and p.tablename = t.table_name
           ), '[]'::jsonb)
         ) as details
  from relations t

  union all

  select 'bucket', expected_bucket.id, jsonb_build_object(
    'exists', b.id is not null, 'public', b.public,
    'file_size_limit', b.file_size_limit, 'allowed_mime_types', b.allowed_mime_types
  )
  from (values ('Certificates'), ('project-images')) as expected_bucket(id)
  left join storage.buckets b on b.id = expected_bucket.id

  union all

  select 'visitor_column', column_name, jsonb_build_object(
    'type', data_type, 'nullable', is_nullable, 'default', column_default,
    'identity', is_identity, 'generated', is_generated
  )
  from information_schema.columns
  where table_schema = 'public' and table_name = 'Visitors'

  union all

  select 'rpc', 'public.yns_is_portfolio_admin()', jsonb_build_object(
    'exists', p.oid is not null, 'returns_boolean', p.prorettype = 'boolean'::regtype,
    'security_definer', p.prosecdef,
    'execute', (
      select jsonb_object_agg(r.rolname, has_function_privilege(r.oid, p.oid, 'EXECUTE'))
      from client_roles r
    )
  )
  from (select to_regprocedure('public.yns_is_portfolio_admin()') as oid) f
  left join pg_proc p on p.oid = f.oid
)
select category, resource, details
from audit
order by category, resource;
