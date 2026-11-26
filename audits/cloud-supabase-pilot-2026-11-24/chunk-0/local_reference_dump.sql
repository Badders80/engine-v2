--
-- PostgreSQL database dump
--

\restrict 9Fmug9VQVupqflqjlmyClhfhXu0aVqxEQKNlBA3N0Wxi0pNHPwTCrejRLanjSq9

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: _realtime; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA _realtime;


ALTER SCHEMA _realtime OWNER TO postgres;

--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA auth;


ALTER SCHEMA auth OWNER TO supabase_admin;

--
-- Name: extensions; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA extensions;


ALTER SCHEMA extensions OWNER TO postgres;

--
-- Name: graphql; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA graphql;


ALTER SCHEMA graphql OWNER TO supabase_admin;

--
-- Name: graphql_public; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA graphql_public;


ALTER SCHEMA graphql_public OWNER TO supabase_admin;

--
-- Name: pg_net; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;


--
-- Name: EXTENSION pg_net; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_net IS 'Async HTTP';


--
-- Name: pgbouncer; Type: SCHEMA; Schema: -; Owner: pgbouncer
--

CREATE SCHEMA pgbouncer;


ALTER SCHEMA pgbouncer OWNER TO pgbouncer;

--
-- Name: realtime; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA realtime;


ALTER SCHEMA realtime OWNER TO supabase_admin;

--
-- Name: storage; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA storage;


ALTER SCHEMA storage OWNER TO supabase_admin;

--
-- Name: supabase_functions; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA supabase_functions;


ALTER SCHEMA supabase_functions OWNER TO supabase_admin;

--
-- Name: supabase_migrations; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA supabase_migrations;


ALTER SCHEMA supabase_migrations OWNER TO postgres;

--
-- Name: vault; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA vault;


ALTER SCHEMA vault OWNER TO supabase_admin;

--
-- Name: pg_stat_statements; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_stat_statements WITH SCHEMA extensions;


--
-- Name: EXTENSION pg_stat_statements; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_stat_statements IS 'track planning and execution statistics of all SQL statements executed';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: supabase_vault; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;


--
-- Name: EXTENSION supabase_vault; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION supabase_vault IS 'Supabase Vault Extension';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: aal_level; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.aal_level AS ENUM (
    'aal1',
    'aal2',
    'aal3'
);


ALTER TYPE auth.aal_level OWNER TO supabase_auth_admin;

--
-- Name: code_challenge_method; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.code_challenge_method AS ENUM (
    's256',
    'plain'
);


ALTER TYPE auth.code_challenge_method OWNER TO supabase_auth_admin;

--
-- Name: factor_status; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.factor_status AS ENUM (
    'unverified',
    'verified'
);


ALTER TYPE auth.factor_status OWNER TO supabase_auth_admin;

--
-- Name: factor_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.factor_type AS ENUM (
    'totp',
    'webauthn',
    'phone',
    'recovery_code'
);


ALTER TYPE auth.factor_type OWNER TO supabase_auth_admin;

--
-- Name: oauth_authorization_status; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_authorization_status AS ENUM (
    'pending',
    'approved',
    'denied',
    'expired'
);


ALTER TYPE auth.oauth_authorization_status OWNER TO supabase_auth_admin;

--
-- Name: oauth_client_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_client_type AS ENUM (
    'public',
    'confidential'
);


ALTER TYPE auth.oauth_client_type OWNER TO supabase_auth_admin;

--
-- Name: oauth_registration_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_registration_type AS ENUM (
    'dynamic',
    'manual'
);


ALTER TYPE auth.oauth_registration_type OWNER TO supabase_auth_admin;

--
-- Name: oauth_response_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_response_type AS ENUM (
    'code'
);


ALTER TYPE auth.oauth_response_type OWNER TO supabase_auth_admin;

--
-- Name: one_time_token_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.one_time_token_type AS ENUM (
    'confirmation_token',
    'reauthentication_token',
    'recovery_token',
    'email_change_token_new',
    'email_change_token_current',
    'phone_change_token'
);


ALTER TYPE auth.one_time_token_type OWNER TO supabase_auth_admin;

--
-- Name: close_style; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.close_style AS ENUM (
    'fourteen_day',
    'three_x_remaining'
);


ALTER TYPE public.close_style OWNER TO postgres;

--
-- Name: kyc_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.kyc_status AS ENUM (
    'unverified',
    'pending',
    'verified',
    'failed'
);


ALTER TYPE public.kyc_status OWNER TO postgres;

--
-- Name: payment_model; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.payment_model AS ENUM (
    'subscription_float',
    'upfront'
);


ALTER TYPE public.payment_model OWNER TO postgres;

--
-- Name: status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.status AS ENUM (
    'coming_soon',
    'available',
    'fully_allocated',
    'completed'
);


ALTER TYPE public.status OWNER TO postgres;

--
-- Name: action; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.action AS ENUM (
    'INSERT',
    'UPDATE',
    'DELETE',
    'TRUNCATE',
    'ERROR'
);


ALTER TYPE realtime.action OWNER TO supabase_realtime_admin;

--
-- Name: equality_op; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.equality_op AS ENUM (
    'eq',
    'neq',
    'lt',
    'lte',
    'gt',
    'gte',
    'in',
    'like',
    'ilike',
    'is',
    'match',
    'imatch',
    'isdistinct'
);


ALTER TYPE realtime.equality_op OWNER TO supabase_realtime_admin;

--
-- Name: user_defined_filter; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.user_defined_filter AS (
	column_name text,
	op realtime.equality_op,
	value text,
	negate boolean
);


ALTER TYPE realtime.user_defined_filter OWNER TO supabase_realtime_admin;

--
-- Name: wal_column; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.wal_column AS (
	name text,
	type_name text,
	type_oid oid,
	value jsonb,
	is_pkey boolean,
	is_selectable boolean
);


ALTER TYPE realtime.wal_column OWNER TO supabase_realtime_admin;

--
-- Name: wal_rls; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.wal_rls AS (
	wal jsonb,
	is_rls_enabled boolean,
	subscription_ids uuid[],
	errors text[]
);


ALTER TYPE realtime.wal_rls OWNER TO supabase_realtime_admin;

--
-- Name: buckettype; Type: TYPE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TYPE storage.buckettype AS ENUM (
    'STANDARD',
    'ANALYTICS',
    'VECTOR'
);


ALTER TYPE storage.buckettype OWNER TO supabase_storage_admin;

--
-- Name: email(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.email() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email')
  )::text
$$;


ALTER FUNCTION auth.email() OWNER TO supabase_auth_admin;

--
-- Name: FUNCTION email(); Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON FUNCTION auth.email() IS 'Deprecated. Use auth.jwt() -> ''email'' instead.';


--
-- Name: jwt(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.jwt() RETURNS jsonb
    LANGUAGE sql STABLE
    AS $$
  select 
    coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
    )::jsonb
$$;


ALTER FUNCTION auth.jwt() OWNER TO supabase_auth_admin;

--
-- Name: role(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.role() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text
$$;


ALTER FUNCTION auth.role() OWNER TO supabase_auth_admin;

--
-- Name: FUNCTION role(); Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON FUNCTION auth.role() IS 'Deprecated. Use auth.jwt() -> ''role'' instead.';


--
-- Name: uid(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;


ALTER FUNCTION auth.uid() OWNER TO supabase_auth_admin;

--
-- Name: FUNCTION uid(); Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON FUNCTION auth.uid() IS 'Deprecated. Use auth.jwt() -> ''sub'' instead.';


--
-- Name: grant_pg_cron_access(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.grant_pg_cron_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $$
BEGIN
  IF EXISTS (
    SELECT
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_cron'
  )
  THEN
    grant usage on schema cron to postgres with grant option;

    alter default privileges in schema cron grant all on tables to postgres with grant option;
    alter default privileges in schema cron grant all on functions to postgres with grant option;
    alter default privileges in schema cron grant all on sequences to postgres with grant option;

    alter default privileges for user supabase_admin in schema cron grant all
        on sequences to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on tables to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on functions to postgres with grant option;

    grant all privileges on all tables in schema cron to postgres with grant option;
    revoke all on table cron.job from postgres;
    grant select on table cron.job to postgres with grant option;
    revoke trigger on cron.job_run_details from postgres cascade;
  END IF;
END;
$$;


ALTER FUNCTION extensions.grant_pg_cron_access() OWNER TO supabase_admin;

--
-- Name: FUNCTION grant_pg_cron_access(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.grant_pg_cron_access() IS 'Grants access to pg_cron';


--
-- Name: grant_pg_graphql_access(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.grant_pg_graphql_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $_$
begin
    if not exists (
        select 1
        from pg_catalog.pg_event_trigger_ddl_commands() ev
        join pg_catalog.pg_extension e on ev.objid = e.oid
        where e.extname = 'pg_graphql'
    ) then
        return;
    end if;

    drop function if exists graphql_public.graphql;
    create or replace function graphql_public.graphql(
        "operationName" text default null,
        query text default null,
        variables jsonb default null,
        extensions jsonb default null
    )
        returns jsonb
        language sql
    as $$
        select graphql.resolve(
            query := query,
            variables := coalesce(variables, '{}'),
            "operationName" := "operationName",
            extensions := extensions
        );
    $$;

    -- Attach the wrapper to the extension so DROP EXTENSION cascades to it,
    -- which in turn triggers set_graphql_placeholder to reinstall the "not enabled" stub.
    alter extension pg_graphql add function graphql_public.graphql(text, text, jsonb, jsonb);

    grant usage on schema graphql to postgres, anon, authenticated, service_role;
    grant execute on function graphql.resolve to postgres, anon, authenticated, service_role;
    grant usage on schema graphql to postgres with grant option;
    grant usage on schema graphql_public to postgres with grant option;
end;
$_$;


ALTER FUNCTION extensions.grant_pg_graphql_access() OWNER TO supabase_admin;

--
-- Name: FUNCTION grant_pg_graphql_access(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.grant_pg_graphql_access() IS 'Grants access to pg_graphql';


--
-- Name: grant_pg_net_access(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.grant_pg_net_access() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_net'
  )
  THEN
    GRANT USAGE ON SCHEMA net TO supabase_functions_admin, postgres, anon, authenticated, service_role;

    ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;
    ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;

    ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;
    ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;

    REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
    REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;

    GRANT EXECUTE ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
    GRANT EXECUTE ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
  END IF;
END;
$$;


ALTER FUNCTION extensions.grant_pg_net_access() OWNER TO supabase_admin;

--
-- Name: FUNCTION grant_pg_net_access(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.grant_pg_net_access() IS 'Grants access to pg_net';


--
-- Name: pgrst_ddl_watch(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.pgrst_ddl_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $$
DECLARE
  cmd record;
  obj_schema text;
BEGIN
  FOR cmd IN SELECT * FROM pg_event_trigger_ddl_commands()
  LOOP
    -- triggers and rules have no schema of their own (schema_name is NULL),
    -- so use the schema of the table they belong to
    obj_schema := CASE
      WHEN cmd.object_type IN ('trigger', 'rule')
        THEN (pg_identify_object_as_address(cmd.classid, cmd.objid, cmd.objsubid)).object_names[1]
      ELSE cmd.schema_name
    END;

    IF cmd.command_tag IN (
      'CREATE SCHEMA', 'ALTER SCHEMA'
    , 'CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE'
    , 'CREATE FOREIGN TABLE', 'ALTER FOREIGN TABLE'
    , 'CREATE VIEW', 'ALTER VIEW'
    , 'CREATE MATERIALIZED VIEW', 'ALTER MATERIALIZED VIEW'
    , 'CREATE FUNCTION', 'ALTER FUNCTION'
    , 'CREATE TRIGGER'
    , 'CREATE TYPE', 'ALTER TYPE'
    , 'CREATE RULE'
    , 'COMMENT'
    )
    -- don't notify in case of CREATE TEMP table or other objects created on pg_temp
    -- also exclude any objects inside Supabase schemas
    AND COALESCE(obj_schema, '') NOT IN ('pg_temp', 'auth', 'realtime', '_realtime', 'storage')
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


ALTER FUNCTION extensions.pgrst_ddl_watch() OWNER TO supabase_admin;

--
-- Name: pgrst_drop_watch(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.pgrst_drop_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $$
DECLARE
  obj record;
  obj_schema text;
BEGIN
  FOR obj IN SELECT * FROM pg_event_trigger_dropped_objects()
  LOOP
    -- triggers and rules have no schema of their own (schema_name is NULL),
    -- so use the schema of the table they belonged to
    obj_schema := CASE
      WHEN obj.object_type IN ('trigger', 'rule') THEN obj.address_names[1]
      ELSE obj.schema_name
    END;

    IF obj.object_type IN (
      'schema'
    , 'table'
    , 'foreign table'
    , 'view'
    , 'materialized view'
    , 'function'
    , 'trigger'
    , 'type'
    , 'rule'
    )
    AND obj.is_temporary IS false -- no pg_temp objects
    -- also exclude any objects inside Supabase schemas
    AND COALESCE(obj_schema, '') NOT IN ('pg_temp', 'auth', 'realtime', '_realtime', 'storage')
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


ALTER FUNCTION extensions.pgrst_drop_watch() OWNER TO supabase_admin;

--
-- Name: set_graphql_placeholder(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.set_graphql_placeholder() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $_$
    DECLARE
    graphql_is_dropped bool;
    BEGIN
    graphql_is_dropped = (
        SELECT ev.schema_name = 'graphql_public'
        FROM pg_event_trigger_dropped_objects() AS ev
        WHERE ev.schema_name = 'graphql_public'
    );

    IF graphql_is_dropped
    THEN
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language plpgsql
        as $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;
    END IF;

    END;
$_$;


ALTER FUNCTION extensions.set_graphql_placeholder() OWNER TO supabase_admin;

--
-- Name: FUNCTION set_graphql_placeholder(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.set_graphql_placeholder() IS 'Reintroduces placeholder function for graphql_public.graphql';


--
-- Name: graphql(text, text, jsonb, jsonb); Type: FUNCTION; Schema: graphql_public; Owner: supabase_admin
--

CREATE FUNCTION graphql_public.graphql("operationName" text DEFAULT NULL::text, query text DEFAULT NULL::text, variables jsonb DEFAULT NULL::jsonb, extensions jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    AS $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;


ALTER FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) OWNER TO supabase_admin;

--
-- Name: get_auth(text); Type: FUNCTION; Schema: pgbouncer; Owner: supabase_admin
--

CREATE FUNCTION pgbouncer.get_auth(p_usename text) RETURNS TABLE(username text, password text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
begin
    raise debug 'PgBouncer auth request: %', p_usename;

    return query
    select 
        rolname::text, 
        case when rolvaliduntil < now() 
            then null 
            else rolpassword::text 
        end 
    from pg_authid 
    where rolname=$1 and rolcanlogin;
end;
$_$;


ALTER FUNCTION pgbouncer.get_auth(p_usename text) OWNER TO supabase_admin;

--
-- Name: assert_checkout_acceptance_transition(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_checkout_acceptance_transition() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  if new.stripe_session_id is not null
     and new.stripe_session_id is distinct from old.stripe_session_id
     and new.acceptance_recorded_at is null then
    raise exception 'checkout acceptance must be recorded before Stripe binds the checkout'
      using errcode = '23514';
  end if;

  if old.acceptance_recorded_at is not null and (
    new.pds_accepted_at is distinct from old.pds_accepted_at
    or new.sa_accepted_at is distinct from old.sa_accepted_at
    or new.declarations_accepted is distinct from old.declarations_accepted
    or new.typed_signature is distinct from old.typed_signature
    or new.acceptance_recorded_at is distinct from old.acceptance_recorded_at
  ) then
    raise exception 'checkout acceptance evidence is immutable'
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_checkout_acceptance_transition() OWNER TO postgres;

--
-- Name: assert_dsl_available(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_dsl_available() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
declare
  horse_registered boolean;
  resolved jsonb;
begin
  if new.status <> 'available' then
    return new;
  end if;

  if not new.published then
    raise exception 'dsl % cannot be available: published is false', new.id
      using errcode = '23514';
  end if;

  if new.owner_id is null then
    raise exception 'dsl % cannot be available: no owner is attached to the term sheet', new.id
      using errcode = '23514';
  end if;

  if new.trainer_id is null then
    raise exception 'dsl % cannot be available: no trainer is attached to the term sheet', new.id
      using errcode = '23514';
  end if;

  if new.investor_split is null then
    raise exception 'dsl % cannot be available: investor_split is null', new.id
      using errcode = '23514';
  end if;

  if new.wholesale_monthly_per_percent is null
     or new.wholesale_monthly_per_percent <= 0 then
    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id
      using errcode = '23514';
  end if;

  -- Chunk 3: the expiry is required; the start is stamped at the sale.
  if new.end_date is null then
    raise exception 'dsl % cannot be available: the expiry is not set', new.id
      using errcode = '23514';
  end if;

  if new.payment_model is null or new.close_style is null then
    raise exception 'dsl % cannot be available: the payment model or close style is not set', new.id
      using errcode = '23514';
  end if;

  if new.listed_stake is null or new.min_stake is null or new.step is null
     or new.stake_remaining is null then
    raise exception 'dsl % cannot be available: the stake shape is not set', new.id
      using errcode = '23514';
  end if;

  if new.distribution_schedule is null
     or btrim(new.distribution_schedule) = '' then
    raise exception 'dsl % cannot be available: the distribution schedule is empty', new.id
      using errcode = '23514';
  end if;

  if new.narrative_signoff is null
     or new.narrative_signoff -> 'horse.about_horse' is distinct from 'true'::jsonb
     or new.narrative_signoff -> 'horse.racing_outlook_and_pedigree' is distinct from 'true'::jsonb
     or new.narrative_signoff -> 'horse.race_expectation' is distinct from 'true'::jsonb
     or new.narrative_signoff -> 'trainer.bio' is distinct from 'true'::jsonb
     or new.narrative_approved_at is null
     or btrim(coalesce(new.narrative_approved_hash, '')) = '' then
    raise exception 'dsl % cannot be available: the narrative is not fully approved', new.id
      using errcode = '23514';
  end if;

  select h.registered
    into horse_registered
    from public.horses h
   where h.id = new.horse_id;

  if horse_registered is null then
    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id
      using errcode = '23514';
  end if;

  if horse_registered is distinct from true then
    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id
      using errcode = '23514';
  end if;

  -- The four soft slots are judged on what the deal will print: a deal-local
  -- override counts, and an untouched slot reads through from Records.
  resolved := public.resolve_narrative(new.horse_id, new.id, new.trainer_id);

  if resolved -> 'horse.about_horse' ->> 'text' is null
     or resolved -> 'horse.racing_outlook_and_pedigree' ->> 'text' is null
     or resolved -> 'horse.race_expectation' ->> 'text' is null then
    raise exception 'dsl % cannot be available: the horse narrative is missing one of the three resolved paragraphs',
      new.id
      using errcode = '23514';
  end if;

  if resolved -> 'trainer.bio' ->> 'text' is null then
    raise exception 'dsl % cannot be available: the horse''s trainer has no bio', new.id
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_dsl_available() OWNER TO postgres;

--
-- Name: assert_dsl_not_closed(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_dsl_not_closed() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  if old.closed_at is not null then
    raise exception 'dsl % is closed and cannot be edited', old.id
      using errcode = '23514';
  end if;
  return new;
end;
$$;


ALTER FUNCTION public.assert_dsl_not_closed() OWNER TO postgres;

--
-- Name: assert_dsl_party_roles(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_dsl_party_roles() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  if new.owner_id is not null and not exists (
    select 1 from public.party_roles r
     where r.party_id = new.owner_id and r.role = 'owner'
  ) then
    raise exception 'dsl % cannot attach party %: it does not hold the owner role',
      new.id, new.owner_id
      using errcode = '23514';
  end if;

  if new.trainer_id is not null and not exists (
    select 1 from public.party_roles r
     where r.party_id = new.trainer_id and r.role = 'trainer'
  ) then
    raise exception 'dsl % cannot attach party %: it does not hold the trainer role',
      new.id, new.trainer_id
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_dsl_party_roles() OWNER TO postgres;

--
-- Name: assert_dsl_status_transition(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_dsl_status_transition() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
declare
  horse_registered boolean;
begin
  if tg_op = 'INSERT' then
    if new.status not in ('coming_soon', 'available') then
      raise exception 'dsl % cannot start at %: the initial status is coming_soon or available',
        new.id, new.status
        using errcode = '23514';
    end if;
  elsif new.status <> old.status then
    if not (
      (old.status = 'coming_soon'    and new.status = 'available')
      or (old.status = 'available'   and new.status = 'fully_allocated')
      or (old.status = 'available'   and new.status = 'coming_soon')
      or (old.status = 'fully_allocated' and new.status = 'completed')
      or (old.status = 'available'   and new.status = 'completed')
    ) then
      raise exception 'dsl % cannot move from % to %', new.id, old.status, new.status
        using errcode = '23514';
    end if;
  end if;

  select h.registered into horse_registered
    from public.horses h
   where h.id = new.horse_id;

  if horse_registered is distinct from true and new.status <> 'coming_soon' then
    raise exception 'dsl % cannot sit at %: horse % is not registered', new.id, new.status, new.horse_id
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_dsl_status_transition() OWNER TO postgres;

--
-- Name: assert_horse_editable(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_horse_editable() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  if (
       new.registered is distinct from true
       or btrim(coalesce(new.about_horse, '')) = ''
       or btrim(coalesce(new.racing_outlook_and_pedigree, '')) = ''
       or btrim(coalesce(new.race_expectation, '')) = ''
     ) and exists (
       select 1 from public.dsls d
        where d.horse_id = new.id and d.status = 'available'
     ) then
    raise exception 'horse % cannot lose a required field while an Available DSL depends on it',
      new.id
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_horse_editable() OWNER TO postgres;

--
-- Name: assert_party_editable(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_party_editable() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
declare
  is_trainer boolean;
  is_owner boolean;
begin
  select exists (select 1 from public.party_roles r where r.party_id = new.id and r.role = 'trainer')
    into is_trainer;
  select exists (select 1 from public.party_roles r where r.party_id = new.id and r.role = 'owner')
    into is_owner;

  -- Ruling 16: non-empty edits flow; only *blanking* a required field is
  -- refused. The comparison is against OLD, so a field that was already empty
  -- does not block an unrelated edit.
  if is_trainer and (
       (btrim(coalesce(old.display_name, '')) <> '' and btrim(coalesce(new.display_name, '')) = '')
       or (btrim(coalesce(old.company, '')) <> '' and btrim(coalesce(new.company, '')) = '')
       or (btrim(coalesce(old.location, '')) <> '' and btrim(coalesce(new.location, '')) = '')
       or (btrim(coalesce(old.bio, '')) <> '' and btrim(coalesce(new.bio, '')) = '')
     ) and exists (
       select 1 from public.dsls d
        where d.trainer_id = new.id and d.status = 'available'
     ) then
    raise exception 'party % cannot blank a required trainer field while an Available DSL depends on it',
      new.id
      using errcode = '23514';
  end if;

  if is_owner and (
       (btrim(coalesce(old.display_name, '')) <> '' and btrim(coalesce(new.display_name, '')) = '')
       or (btrim(coalesce(old.contact, '')) <> '' and btrim(coalesce(new.contact, '')) = '')
     ) and exists (
       select 1 from public.dsls d
        where d.owner_id = new.id and d.status = 'available'
     ) then
    raise exception 'party % cannot blank a required owner field while an Available DSL depends on it',
      new.id
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_party_editable() OWNER TO postgres;

--
-- Name: assert_party_role_removal(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_party_role_removal() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  if old.role = 'trainer' and exists (
    select 1 from public.dsls d
     where d.trainer_id = old.party_id and d.status <> 'completed'
  ) then
    raise exception 'role trainer cannot be removed from party %: a live DSL depends on it',
      old.party_id
      using errcode = '23514';
  end if;

  if old.role = 'owner' and exists (
    select 1 from public.dsls d
     where d.owner_id = old.party_id and d.status <> 'completed'
  ) then
    raise exception 'role owner cannot be removed from party %: a live DSL depends on it',
      old.party_id
      using errcode = '23514';
  end if;

  return old;
end;
$$;


ALTER FUNCTION public.assert_party_role_removal() OWNER TO postgres;

--
-- Name: assert_payment_model_eligible(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_payment_model_eligible() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
declare
  term_months integer;
begin
  -- No term yet: the listing exists but has not been priced.
  if new.term_start is null or new.end_date is null or new.payment_model is null then
    return new;
  end if;

  term_months := public.dsl_term_months(new.term_start, new.end_date);

  if term_months is null then
    raise exception 'a term starts on the 1st and ends on the last day of a month, and the end must follow the start (received % to %)',
      new.term_start, new.end_date
      using errcode = '23514';
  end if;

  if new.payment_model = 'subscription_float' and term_months <= 5 then
    raise exception 'a %-month term must use upfront; subscription_float requires 6 months or more',
      term_months
      using errcode = '23514';
  end if;

  return new;
end;
$$;


ALTER FUNCTION public.assert_payment_model_eligible() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: dsls; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dsls (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    horse_id uuid NOT NULL,
    end_date date,
    term_start date,
    payment_model public.payment_model,
    close_style public.close_style,
    status public.status DEFAULT 'coming_soon'::public.status NOT NULL,
    published boolean DEFAULT false NOT NULL,
    wholesale_monthly_per_percent numeric(10,2),
    wholesale_monthly_total numeric(10,2) GENERATED ALWAYS AS ((wholesale_monthly_per_percent * 100.0)) STORED,
    investor_split numeric(5,2),
    listed_stake numeric(5,2),
    min_stake numeric(5,2),
    step numeric(5,2),
    stake_remaining numeric(5,2),
    distribution_schedule text,
    owner_id uuid,
    trainer_id uuid,
    narrative_signoff jsonb,
    narrative_approved_at timestamp with time zone,
    narrative_approved_hash text,
    narrative_about_horse text,
    narrative_racing_outlook text,
    narrative_race_expectation text,
    narrative_override_meta jsonb,
    closed_at timestamp with time zone,
    closed_reason text,
    closed_by text,
    retail_monthly_per_percent numeric(10,2) GENERATED ALWAYS AS (ceil((wholesale_monthly_per_percent * 1.08))) STORED,
    CONSTRAINT dsls_check CHECK (((stake_remaining >= (0)::numeric) AND (stake_remaining <= listed_stake))),
    CONSTRAINT dsls_investor_split_check CHECK (((investor_split IS NULL) OR ((investor_split >= (50)::numeric) AND (investor_split <= (85)::numeric)))),
    CONSTRAINT dsls_narrative_override_meta_shape CHECK (((narrative_override_meta IS NULL) OR ((jsonb_typeof(narrative_override_meta) = 'object'::text) AND ((((narrative_override_meta - 'horse.about_horse'::text) - 'horse.racing_outlook_and_pedigree'::text) - 'horse.race_expectation'::text) = '{}'::jsonb)))),
    CONSTRAINT dsls_stake_shape_check CHECK (((min_stake > (0)::numeric) AND (step > (0)::numeric) AND (min_stake <= listed_stake) AND (mod(listed_stake, step) = (0)::numeric))),
    CONSTRAINT dsls_wholesale_monthly_per_percent_check CHECK ((wholesale_monthly_per_percent > (0)::numeric))
);


ALTER TABLE public.dsls OWNER TO postgres;

--
-- Name: COLUMN dsls.narrative_signoff; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.narrative_signoff IS 'Four PDS soft slots, each approved: horse.about_horse, horse.racing_outlook_and_pedigree, horse.race_expectation, trainer.bio.';


--
-- Name: COLUMN dsls.narrative_about_horse; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.narrative_about_horse IS 'Deal-local override of horses.about_horse. Null/blank reads through from Records.';


--
-- Name: COLUMN dsls.narrative_racing_outlook; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.narrative_racing_outlook IS 'Deal-local override of horses.racing_outlook_and_pedigree. Null/blank reads through.';


--
-- Name: COLUMN dsls.narrative_race_expectation; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.narrative_race_expectation IS 'Deal-local override of horses.race_expectation. Null/blank reads through.';


--
-- Name: COLUMN dsls.narrative_override_meta; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.narrative_override_meta IS 'Per horse slot: { sourceHash, dismissedHash }. Keys are a subset of the three override slots.';


--
-- Name: COLUMN dsls.closed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.closed_at IS 'Set by the manual close. A closed listing is sold no further.';


--
-- Name: COLUMN dsls.retail_monthly_per_percent; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dsls.retail_monthly_per_percent IS 'Retail per 1% per month: ceil(wholesale * (1 + summed expense rates)), currently wholesale * 1.08.';


--
-- Name: close_dsl(uuid, text, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.close_dsl(p_dsl_id uuid, p_reason text, p_closed_by text) RETURNS public.dsls
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_dsl public.dsls;
  v_row public.checkout_sessions;
  v_held integer;
  v_returned integer;
begin
  if p_reason is null or btrim(p_reason) = '' then
    raise exception 'close_dsl: a reason is required' using errcode = '23514';
  end if;
  if p_closed_by is null or btrim(p_closed_by) = '' then
    raise exception 'close_dsl: a closer is required' using errcode = '23514';
  end if;

  select d.* into v_dsl
    from public.dsls d
   where d.id = p_dsl_id
     for update;

  if v_dsl.id is null then
    raise exception 'dsl % does not exist', p_dsl_id using errcode = '23503';
  end if;

  if v_dsl.closed_at is not null then
    raise exception 'dsl % is already closed', p_dsl_id using errcode = '23514';
  end if;

  if v_dsl.status not in ('coming_soon', 'available', 'fully_allocated') then
    raise exception 'dsl % is % and cannot be closed; a draft, available or fully allocated listing closes',
      p_dsl_id, v_dsl.status using errcode = '23514';
  end if;

  -- Sweep the stale holds for this listing only: expiry returns the stake.
  for v_row in
    update public.checkout_sessions
       set status = 'expired', closed_at = now(), stake_returned_at = now()
     where dsl_id = p_dsl_id
       and status = 'open'
       and expires_at <= now()
    returning *
  loop
    update public.dsls
       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)
     where id = v_row.dsl_id;
  end loop;

  select count(*) filter (where c.stake_returned_at is null),
         count(*) filter (where c.stake_returned_at is not null)
    into v_held, v_returned
    from public.checkout_sessions c
   where c.dsl_id = p_dsl_id
     and (
       c.status = 'open'
       or (c.status = 'paid_unfulfilled' and c.resolved_at is null)
     );

  if v_held + v_returned > 0 then
    raise exception
      'dsl % cannot be closed: % held and % returned unresolved checkout(s) exist',
      p_dsl_id, v_held, v_returned
      using errcode = '23514';
  end if;

  -- A draft closes in place: it never listed, so it gains no terminal status.
  -- This also keeps an unregistered horse's draft closable, which the status
  -- machine would refuse.
  if v_dsl.status = 'coming_soon' then
    update public.dsls
       set closed_at = now(),
           closed_reason = p_reason,
           closed_by = p_closed_by
     where id = p_dsl_id
    returning * into v_dsl;
    return v_dsl;
  end if;

  update public.dsls
     set status = 'completed',
         closed_at = now(),
         closed_reason = p_reason,
         closed_by = p_closed_by
   where id = p_dsl_id
  returning * into v_dsl;

  return v_dsl;
end;
$$;


ALTER FUNCTION public.close_dsl(p_dsl_id uuid, p_reason text, p_closed_by text) OWNER TO postgres;

--
-- Name: dsl_term_months(date, date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.dsl_term_months(term_start date, end_date date) RETURNS integer
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $$
  with counted as (
    select (
      (extract(year from end_date) - extract(year from term_start)) * 12
      + (extract(month from end_date) - extract(month from term_start))
      + 1
    )::integer as months
  )
  select case
    when extract(day from term_start) <> 1 then null
    when end_date <> (date_trunc('month', end_date) + interval '1 month' - interval '1 day')::date then null
    when counted.months < 1 then null
    else counted.months
  end
  from counted
$$;


ALTER FUNCTION public.dsl_term_months(term_start date, end_date date) OWNER TO postgres;

--
-- Name: expire_checkout_stakes(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.expire_checkout_stakes() RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_row public.checkout_sessions;
  v_count integer := 0;
begin
  for v_row in
    update public.checkout_sessions
       set status = 'expired', closed_at = now(), stake_returned_at = now()
     where status = 'open'
       and expires_at <= now()
    returning *
  loop
    update public.dsls
       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)
     where id = v_row.dsl_id;
    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;


ALTER FUNCTION public.expire_checkout_stakes() OWNER TO postgres;

--
-- Name: handle_auth_user_created(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.handle_auth_user_created() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  resolved_name text;
begin
  resolved_name := coalesce(
    nullif(btrim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data->>'name'), '')
  );

  if resolved_name is null then
    raise exception 'signup requires full_name in user metadata'
      using errcode = '23502';
  end if;

  if new.email is null or btrim(new.email) = '' then
    raise exception 'signup requires email on auth.users'
      using errcode = '23502';
  end if;

  insert into public.accounts (id, full_name, email, kyc_status)
  values (new.id, resolved_name, btrim(new.email), 'unverified'::public.kyc_status)
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email;

  return new;
end;
$$;


ALTER FUNCTION public.handle_auth_user_created() OWNER TO postgres;

--
-- Name: narrative_trim(text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.narrative_trim(value text) RETURNS text
    LANGUAGE sql IMMUTABLE
    SET search_path TO ''
    AS $_$
  select nullif(
    regexp_replace(coalesce(value, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g'),
    ''
  );
$_$;


ALTER FUNCTION public.narrative_trim(value text) OWNER TO postgres;

--
-- Name: FUNCTION narrative_trim(value text); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.narrative_trim(value text) IS 'Trim, then a blank string is null. The SQL twin of present() in narrative.ts.';


--
-- Name: checkout_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.checkout_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    stripe_session_id text,
    dsl_id uuid NOT NULL,
    account_id uuid NOT NULL,
    printed_name text NOT NULL,
    email text NOT NULL,
    horse_legal_name text NOT NULL,
    stake numeric(5,2) NOT NULL,
    amount_nzd numeric(10,2) NOT NULL,
    executed_date date NOT NULL,
    pds_markdown text NOT NULL,
    sa_markdown text NOT NULL,
    pds_hash text NOT NULL,
    sa_hash text NOT NULL,
    status text DEFAULT 'open'::text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    closed_at timestamp with time zone,
    stake_returned_at timestamp with time zone,
    resolved_at timestamp with time zone,
    resolved_by text,
    resolution text,
    pds_accepted_at timestamp with time zone,
    sa_accepted_at timestamp with time zone,
    declarations_accepted jsonb,
    typed_signature text,
    acceptance_recorded_at timestamp with time zone,
    CONSTRAINT checkout_acceptance_all_or_nothing CHECK ((num_nonnulls(pds_accepted_at, sa_accepted_at, declarations_accepted, typed_signature, acceptance_recorded_at) = ANY (ARRAY[0, 5]))),
    CONSTRAINT checkout_declarations_is_array CHECK (((declarations_accepted IS NULL) OR ((jsonb_typeof(declarations_accepted) = 'array'::text) AND (jsonb_array_length(declarations_accepted) > 0)))),
    CONSTRAINT checkout_sessions_amount_nzd_check CHECK ((amount_nzd > (0)::numeric)),
    CONSTRAINT checkout_sessions_stake_check CHECK ((stake > (0)::numeric)),
    CONSTRAINT checkout_sessions_status_check CHECK ((status = ANY (ARRAY['open'::text, 'completed'::text, 'expired'::text, 'released'::text, 'paid_unfulfilled'::text]))),
    CONSTRAINT checkout_signature_matches_printed_name CHECK (((typed_signature IS NULL) OR (typed_signature = printed_name)))
);


ALTER TABLE public.checkout_sessions OWNER TO postgres;

--
-- Name: TABLE checkout_sessions; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.checkout_sessions IS 'One Checkout attempt. service_role reads and writes it; no DELETE is granted.';


--
-- Name: COLUMN checkout_sessions.stake_returned_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.checkout_sessions.stake_returned_at IS 'Null while the stake is still held; set when release or expiry returned it (U20).';


--
-- Name: COLUMN checkout_sessions.declarations_accepted; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.checkout_sessions.declarations_accepted IS 'Immutable canonical declaration snapshot accepted with the SA.';


--
-- Name: COLUMN checkout_sessions.typed_signature; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.checkout_sessions.typed_signature IS 'Typed full legal name; must match printed_name.';


--
-- Name: record_checkout_acceptance(uuid, jsonb, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.record_checkout_acceptance(p_checkout_id uuid, p_declarations jsonb, p_typed_signature text) RETURNS public.checkout_sessions
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_row public.checkout_sessions;
begin
  if p_checkout_id is null then
    raise exception 'record_checkout_acceptance: checkout id is required'
      using errcode = '23514';
  end if;
  if p_declarations is null
     or jsonb_typeof(p_declarations) <> 'array'
     or jsonb_array_length(p_declarations) = 0 then
    raise exception 'record_checkout_acceptance: declarations must be a non-empty array'
      using errcode = '23514';
  end if;
  if p_typed_signature is null or btrim(p_typed_signature) = '' then
    raise exception 'record_checkout_acceptance: typed signature is required'
      using errcode = '23514';
  end if;

  update public.checkout_sessions
     set pds_accepted_at = now(),
         sa_accepted_at = now(),
         declarations_accepted = p_declarations,
         typed_signature = btrim(p_typed_signature),
         acceptance_recorded_at = now()
   where id = p_checkout_id
     and status = 'open'
     and stripe_session_id is null
     and acceptance_recorded_at is null
  returning * into v_row;

  if v_row.id is null then
    raise exception 'record_checkout_acceptance: checkout % is missing, already bound or already accepted', p_checkout_id
      using errcode = '23514';
  end if;

  return v_row;
end;
$$;


ALTER FUNCTION public.record_checkout_acceptance(p_checkout_id uuid, p_declarations jsonb, p_typed_signature text) OWNER TO postgres;

--
-- Name: sales; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sales (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    dsl_id uuid NOT NULL,
    user_id uuid NOT NULL,
    printed_name text NOT NULL,
    email text NOT NULL,
    stake numeric(5,2) NOT NULL,
    amount numeric(10,2) NOT NULL,
    stripe_session_id text NOT NULL,
    stripe_identity_id text,
    pds_markdown text NOT NULL,
    sa_markdown text NOT NULL,
    pds_hash text NOT NULL,
    sa_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    checkout_session_id uuid,
    stripe_amount_total numeric(10,2),
    stripe_currency text,
    wholesale_monthly_per_percent numeric(10,2),
    retail_monthly_per_percent numeric(10,2),
    investor_split numeric(5,2),
    listed_stake numeric(5,2),
    min_stake numeric(5,2),
    step numeric(5,2),
    end_date date,
    payment_model_at_sale public.payment_model,
    close_style public.close_style,
    distribution_schedule text,
    term_start date,
    term_end date,
    term_months integer,
    trainer_id uuid,
    owner_id uuid,
    CONSTRAINT sales_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT sales_snapshot_all_or_nothing CHECK ((num_nonnulls(wholesale_monthly_per_percent, retail_monthly_per_percent, investor_split, listed_stake, min_stake, step, end_date, payment_model_at_sale, close_style, distribution_schedule, term_start, term_end, term_months, trainer_id, owner_id) = ANY (ARRAY[0, 15]))),
    CONSTRAINT sales_stake_check CHECK ((stake > (0)::numeric)),
    CONSTRAINT sales_term_shape CHECK (((term_start IS NULL) OR ((term_start = (date_trunc('month'::text, (term_start)::timestamp with time zone))::date) AND (term_end IS NOT NULL) AND (term_months >= 1))))
);


ALTER TABLE public.sales OWNER TO postgres;

--
-- Name: TABLE sales; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.sales IS 'Append-only sale record (H6).';


--
-- Name: COLUMN sales.payment_model_at_sale; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.sales.payment_model_at_sale IS 'The model actually charged: upfront when the listing is upfront or 5 months or less remained at sale (ruling 25).';


--
-- Name: COLUMN sales.term_start; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.sales.term_start IS 'First day of the calendar month the investor bought in. The listing itself carries no start.';


--
-- Name: COLUMN sales.term_months; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.sales.term_months IS 'Remaining full calendar months from term_start to term_end, inclusive.';


--
-- Name: record_sale_atomically(uuid, text, integer, text, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text DEFAULT NULL::text) RETURNS TABLE(outcome text, sale public.sales, reason text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
declare
  v_checkout public.checkout_sessions;
  v_dsl public.dsls;
  v_existing public.sales;
  v_sale public.sales;
  v_term_start date;
  v_term_months integer;
  v_model public.payment_model;
  v_expected_cents numeric;
  v_expected_amount numeric(10, 2);
  v_sold numeric(5, 2);
  v_reason text;
begin
  if p_stripe_session_id is null or btrim(p_stripe_session_id) = '' then
    raise exception 'record_sale_atomically: a Stripe session id is required'
      using errcode = '23514';
  end if;

  -- 1. Resolve and lock the checkout row. The lock is the serialisation
  --    point for a replayed webhook and for a concurrent claim.
  if p_checkout_id is not null then
    select c.* into v_checkout
      from public.checkout_sessions c
     where c.id = p_checkout_id
       for update;
  end if;

  if v_checkout.id is null then
    select c.* into v_checkout
      from public.checkout_sessions c
     where c.stripe_session_id = p_stripe_session_id
       for update;
  end if;

  -- 2. Idempotency, read after the lock so a replay sees the committed sale.
  select s.* into v_existing
    from public.sales s
   where s.stripe_session_id = p_stripe_session_id;

  if v_existing.id is not null then
    return query select 'idempotent_replay'::text, v_existing, null::text;
    return;
  end if;

  -- 3. Nothing bound: the money is real, but no contract can be written.
  if v_checkout.id is null then
    return query select
      'paid_unfulfilled'::text,
      null::public.sales,
      'no checkout session is bound to this Stripe session; no sale was written'::text;
    return;
  end if;

  if v_checkout.status = 'completed' then
    return query select
      'paid_unfulfilled'::text,
      null::public.sales,
      format('checkout %s is already completed but no sale records this Stripe session', v_checkout.id);
    return;
  end if;

  if v_checkout.status = 'paid_unfulfilled' then
    return query select
      'paid_unfulfilled'::text,
      null::public.sales,
      format('checkout %s is already marked paid_unfulfilled', v_checkout.id);
    return;
  end if;

  -- 4. Money checks. A wrong currency or amount is never a sale.
  v_reason := null;

  if p_stripe_currency is null or lower(btrim(p_stripe_currency)) <> 'nzd' then
    v_reason := format(
      'checkout %s was charged in %s, not nzd; no sale was written',
      v_checkout.id, coalesce(p_stripe_currency, 'no currency')
    );
  elsif p_stripe_amount_total_cents is null
        or p_stripe_amount_total_cents <> round(v_checkout.amount_nzd * 100)::integer then
    v_reason := format(
      'checkout %s: Stripe reports %s cents but the bound quote is %s cents; no sale was written',
      v_checkout.id,
      coalesce(p_stripe_amount_total_cents::text, 'no amount'),
      round(v_checkout.amount_nzd * 100)::integer
    );
  end if;

  if v_reason is not null then
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id
       and status in ('open', 'expired', 'released');

    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 5. Only an open hold may become a sale. A released or expired hold has
  --    already returned its stake; the money arrived too late.
  if v_checkout.status <> 'open' then
    v_reason := format(
      'checkout %s is %s: its stake was returned before the money arrived; no sale was written',
      v_checkout.id, v_checkout.status
    );

    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id
       and status in ('expired', 'released');

    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 6. Lock the DSL and read the terms the sale freezes.
  select d.* into v_dsl
    from public.dsls d
   where d.id = v_checkout.dsl_id
     for update;

  if v_dsl.id is null then
    v_reason := format('dsl %s does not exist; no sale was written', v_checkout.dsl_id);
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  if v_dsl.closed_at is not null then
    v_reason := format('dsl %s is closed; no sale was written', v_dsl.id);
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  if v_dsl.status not in ('available', 'fully_allocated') then
    v_reason := format(
      'dsl %s is %s and cannot be sold; no sale was written', v_dsl.id, v_dsl.status
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 7. The stake. The hold already took it out of the listing, but a sale
  --    that would take the listing past its own total is still refused.
  select coalesce(sum(s.stake), 0) into v_sold
    from public.sales s
   where s.dsl_id = v_dsl.id;

  if v_sold + v_checkout.stake > v_dsl.listed_stake then
    v_reason := format(
      'dsl %s has %s%% already sold and no stake remains for this %s%% sale; no sale was written',
      v_dsl.id, v_sold, v_checkout.stake
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 8. U21: the sale-time start and the remaining whole months.
  v_term_start := date_trunc('month', v_checkout.executed_date)::date;
  v_term_months := public.dsl_term_months(v_term_start, v_dsl.end_date);

  if v_term_months is null or v_term_months < 1 then
    v_reason := format(
      'dsl %s ends %s, before the sale month %s; no sale was written',
      v_dsl.id, v_dsl.end_date, to_char(v_term_start, 'YYYY-MM')
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- Ruling 25: the model actually charged is upfront when the listing is
  -- upfront or when five months or less remain.
  v_model := case
    when v_dsl.payment_model = 'upfront' or v_term_months <= 5 then 'upfront'::public.payment_model
    else 'subscription_float'::public.payment_model
  end;

  -- The bound quote must be the initial payment the executed terms imply.
  v_expected_cents := round(
    v_dsl.retail_monthly_per_percent
    * v_checkout.stake
    * case when v_model = 'upfront' then v_term_months else 5 end
    * 100
  );
  v_expected_amount := round(v_expected_cents / 100, 2);

  if round(v_checkout.amount_nzd * 100) <> v_expected_cents then
    v_reason := format(
      'checkout %s binds $%s but the executed terms price $%s; no sale was written',
      v_checkout.id, v_checkout.amount_nzd, v_expected_amount
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 9. The sale itself. Every stored term is copied from the DSL row or the
  --    bound checkout row; none of it comes from the caller.
  insert into public.sales (
    dsl_id, user_id, printed_name, email, stake, amount,
    stripe_session_id, stripe_identity_id, checkout_session_id,
    stripe_amount_total, stripe_currency,
    pds_markdown, sa_markdown, pds_hash, sa_hash,
    wholesale_monthly_per_percent, retail_monthly_per_percent, investor_split,
    listed_stake, min_stake, step, end_date,
    payment_model_at_sale, close_style, distribution_schedule,
    term_start, term_end, term_months, trainer_id, owner_id
  ) values (
    v_dsl.id, v_checkout.account_id, v_checkout.printed_name, v_checkout.email,
    v_checkout.stake, v_checkout.amount_nzd,
    p_stripe_session_id, p_stripe_identity_id, v_checkout.id,
    v_expected_cents / 100, lower(btrim(p_stripe_currency)),
    v_checkout.pds_markdown, v_checkout.sa_markdown, v_checkout.pds_hash, v_checkout.sa_hash,
    v_dsl.wholesale_monthly_per_percent, v_dsl.retail_monthly_per_percent, v_dsl.investor_split,
    v_dsl.listed_stake, v_dsl.min_stake, v_dsl.step, v_dsl.end_date,
    v_model, v_dsl.close_style, v_dsl.distribution_schedule,
    v_term_start, v_dsl.end_date, v_term_months, v_dsl.trainer_id, v_dsl.owner_id
  )
  returning * into v_sale;

  -- 10. Claim the hold and complete the checkout.
  update public.checkout_sessions
     set status = 'completed', closed_at = now()
   where id = v_checkout.id
     and status = 'open';

  if not found then
    raise exception 'checkout % was claimed concurrently', v_checkout.id
      using errcode = '40001';
  end if;

  -- 11. The listing's terminal state follows its remaining stake, not the
  --     caller's claim about it.
  update public.dsls
     set status = case
                    when stake_remaining = 0 and status = 'available'
                      then 'fully_allocated'::public.status
                    else status
                  end
   where id = v_dsl.id;

  return query select 'sale_written'::text, v_sale, null::text;
end;
$_$;


ALTER FUNCTION public.record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text) OWNER TO postgres;

--
-- Name: FUNCTION record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text) IS 'Writes the sale snapshot and claims the hold in one transaction (H6). service_role only.';


--
-- Name: refuse_sales_mutation(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.refuse_sales_mutation() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
begin
  raise exception 'sales is append-only: % is refused', tg_op
    using errcode = '55000';
  return null;
end;
$$;


ALTER FUNCTION public.refuse_sales_mutation() OWNER TO postgres;

--
-- Name: release_checkout_stake(uuid, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.release_checkout_stake(p_checkout_id uuid, p_terminal text DEFAULT 'released'::text) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_row public.checkout_sessions;
begin
  if p_terminal not in ('released', 'expired') then
    raise exception 'release_checkout_stake: % is not a releasing status', p_terminal
      using errcode = '23514';
  end if;

  update public.checkout_sessions
     set status = p_terminal, closed_at = now(), stake_returned_at = now()
   where id = p_checkout_id
     and status = 'open'
  returning * into v_row;

  if v_row.id is null then
    return 0;
  end if;

  update public.dsls
     set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)
   where id = v_row.dsl_id;

  return 1;
end;
$$;


ALTER FUNCTION public.release_checkout_stake(p_checkout_id uuid, p_terminal text) OWNER TO postgres;

--
-- Name: reserve_checkout_stake(uuid, uuid, text, text, text, numeric, numeric, date, text, text, text, text, integer); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.reserve_checkout_stake(p_dsl_id uuid, p_account_id uuid, p_printed_name text, p_email text, p_horse_legal_name text, p_stake numeric, p_amount_nzd numeric, p_executed_date date, p_pds_markdown text, p_sa_markdown text, p_pds_hash text, p_sa_hash text, p_ttl_seconds integer) RETURNS public.checkout_sessions
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_remaining numeric(5, 2);
  v_row public.checkout_sessions;
begin
  if p_ttl_seconds is null or p_ttl_seconds <= 0 then
    raise exception 'reserve_checkout_stake: p_ttl_seconds must be positive'
      using errcode = '23514';
  end if;

  update public.dsls
     set stake_remaining = stake_remaining - p_stake
   where id = p_dsl_id
     and status = 'available'
     and published
     and stake_remaining >= p_stake
  returning stake_remaining into v_remaining;

  if not found then
    raise exception 'no stake available on dsl %', p_dsl_id using errcode = '23514';
  end if;

  insert into public.checkout_sessions
    (dsl_id, account_id, printed_name, email, horse_legal_name, stake, amount_nzd,
     executed_date, pds_markdown, sa_markdown, pds_hash, sa_hash, expires_at)
  values
    (p_dsl_id, p_account_id, p_printed_name, p_email, p_horse_legal_name, p_stake,
     p_amount_nzd, p_executed_date, p_pds_markdown, p_sa_markdown, p_pds_hash,
     p_sa_hash, now() + make_interval(secs => p_ttl_seconds))
  returning * into v_row;

  return v_row;
end;
$$;


ALTER FUNCTION public.reserve_checkout_stake(p_dsl_id uuid, p_account_id uuid, p_printed_name text, p_email text, p_horse_legal_name text, p_stake numeric, p_amount_nzd numeric, p_executed_date date, p_pds_markdown text, p_sa_markdown text, p_pds_hash text, p_sa_hash text, p_ttl_seconds integer) OWNER TO postgres;

--
-- Name: resolve_narrative(uuid, uuid, uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.resolve_narrative(p_horse_id uuid, p_dsl_id uuid DEFAULT NULL::uuid, p_party_id uuid DEFAULT NULL::uuid) RETURNS jsonb
    LANGUAGE sql STABLE
    SET search_path TO ''
    AS $$
  select jsonb_build_object(
    'horse.about_horse', jsonb_build_object(
      'text', coalesce(
        public.narrative_trim(
          (select d.narrative_about_horse from public.dsls d where d.id = p_dsl_id)
        ),
        public.narrative_trim(
          (select h.about_horse from public.horses h where h.id = p_horse_id)
        )
      ),
      'overridden', public.narrative_trim(
        (select d.narrative_about_horse from public.dsls d where d.id = p_dsl_id)
      ) is not null
    ),
    'horse.racing_outlook_and_pedigree', jsonb_build_object(
      'text', coalesce(
        public.narrative_trim(
          (select d.narrative_racing_outlook from public.dsls d where d.id = p_dsl_id)
        ),
        public.narrative_trim(
          (select h.racing_outlook_and_pedigree from public.horses h where h.id = p_horse_id)
        )
      ),
      'overridden', public.narrative_trim(
        (select d.narrative_racing_outlook from public.dsls d where d.id = p_dsl_id)
      ) is not null
    ),
    'horse.race_expectation', jsonb_build_object(
      'text', coalesce(
        public.narrative_trim(
          (select d.narrative_race_expectation from public.dsls d where d.id = p_dsl_id)
        ),
        public.narrative_trim(
          (select h.race_expectation from public.horses h where h.id = p_horse_id)
        )
      ),
      'overridden', public.narrative_trim(
        (select d.narrative_race_expectation from public.dsls d where d.id = p_dsl_id)
      ) is not null
    ),
    'trainer.bio', jsonb_build_object(
      'text', public.narrative_trim(
        (select p.bio from public.parties p where p.id = p_party_id)
      ),
      'overridden', false
    )
  );
$$;


ALTER FUNCTION public.resolve_narrative(p_horse_id uuid, p_dsl_id uuid, p_party_id uuid) OWNER TO postgres;

--
-- Name: FUNCTION resolve_narrative(p_horse_id uuid, p_dsl_id uuid, p_party_id uuid); Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON FUNCTION public.resolve_narrative(p_horse_id uuid, p_dsl_id uuid, p_party_id uuid) IS 'The four soft slots, resolved with deal-local overrides. TS twin: resolveNarrative().';


--
-- Name: resolve_paid_unfulfilled(uuid, text, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.resolve_paid_unfulfilled(p_checkout_id uuid, p_resolved_by text, p_resolution text) RETURNS public.checkout_sessions
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_row public.checkout_sessions;
begin
  if p_resolved_by is null or btrim(p_resolved_by) = '' then
    raise exception 'resolve_paid_unfulfilled: a resolver is required'
      using errcode = '23514';
  end if;
  if p_resolution is null or btrim(p_resolution) = '' then
    raise exception 'resolve_paid_unfulfilled: a resolution is required'
      using errcode = '23514';
  end if;

  select c.* into v_row
    from public.checkout_sessions c
   where c.id = p_checkout_id
     for update;

  if v_row.id is null then
    raise exception 'checkout % does not exist', p_checkout_id
      using errcode = '23503';
  end if;
  if v_row.status <> 'paid_unfulfilled' then
    raise exception 'checkout % is %, not paid_unfulfilled', p_checkout_id, v_row.status
      using errcode = '23514';
  end if;
  if v_row.resolved_at is not null then
    raise exception 'checkout % is already resolved', p_checkout_id
      using errcode = '23514';
  end if;

  -- No sale exists, so a stake still held goes back to the listing.
  if v_row.stake_returned_at is null then
    update public.dsls
       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)
     where id = v_row.dsl_id;
  end if;

  update public.checkout_sessions
     set resolved_at = now(),
         resolved_by = btrim(p_resolved_by),
         resolution = btrim(p_resolution),
         stake_returned_at = coalesce(stake_returned_at, now())
   where id = p_checkout_id
  returning * into v_row;

  return v_row;
end;
$$;


ALTER FUNCTION public.resolve_paid_unfulfilled(p_checkout_id uuid, p_resolved_by text, p_resolution text) OWNER TO postgres;

--
-- Name: sell_stake_atomically(uuid, numeric); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.sell_stake_atomically(p_dsl_id uuid, p_stake numeric) RETURNS numeric
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  v_remaining numeric(5, 2);
begin
  update public.dsls
     set stake_remaining = stake_remaining - p_stake,
         status = case
                    when stake_remaining - p_stake = 0 then 'fully_allocated'::public.status
                    else status
                  end
   where id = p_dsl_id
     and status = 'available'
     and stake_remaining >= p_stake
  returning stake_remaining into v_remaining;

  if not found then
    raise exception 'no stake available on dsl %', p_dsl_id using errcode = '23514';
  end if;

  return v_remaining;
end;
$$;


ALTER FUNCTION public.sell_stake_atomically(p_dsl_id uuid, p_stake numeric) OWNER TO postgres;

--
-- Name: apply_rls(jsonb, integer); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer DEFAULT (1024 * 1024)) RETURNS SETOF realtime.wal_rls
    LANGUAGE plpgsql
    AS $$
declare
    -- Regclass of the table e.g. public.notes
    entity_ regclass = (quote_ident(wal ->> 'schema') || '.' || quote_ident(wal ->> 'table'))::regclass;

    -- I, U, D, T: insert, update ...
    action realtime.action = (
        case wal ->> 'action'
            when 'I' then 'INSERT'
            when 'U' then 'UPDATE'
            when 'D' then 'DELETE'
            else 'ERROR'
        end
    );

    -- Is row level security enabled for the table
    is_rls_enabled bool = relrowsecurity from pg_class where oid = entity_;

    subscriptions realtime.subscription[] = array_agg(subs)
        from
            realtime.subscription subs
        where
            subs.entity = entity_
            -- Filter by action early - only get subscriptions interested in this action
            -- action_filter column can be: '*' (all), 'INSERT', 'UPDATE', or 'DELETE'
            and (subs.action_filter = '*' or subs.action_filter = action::text);

    -- Subscription vars
    working_role regrole;
    working_selected_columns text[];
    claimed_role regrole;
    claims jsonb;

    subscription_id uuid;
    subscription_has_access bool;
    visible_to_subscription_ids uuid[] = '{}';

    -- structured info for wal's columns
    columns realtime.wal_column[];
    -- previous identity values for update/delete
    old_columns realtime.wal_column[];

    error_record_exceeds_max_size boolean = octet_length(wal::text) > max_record_bytes;

    -- Primary jsonb output for record
    output jsonb;

    -- Loop record for iterating unique roles (outer loop)
    role_record record;
    -- Loop record for iterating unique selected_columns within a role (inner loop)
    cols_record record;
    -- Subscription ids visible at the role level (before fanning out by selected_columns)
    visible_role_sub_ids uuid[] = '{}';

begin
    perform set_config('role', null, true);

    columns =
        array_agg(
            (
                x->>'name',
                x->>'type',
                x->>'typeoid',
                realtime.cast(
                    (x->'value') #>> '{}',
                    coalesce(
                        (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                        (x->>'type')::regtype
                    )
                ),
                (pks ->> 'name') is not null,
                true
            )::realtime.wal_column
        )
        from
            jsonb_array_elements(wal -> 'columns') x
            left join jsonb_array_elements(wal -> 'pk') pks
                on (x ->> 'name') = (pks ->> 'name');

    old_columns =
        array_agg(
            (
                x->>'name',
                x->>'type',
                x->>'typeoid',
                realtime.cast(
                    (x->'value') #>> '{}',
                    coalesce(
                        (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                        (x->>'type')::regtype
                    )
                ),
                (pks ->> 'name') is not null,
                true
            )::realtime.wal_column
        )
        from
            jsonb_array_elements(wal -> 'identity') x
            left join jsonb_array_elements(wal -> 'pk') pks
                on (x ->> 'name') = (pks ->> 'name');

    for role_record in
        select claims_role
        from (select distinct claims_role from unnest(subscriptions)) t
        order by claims_role::text
    loop
        working_role := role_record.claims_role;

        -- Update `is_selectable` for columns and old_columns (once per role)
        columns =
            array_agg(
                (
                    c.name,
                    c.type_name,
                    c.type_oid,
                    c.value,
                    c.is_pkey,
                    pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                )::realtime.wal_column
            )
            from
                unnest(columns) c;

        old_columns =
                array_agg(
                    (
                        c.name,
                        c.type_name,
                        c.type_oid,
                        c.value,
                        c.is_pkey,
                        pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                    )::realtime.wal_column
                )
                from
                    unnest(old_columns) c;

        if action <> 'DELETE' and count(1) = 0 from unnest(columns) c where c.is_pkey then
            -- Fan out 400 error per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;
                return next (
                    jsonb_build_object(
                        'schema', wal ->> 'schema',
                        'table', wal ->> 'table',
                        'type', action
                    ),
                    is_rls_enabled,
                    (select array_agg(s.subscription_id) from unnest(subscriptions) as s where s.claims_role = working_role and (s.selected_columns is not distinct from working_selected_columns)),
                    array['Error 400: Bad Request, no primary key']
                )::realtime.wal_rls;
            end loop;

        -- The claims role does not have SELECT permission to the primary key of entity
        elsif action <> 'DELETE' and sum(c.is_selectable::int) <> count(1) from unnest(columns) c where c.is_pkey then
            -- Fan out 401 error per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;
                return next (
                    jsonb_build_object(
                        'schema', wal ->> 'schema',
                        'table', wal ->> 'table',
                        'type', action
                    ),
                    is_rls_enabled,
                    (select array_agg(s.subscription_id) from unnest(subscriptions) as s where s.claims_role = working_role and (s.selected_columns is not distinct from working_selected_columns)),
                    array['Error 401: Unauthorized']
                )::realtime.wal_rls;
            end loop;

        else
            -- Create the prepared statement (once per role)
            if is_rls_enabled and action <> 'DELETE' then
                if (select 1 from pg_prepared_statements where name = 'walrus_rls_stmt' limit 1) > 0 then
                    deallocate walrus_rls_stmt;
                end if;
                execute realtime.build_prepared_statement_sql('walrus_rls_stmt', entity_, columns);
            end if;

            -- Collect all visible subscription IDs for this role (filter check + RLS check)
            visible_role_sub_ids = '{}';

            for subscription_id, claims in (
                    select
                        subs.subscription_id,
                        subs.claims
                    from
                        unnest(subscriptions) subs
                    where
                        subs.entity = entity_
                        and subs.claims_role = working_role
                        and (
                            realtime.is_visible_through_filters(columns, subs.filters)
                            or (
                              action = 'DELETE'
                              and realtime.is_visible_through_filters(old_columns, subs.filters)
                            )
                        )
            ) loop

                if not is_rls_enabled or action = 'DELETE' then
                    visible_role_sub_ids = visible_role_sub_ids || subscription_id;
                else
                    -- Check if RLS allows the role to see the record
                    perform
                        -- Trim leading and trailing quotes from working_role because set_config
                        -- doesn't recognize the role as valid if they are included
                        set_config('role', trim(both '"' from working_role::text), true),
                        set_config('request.jwt.claims', claims::text, true);

                    execute 'execute walrus_rls_stmt' into subscription_has_access;

                    -- Reset the role on every FOR..LOOP batch execution.
                    -- The first batch of 10 rows is pre-fetched using the current connection role (PG internal behaviour)
                    -- then we have to reset it again otherwise it would use the role defined in the `set_config` above
                    -- to fetch the remaining rows when rows>10, which could be a user-defined role that lacks execution grants.
                    -- The flow is:
                    --   1. run batch with conn role
                    --   2. set_config working_role
                    --   3. execute walrus
                    --   4. reset role (revert)
                    --   5. repeat
                    perform set_config('role', null, true);

                    if subscription_has_access then
                        visible_role_sub_ids = visible_role_sub_ids || subscription_id;
                    end if;
                end if;
            end loop;

            perform set_config('role', null, true);

            -- Inner loop: per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;

                output = jsonb_build_object(
                    'schema', wal ->> 'schema',
                    'table', wal ->> 'table',
                    'type', action,
                    'commit_timestamp', to_char(
                        ((wal ->> 'timestamp')::timestamptz at time zone 'utc'),
                        'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
                    ),
                    'columns', (
                        select
                            jsonb_agg(
                                jsonb_build_object(
                                    'name', pa.attname,
                                    'type', pt.typname
                                )
                                order by pa.attnum asc
                            )
                        from
                            pg_attribute pa
                            join pg_type pt
                                on pa.atttypid = pt.oid
                            left join (
                                select unnest(conkey) as pkey_attnum
                                from pg_constraint
                                where conrelid = entity_ and contype = 'p'
                            ) pk on pk.pkey_attnum = pa.attnum
                        where
                            attrelid = entity_
                            and attnum > 0
                            and pg_catalog.has_column_privilege(working_role, entity_, pa.attname, 'SELECT')
                            and (working_selected_columns is null or pa.attname = any(working_selected_columns) or pk.pkey_attnum is not null)
                    )
                )
                -- Add "record" key for insert and update
                || case
                    when action in ('INSERT', 'UPDATE') then
                        jsonb_build_object(
                            'record',
                            (
                                select
                                    jsonb_object_agg(
                                        -- if unchanged toast, get column name and value from old record
                                        coalesce((c).name, (oc).name),
                                        case
                                            when (c).name is null then (oc).value
                                            else (c).value
                                        end
                                    )
                                from
                                    unnest(columns) c
                                    full outer join unnest(old_columns) oc
                                        on (c).name = (oc).name
                                where
                                    coalesce((c).is_selectable, (oc).is_selectable)
                                    and (working_selected_columns is null or coalesce((c).name, (oc).name) = any(working_selected_columns) or coalesce((c).is_pkey, (oc).is_pkey))
                                    and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                            )
                        )
                    else '{}'::jsonb
                end
                -- Add "old_record" key for update and delete
                || case
                    when action = 'UPDATE' then
                        jsonb_build_object(
                                'old_record',
                                (
                                    select jsonb_object_agg((c).name, (c).value)
                                    from unnest(old_columns) c
                                    where
                                        (c).is_selectable
                                        and (working_selected_columns is null or (c).name = any(working_selected_columns) or (c).is_pkey)
                                        and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                                )
                            )
                    when action = 'DELETE' then
                        jsonb_build_object(
                            'old_record',
                            (
                                select jsonb_object_agg((c).name, (c).value)
                                from unnest(old_columns) c
                                where
                                    (c).is_selectable
                                    and (working_selected_columns is null or (c).name = any(working_selected_columns) or (c).is_pkey)
                                    and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                                    and ( not is_rls_enabled or (c).is_pkey ) -- if RLS enabled, we can't secure deletes so filter to pkey
                            )
                        )
                    else '{}'::jsonb
                end;

                -- Filter visible_role_sub_ids to those matching the current selected_columns group
                visible_to_subscription_ids = coalesce(
                    (
                        select array_agg(s.subscription_id)
                        from unnest(subscriptions) s
                        where s.claims_role = working_role
                          and (s.selected_columns is not distinct from working_selected_columns)
                          and s.subscription_id = any(visible_role_sub_ids)
                    ),
                    '{}'::uuid[]
                );

                return next (
                    output,
                    is_rls_enabled,
                    visible_to_subscription_ids,
                    case
                        when error_record_exceeds_max_size then array['Error 413: Payload Too Large']
                        else '{}'
                    end
                )::realtime.wal_rls;
            end loop;

        end if;
    end loop;

    perform set_config('role', null, true);
end;
$$;


ALTER FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) OWNER TO supabase_realtime_admin;

--
-- Name: broadcast_changes(text, text, text, text, text, record, record, text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text DEFAULT 'ROW'::text) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
    -- Declare a variable to hold the JSONB representation of the row
    row_data jsonb := '{}'::jsonb;
BEGIN
    IF level = 'STATEMENT' THEN
        RAISE EXCEPTION 'function can only be triggered for each row, not for each statement';
    END IF;
    -- Check the operation type and handle accordingly
    IF operation = 'INSERT' OR operation = 'UPDATE' OR operation = 'DELETE' THEN
        row_data := jsonb_build_object('old_record', OLD, 'record', NEW, 'operation', operation, 'table', table_name, 'schema', table_schema);
        PERFORM realtime.send (row_data, event_name, topic_name);
    ELSE
        RAISE EXCEPTION 'Unexpected operation type: %', operation;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Failed to process the row: %', SQLERRM;
END;

$$;


ALTER FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) OWNER TO supabase_realtime_admin;

--
-- Name: build_prepared_statement_sql(text, regclass, realtime.wal_column[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) RETURNS text
    LANGUAGE sql
    AS $$
      /*
      Builds a sql string that, if executed, creates a prepared statement to
      tests retrive a row from *entity* by its primary key columns.
      Example
          select realtime.build_prepared_statement_sql('public.notes', '{"id"}'::text[], '{"bigint"}'::text[])
      */
          select
      'prepare ' || prepared_statement_name || ' as
          select
              exists(
                  select
                      1
                  from
                      ' || entity || '
                  where
                      ' || string_agg(quote_ident(pkc.name) || '=' || quote_nullable(pkc.value #>> '{}') , ' and ') || '
              )'
          from
              unnest(columns) pkc
          where
              pkc.is_pkey
          group by
              entity
      $$;


ALTER FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) OWNER TO supabase_realtime_admin;

--
-- Name: cast(text, regtype); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime."cast"(val text, type_ regtype) RETURNS jsonb
    LANGUAGE plpgsql IMMUTABLE
    AS $$
declare
  res jsonb;
begin
  if type_::text = 'bytea' then
    return to_jsonb(val);
  end if;
  execute format('select to_jsonb(%L::'|| type_::text || ')', val) into res;
  return res;
end
$$;


ALTER FUNCTION realtime."cast"(val text, type_ regtype) OWNER TO supabase_realtime_admin;

--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) RETURNS boolean
    LANGUAGE plpgsql IMMUTABLE
    AS $$
/*
Casts *val_1* and *val_2* as type *type_* and check the *op* condition for truthiness
*/
declare
    op_symbol text = (
        case
            when op = 'eq' then '='
            when op = 'neq' then '!='
            when op = 'lt' then '<'
            when op = 'lte' then '<='
            when op = 'gt' then '>'
            when op = 'gte' then '>='
            when op = 'in' then '= any'
            else 'UNKNOWN OP'
        end
    );
    res boolean;
begin
    execute format(
        'select %L::'|| type_::text || ' ' || op_symbol
        || ' ( %L::'
        || (
            case
                when op = 'in' then type_::text || '[]'
                else type_::text end
        )
        || ')', val_1, val_2) into res;
    return res;
end;
$$;


ALTER FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) OWNER TO supabase_realtime_admin;

--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) RETURNS boolean
    LANGUAGE plpgsql STABLE
    AS $$
declare
    op_symbol text;
    res boolean;
begin
    -- IS DISTINCT FROM / IS NOT DISTINCT FROM: infix, both sides typed literals
    if op = 'isdistinct' then
        execute format(
            'select %L::%s %s %L::%s',
            val_1,
            type_::text,
            case when negate then 'IS NOT DISTINCT FROM' else 'IS DISTINCT FROM' end,
            val_2,
            type_::text
        ) into res;
        return res;
    end if;

    -- IS requires a keyword RHS (NULL, TRUE, FALSE, UNKNOWN), not a typed literal
    if op = 'is' then
        if val_2 not in ('null', 'true', 'false', 'unknown') then
            raise exception 'invalid value for is filter: must be null, true, false, or unknown';
        end if;
        execute format(
            'select %L::%s %s %s',
            val_1,
            type_::text,
            case when negate then 'IS NOT' else 'IS' end,
            upper(val_2)
        ) into res;
        return res;
    end if;

    op_symbol = case
        when op = 'eq'    then '='
        when op = 'neq'   then '!='
        when op = 'lt'    then '<'
        when op = 'lte'   then '<='
        when op = 'gt'    then '>'
        when op = 'gte'   then '>='
        when op = 'in'    then '= any'
        when op = 'like'   then 'LIKE'
        when op = 'ilike'  then 'ILIKE'
        when op = 'match'  then '~'
        when op = 'imatch' then '~*'
        else null
    end;

    if op_symbol is null then
        raise exception 'unsupported equality operator: %', op::text;
    end if;

    execute format(
        'select %L::%s %s (%L::%s)',
        val_1,
        type_::text,
        op_symbol,
        val_2,
        case when op = 'in' then type_::text || '[]' else type_::text end
    ) into res;

    return case when negate then not res else res end;
end;
$$;


ALTER FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) OWNER TO supabase_realtime_admin;

--
-- Name: is_visible_through_filters(realtime.wal_column[], realtime.user_defined_filter[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
    select
        filters is null
        or array_length(filters, 1) is null
        or coalesce(
            count(col.name) = count(1)
            and sum(
                realtime.check_equality_op(
                    op:=f.op,
                    type_:=coalesce(col.type_oid::regtype, col.type_name::regtype),
                    val_1:=col.value #>> '{}',
                    val_2:=f.value,
                    negate:=coalesce(f.negate, false)
                )::int
            ) filter (where col.name is not null) = count(col.name),
            false
        )
    from
        unnest(filters) f
        left join unnest(columns) col
            on f.column_name = col.name;
$$;


ALTER FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) OWNER TO supabase_realtime_admin;

--
-- Name: list_changes(name, name, integer, integer); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) RETURNS TABLE(wal jsonb, is_rls_enabled boolean, subscription_ids uuid[], errors text[], slot_changes_count bigint)
    LANGUAGE sql
    SET log_min_messages TO 'fatal'
    AS $$
  WITH pub AS (
    SELECT
      concat_ws(
        ',',
        CASE WHEN bool_or(pubinsert) THEN 'insert' ELSE NULL END,
        CASE WHEN bool_or(pubupdate) THEN 'update' ELSE NULL END,
        CASE WHEN bool_or(pubdelete) THEN 'delete' ELSE NULL END
      ) AS w2j_actions,
      coalesce(
        string_agg(
          realtime.quote_wal2json(format('%I.%I', schemaname, tablename)::regclass),
          ','
        ) filter (WHERE ppt.tablename IS NOT NULL),
        ''
      ) AS w2j_add_tables
    FROM pg_publication pp
    LEFT JOIN pg_publication_tables ppt ON pp.pubname = ppt.pubname
    WHERE pp.pubname = publication
    GROUP BY pp.pubname
    LIMIT 1
  ),
  -- MATERIALIZED ensures pg_logical_slot_get_changes is called exactly once
  w2j AS MATERIALIZED (
    SELECT x.*, pub.w2j_add_tables
    FROM pub,
         pg_logical_slot_get_changes(
           slot_name, null, max_changes,
           'include-pk', 'true',
           'include-transaction', 'false',
           'include-timestamp', 'true',
           'include-type-oids', 'true',
           'format-version', '2',
           'actions', pub.w2j_actions,
           'add-tables', pub.w2j_add_tables
         ) x
  ),
  slot_count AS (
    SELECT count(*)::bigint AS cnt
    FROM w2j
    WHERE w2j.w2j_add_tables <> ''
  ),
  rls_filtered AS (
    SELECT xyz.wal, xyz.is_rls_enabled, xyz.subscription_ids, xyz.errors
    FROM w2j,
         realtime.apply_rls(
           wal := w2j.data::jsonb,
           max_record_bytes := max_record_bytes
         ) xyz(wal, is_rls_enabled, subscription_ids, errors)
    WHERE w2j.w2j_add_tables <> ''
      AND xyz.subscription_ids[1] IS NOT NULL
  )
  SELECT rf.wal, rf.is_rls_enabled, rf.subscription_ids, rf.errors, sc.cnt
  FROM rls_filtered rf, slot_count sc

  UNION ALL

  SELECT null, null, null, null, sc.cnt
  FROM slot_count sc
  WHERE NOT EXISTS (SELECT 1 FROM rls_filtered)
$$;


ALTER FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) OWNER TO supabase_realtime_admin;

--
-- Name: quote_wal2json(regclass); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.quote_wal2json(entity regclass) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
  SELECT
    realtime.wal2json_escape_identifier(nsp.nspname::text)
    || '.'
    || realtime.wal2json_escape_identifier(pc.relname::text)
  FROM pg_class pc
  JOIN pg_namespace nsp ON pc.relnamespace = nsp.oid
  WHERE pc.oid = entity
$$;


ALTER FUNCTION realtime.quote_wal2json(entity regclass) OWNER TO supabase_realtime_admin;

--
-- Name: send(jsonb, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  generated_id uuid;
  final_payload jsonb;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    -- Check if payload has an 'id' key, if not, add the generated UUID
    IF payload ? 'id' THEN
      final_payload := payload;
    ELSE
      final_payload := jsonb_set(payload, '{id}', to_jsonb(generated_id));
    END IF;

    -- Set the topic configuration
    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, payload, event, topic, private, extension)
    VALUES (generated_id, final_payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$$;


ALTER FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) OWNER TO supabase_realtime_admin;

--
-- Name: send_binary(bytea, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  generated_id uuid;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, binary_payload, event, topic, private, extension)
    VALUES (generated_id, payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$$;


ALTER FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) OWNER TO supabase_realtime_admin;

--
-- Name: subscription_check_filters(); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.subscription_check_filters() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
declare
    col_names text[] = coalesce(
            array_agg(a.attname order by a.attnum),
            '{}'::text[]
        )
        from
            pg_catalog.pg_attribute a
        where
            a.attrelid = new.entity
            and a.attnum > 0
            and not a.attisdropped
            and pg_catalog.has_column_privilege(
                (new.claims ->> 'role'),
                a.attrelid,
                a.attnum,
                'SELECT'
            );
    filter realtime.user_defined_filter;
    col_type regtype;
    in_val jsonb;
    selected_col text;
begin
    for filter in select * from unnest(new.filters) loop
        if not filter.column_name = any(col_names) then
            raise exception 'invalid column for filter %', filter.column_name;
        end if;

        col_type = (
            select atttypid::regtype
            from pg_catalog.pg_attribute
            where attrelid = new.entity
                  and attname = filter.column_name
        );
        if col_type is null then
            raise exception 'failed to lookup type for column %', filter.column_name;
        end if;

        if filter.op = 'in'::realtime.equality_op then
            in_val = realtime.cast(filter.value, (col_type::text || '[]')::regtype);
            if coalesce(jsonb_array_length(in_val), 0) > 100 then
                raise exception 'too many values for `in` filter. Maximum 100';
            end if;
        elsif filter.op = 'is'::realtime.equality_op then
            -- `is` requires a keyword RHS rather than a typed literal
            if filter.value not in ('null', 'true', 'false', 'unknown') then
                raise exception 'invalid value for is filter: must be null, true, false, or unknown';
            end if;
            -- IS NULL works for any type, but IS TRUE/FALSE/UNKNOWN require a boolean
            -- operand. Reject the non-null keywords on non-boolean columns here so they
            -- don't abort apply_rls at WAL time.
            if filter.value <> 'null' and col_type <> 'boolean'::regtype then
                raise exception 'is % filter requires a boolean column, got %', filter.value, col_type::text;
            end if;
        elsif filter.op in ('like'::realtime.equality_op, 'ilike'::realtime.equality_op) then
            -- like/ilike apply the text pattern operator (~~); reject column types that
            -- have no such operator instead of failing at WAL time
            if not exists (
                select 1 from pg_catalog.pg_operator
                where oprname = '~~' and oprleft = col_type
            ) then
                raise exception 'operator % requires a text-compatible column type, got %', filter.op::text, col_type::text;
            end if;
        elsif filter.op in ('match'::realtime.equality_op, 'imatch'::realtime.equality_op) then
            -- match/imatch apply the regex operators ~ / ~*; reject column types that have
            -- no such operator (e.g. integer) instead of failing at WAL time, mirroring the
            -- like/ilike guard above.
            if not exists (
                select 1 from pg_catalog.pg_operator
                where oprname = case when filter.op = 'imatch'::realtime.equality_op then '~*' else '~' end
                  and oprleft = col_type
                  and oprright = col_type
                  and oprresult = 'boolean'::regtype
            ) then
                raise exception 'operator % requires a text-compatible column type, got %', filter.op::text, col_type::text;
            end if;
            -- validate the regex eagerly so a bad pattern is rejected here, not inside
            -- apply_rls where it would abort the WAL stream for the entity
            begin
                perform '' ~ filter.value;
            exception when others then
                raise exception 'invalid regular expression for % filter: %', filter.op::text, sqlerrm;
            end;
        else
            -- eq/neq/lt/lte/gt/gte: value must be coercable to the type
            perform realtime.cast(filter.value, col_type);
        end if;
    end loop;

    if new.selected_columns is not null then
        for selected_col in select * from unnest(new.selected_columns) loop
            if not selected_col = any(col_names) then
                raise exception 'invalid column for select %', selected_col;
            end if;
        end loop;
    end if;

    -- Apply consistent order to filters so the unique constraint can't be tricked by a
    -- different filter order. negate is part of the sort key.
    new.filters = coalesce(
        array_agg(f order by f.column_name, f.op, f.value, f.negate),
        '{}'
    ) from unnest(new.filters) f;

    new.selected_columns = (
        select array_agg(c order by c)
        from unnest(new.selected_columns) c
    );

    return new;
end;
$$;


ALTER FUNCTION realtime.subscription_check_filters() OWNER TO supabase_realtime_admin;

--
-- Name: to_regrole(text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.to_regrole(role_name text) RETURNS regrole
    LANGUAGE sql IMMUTABLE
    AS $$ select role_name::regrole $$;


ALTER FUNCTION realtime.to_regrole(role_name text) OWNER TO supabase_realtime_admin;

--
-- Name: topic(); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.topic() RETURNS text
    LANGUAGE sql STABLE
    AS $$
select nullif(current_setting('realtime.topic', true), '')::text;
$$;


ALTER FUNCTION realtime.topic() OWNER TO supabase_realtime_admin;

--
-- Name: wal2json_escape_identifier(text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.wal2json_escape_identifier(name text) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
  -- Prefix `\`, `,`, `.`, and any whitespace with `\`
  SELECT regexp_replace(name, '([\\,.[:space:]])', '\\\1', 'g')
$$;


ALTER FUNCTION realtime.wal2json_escape_identifier(name text) OWNER TO supabase_realtime_admin;

--
-- Name: allow_any_operation(text[]); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.allow_any_operation(expected_operations text[]) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
  WITH current_operation AS (
    SELECT storage.operation() AS raw_operation
  ),
  normalized AS (
    SELECT CASE
      WHEN raw_operation LIKE 'storage.%' THEN substr(raw_operation, 9)
      ELSE raw_operation
    END AS current_operation
    FROM current_operation
  )
  SELECT EXISTS (
    SELECT 1
    FROM normalized n
    CROSS JOIN LATERAL unnest(expected_operations) AS expected_operation
    WHERE expected_operation IS NOT NULL
      AND expected_operation <> ''
      AND n.current_operation = CASE
        WHEN expected_operation LIKE 'storage.%' THEN substr(expected_operation, 9)
        ELSE expected_operation
      END
  );
$$;


ALTER FUNCTION storage.allow_any_operation(expected_operations text[]) OWNER TO supabase_storage_admin;

--
-- Name: allow_only_operation(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.allow_only_operation(expected_operation text) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
  WITH current_operation AS (
    SELECT storage.operation() AS raw_operation
  ),
  normalized AS (
    SELECT
      CASE
        WHEN raw_operation LIKE 'storage.%' THEN substr(raw_operation, 9)
        ELSE raw_operation
      END AS current_operation,
      CASE
        WHEN expected_operation LIKE 'storage.%' THEN substr(expected_operation, 9)
        ELSE expected_operation
      END AS requested_operation
    FROM current_operation
  )
  SELECT CASE
    WHEN requested_operation IS NULL OR requested_operation = '' THEN FALSE
    ELSE COALESCE(current_operation = requested_operation, FALSE)
  END
  FROM normalized;
$$;


ALTER FUNCTION storage.allow_only_operation(expected_operation text) OWNER TO supabase_storage_admin;

--
-- Name: can_insert_object(text, text, uuid, jsonb); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.can_insert_object(bucketid text, name text, owner uuid, metadata jsonb) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO "storage"."objects" ("bucket_id", "name", "owner", "metadata") VALUES (bucketid, name, owner, metadata);
  -- hack to rollback the successful insert
  RAISE sqlstate 'PT200' using
  message = 'ROLLBACK',
  detail = 'rollback successful insert';
END
$$;


ALTER FUNCTION storage.can_insert_object(bucketid text, name text, owner uuid, metadata jsonb) OWNER TO supabase_storage_admin;

--
-- Name: delete_lifecycle_objects(uuid[]); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) RETURNS TABLE(id uuid, is_delete_marker boolean, metadata jsonb)
    LANGUAGE plpgsql
    AS $$
DECLARE
    object_id uuid;
    deleted_row storage.objects%ROWTYPE;
    deleted_ids uuid[];
    deleted_markers boolean[];
    deleted_metadata jsonb[];
    bulk_deleted boolean := false;
BEGIN
    -- Surface pre-existing deferred violations instead of treating them as blocked rows.
    SET CONSTRAINTS ALL IMMEDIATE;
    PERFORM set_config('storage.allow_delete_query', 'true', true);

    -- One subxact keeps the subxid cache from overflowing; rows return only once it commits.
    BEGIN
        WITH deleted AS (
            DELETE FROM storage.objects AS object_row
              WHERE object_row.id = ANY(object_ids) AND object_row.archived_at IS NOT NULL
              RETURNING object_row.id, object_row.is_delete_marker, object_row.metadata
        )
        SELECT array_agg(deleted.id), array_agg(deleted.is_delete_marker), array_agg(deleted.metadata)
          INTO deleted_ids, deleted_markers, deleted_metadata
          FROM deleted;
        bulk_deleted := true;
    EXCEPTION
        WHEN OTHERS THEN
            -- User triggers may use insufficient_privilege to block a row.
            IF SQLSTATE <> '42501' AND left(SQLSTATE, 2) IN ('08', '40', '42', '53', '55', '57', '58', 'XX') THEN
                RAISE;
            END IF;
    END;
    IF bulk_deleted THEN
        RETURN QUERY SELECT * FROM unnest(deleted_ids, deleted_markers, deleted_metadata);
        RETURN;
    END IF;

    FOREACH object_id IN ARRAY object_ids LOOP
        BEGIN
            DELETE FROM storage.objects AS object_row
              WHERE object_row.id = object_id AND object_row.archived_at IS NOT NULL
              RETURNING object_row.* INTO deleted_row;
            IF FOUND THEN
                id := deleted_row.id;
                is_delete_marker := deleted_row.is_delete_marker;
                metadata := deleted_row.metadata;
                RETURN NEXT;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                IF SQLSTATE <> '42501' AND left(SQLSTATE, 2) IN ('08', '40', '42', '53', '55', '57', '58', 'XX') THEN
                    RAISE;
                END IF;
        END;
    END LOOP;
END;
$$;


ALTER FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) OWNER TO supabase_storage_admin;

--
-- Name: enforce_bucket_lifecycle_service_role(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.enforce_bucket_lifecycle_service_role() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
  IF current_user::text IS DISTINCT FROM TG_ARGV[0] THEN
    -- Keep this check AFTER caller RLS accepts the proposed row. The API
    -- recognizes this exact signal after rolling back its permission probe.
    RAISE EXCEPTION 'bucket control columns may only be changed by the configured storage service role'
      USING ERRCODE = 'PST01',
            SCHEMA = TG_TABLE_SCHEMA,
            TABLE = TG_TABLE_NAME,
            CONSTRAINT = TG_NAME;
  END IF;

  RETURN NULL;
END;
$$;


ALTER FUNCTION storage.enforce_bucket_lifecycle_service_role() OWNER TO supabase_storage_admin;

--
-- Name: enforce_bucket_name_length(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.enforce_bucket_name_length() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
    if length(new.name) > 100 then
        raise exception 'bucket name "%" is too long (% characters). Max is 100.', new.name, length(new.name);
    end if;
    return new;
end;
$$;


ALTER FUNCTION storage.enforce_bucket_name_length() OWNER TO supabase_storage_admin;

--
-- Name: enforce_versioning_status_transition(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.enforce_versioning_status_transition() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.versioning_status = OLD.versioning_status THEN
        RETURN NEW;
    END IF;

    IF NEW.versioning_status = 'DISABLED' OR
       (OLD.versioning_status = 'DISABLED' AND NEW.versioning_status = 'SUSPENDED') THEN
        RAISE EXCEPTION 'Cannot transition bucket versioning status from % to %',
            OLD.versioning_status, NEW.versioning_status;
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION storage.enforce_versioning_status_transition() OWNER TO supabase_storage_admin;

--
-- Name: extension(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.extension(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
    _filename text;
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Get the last path segment (the actual filename)
    SELECT _parts[array_length(_parts, 1)] INTO _filename;
    -- Extract extension: reverse, split on '.', then reverse again
    RETURN reverse(split_part(reverse(_filename), '.', 1));
END
$$;


ALTER FUNCTION storage.extension(name text) OWNER TO supabase_storage_admin;

--
-- Name: filename(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.filename(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    SELECT string_to_array(name, '/') INTO _parts;
    RETURN _parts[array_length(_parts, 1)];
END
$$;


ALTER FUNCTION storage.filename(name text) OWNER TO supabase_storage_admin;

--
-- Name: foldername(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.foldername(name text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Return everything except the last segment
    RETURN _parts[1 : array_length(_parts,1) - 1];
END
$$;


ALTER FUNCTION storage.foldername(name text) OWNER TO supabase_storage_admin;

--
-- Name: get_common_prefix(text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.get_common_prefix(p_key text, p_prefix text, p_delimiter text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
SELECT CASE
    WHEN p_delimiter <> ''
         AND position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1)) > 0
    THEN left(
        p_key,
        length(p_prefix)
            + position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1))
            + length(p_delimiter) - 1
    )
    ELSE NULL
END;
$$;


ALTER FUNCTION storage.get_common_prefix(p_key text, p_prefix text, p_delimiter text) OWNER TO supabase_storage_admin;

--
-- Name: get_size_by_bucket(text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.get_size_by_bucket(noncurrent_versions text DEFAULT 'include'::text, delete_markers text DEFAULT 'include'::text) RETURNS TABLE(size bigint, bucket_id text)
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'include');
    delete_markers := COALESCE(delete_markers, 'include');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'include';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'include';
    END IF;

    return query
        select sum((metadata->>'size')::bigint)::bigint as size, obj.bucket_id
        from "storage".objects as obj
        where (noncurrent_versions != 'exclude' OR obj.archived_at IS NULL)
          and (noncurrent_versions != 'only' OR obj.archived_at IS NOT NULL)
          and (delete_markers != 'exclude' OR NOT obj.is_delete_marker)
          and (delete_markers != 'only' OR obj.is_delete_marker)
        group by obj.bucket_id;
END
$$;


ALTER FUNCTION storage.get_size_by_bucket(noncurrent_versions text, delete_markers text) OWNER TO supabase_storage_admin;

--
-- Name: list_multipart_uploads_with_delimiter(text, text, text, integer, text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.list_multipart_uploads_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, next_key_token text DEFAULT ''::text, next_upload_token text DEFAULT ''::text, raw_prefix_param text DEFAULT NULL::text) RETURNS TABLE(key text, id text, created_at timestamp with time zone)
    LANGUAGE sql STABLE
    AS $_$
WITH candidates AS (
    SELECT
        upload.key AS object_key,
        CASE
            WHEN position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1)) > 0
            THEN left(
                upload.key,
                length(coalesce($7, $2))
                    + position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1))
                    + length($3) - 1
            )
            ELSE upload.key
        END AS result_key,
        upload.id,
        upload.created_at,
        position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1)) > 0 AS is_common_prefix
    FROM storage.s3_multipart_uploads AS upload
    WHERE upload.bucket_id = $1
      AND upload.key COLLATE "C" LIKE $2 || '%'
), filtered AS (
    SELECT candidate.*
    FROM candidates AS candidate
    WHERE $5 = ''
       OR candidate.result_key COLLATE "C" > $5
       OR (
           candidate.result_key COLLATE "C" = $5
           AND NOT candidate.is_common_prefix
           AND $6 <> ''
           -- A completed or aborted marker repeats the remaining same-key uploads.
           AND COALESCE(
               (candidate.created_at, candidate.id COLLATE "C") > (
                   SELECT marker.created_at, marker.id COLLATE "C"
                   FROM storage.s3_multipart_uploads AS marker
                   WHERE marker.bucket_id = $1
                     AND marker.key COLLATE "C" = $5
                     AND marker.id = $6
               ),
               TRUE
           )
       )
), ranked AS (
    SELECT
        filtered.*,
        row_number() OVER (
            PARTITION BY filtered.result_key COLLATE "C"
            ORDER BY filtered.created_at, filtered.id COLLATE "C"
        ) AS prefix_rank
    FROM filtered
)
SELECT ranked.result_key, ranked.id, ranked.created_at
FROM ranked
WHERE NOT ranked.is_common_prefix OR ranked.prefix_rank = 1
ORDER BY ranked.result_key COLLATE "C", ranked.created_at, ranked.id COLLATE "C"
LIMIT $4;
$_$;


ALTER FUNCTION storage.list_multipart_uploads_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer, next_key_token text, next_upload_token text, raw_prefix_param text) OWNER TO supabase_storage_admin;

--
-- Name: list_objects_with_delimiter(text, text, text, integer, text, text, text, text, text, timestamp with time zone, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.list_objects_with_delimiter(_bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, start_after text DEFAULT ''::text, next_token text DEFAULT ''::text, sort_order text DEFAULT 'asc'::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, next_token_archived_at timestamp with time zone DEFAULT NULL::timestamp with time zone, next_token_version text DEFAULT ''::text) RETURNS TABLE(name text, id uuid, metadata jsonb, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;

    -- Configuration
    v_is_asc BOOLEAN;
    v_prefix TEXT;
    v_start TEXT;
    v_start_relative TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;
    v_version_filter TEXT;

    -- true when noncurrent_versions can return >1 row per name; keeps them
    -- ordered most-recent-first and lets pagination resume mid-key
    v_multi_row BOOLEAN;
    v_name_order TEXT;
    v_exact_range_predicate TEXT;
    v_strict_range_predicate TEXT;
    v_inclusive_range_predicate TEXT;

    -- Seek state for the current name. archived_at is normalized to JavaScript's
    -- millisecond precision and version breaks ties within the same millisecond.
    -- Current rows use 'infinity'; NULL means no tiebreak has been established.
    v_next_seek TEXT;
    v_next_seek_at TIMESTAMPTZ;
    v_next_seek_version TEXT;
    v_next_seek_strict BOOLEAN := false;
    v_cursor_is_folder BOOLEAN;
    v_count INT := 0;
    v_previous_seek TEXT;
    v_previous_seek_at TIMESTAMPTZ;
    v_previous_seek_version TEXT;
    v_previous_count INT;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;
    v_batch_query_strict TEXT;
    v_delete_marker_peek_query TEXT;
    v_delete_marker_peek_query_strict TEXT;

BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_is_asc := lower(coalesce(sort_order, 'asc')) = 'asc';
    v_prefix := coalesce(prefix_param, '');
    v_start := CASE WHEN coalesce(next_token, '') <> '' THEN next_token ELSE coalesce(start_after, '') END;
    v_file_batch_size := LEAST(GREATEST(max_keys * 2, 100), 1000);
    v_next_seek_at := NULL;
    v_next_seek_version := '';

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    v_multi_row := noncurrent_versions IN ('only', 'include');
    v_name_order := CASE WHEN v_is_asc THEN 'ASC' ELSE 'DESC' END;

    v_version_filter := '';
    IF noncurrent_versions = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NULL';
    ELSIF noncurrent_versions = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NOT NULL';
    END IF;
    IF delete_markers = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND NOT o.is_delete_marker';
    ELSIF delete_markers = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.is_delete_marker';
    END IF;

    -- Calculate upper bound for prefix filtering (bytewise, using COLLATE "C")
    IF v_prefix = '' THEN
        v_upper_bound := NULL;
    ELSE
        v_upper_bound := left(v_prefix, -1) || chr(ascii(right(v_prefix, 1)) + 1);
    END IF;

    -- Keep caller-provided cursors inside the requested prefix range.
    IF v_start <> '' AND v_upper_bound IS NOT NULL THEN
        IF v_is_asc THEN
            IF v_start COLLATE "C" < v_prefix COLLATE "C" THEN
                v_start := '';
            ELSIF v_start COLLATE "C" >= v_upper_bound COLLATE "C" THEN
                RETURN;
            END IF;
        ELSE
            IF v_start COLLATE "C" < v_prefix COLLATE "C" THEN
                RETURN;
            ELSIF v_start COLLATE "C" >= v_upper_bound COLLATE "C" THEN
                v_start := '';
            END IF;
        END IF;
    END IF;

    v_start_relative := substring(v_start FROM length(v_prefix) + 1);

    -- Direction affects only the indexed name range and its ordering. Cursor
    -- state transitions and within-key version ordering stay shared.
    IF v_is_asc THEN
        v_exact_range_predicate := 'TRUE';
        v_strict_range_predicate := 'o.name COLLATE "C" > $2';
        v_inclusive_range_predicate := 'o.name COLLATE "C" >= $2';
        IF v_upper_bound IS NOT NULL THEN
            v_exact_range_predicate := 'o.name COLLATE "C" < $3';
            v_strict_range_predicate := v_strict_range_predicate || ' AND o.name COLLATE "C" < $3';
            v_inclusive_range_predicate := v_inclusive_range_predicate || ' AND o.name COLLATE "C" < $3';
        END IF;
    ELSE
        v_exact_range_predicate := 'TRUE';
        v_strict_range_predicate := 'o.name COLLATE "C" < $2';
        v_inclusive_range_predicate := 'o.name COLLATE "C" < $2';
        IF v_prefix <> '' THEN
            v_exact_range_predicate := 'o.name COLLATE "C" >= $3';
            v_strict_range_predicate := v_strict_range_predicate || ' AND o.name COLLATE "C" >= $3';
            v_inclusive_range_predicate := v_inclusive_range_predicate || ' AND o.name COLLATE "C" >= $3';
        END IF;
    END IF;

    -- Build batch query (dynamic SQL - called infrequently, amortized over many rows)
    -- The multi-row order matches the externally serialized cursor exactly:
    -- archived_at at millisecond precision, then version as the final tiebreak.
    --
    -- When v_multi_row, the seek is a keyset tuple comparison ("name > $2 OR
    -- (name = $2 AND tiebreak)") - Postgres won't split that OR into indexable
    -- form (confirmed even with fully literal values), so as one WHERE clause
    -- it forces a full bucket scan filtered row-by-row. Splitting it into two
    -- independently-indexable branches (exact name match with the tiebreak
    -- filter, vs. strictly-past names) combined with UNION ALL lets each
    -- branch keep name as a real index condition; the outer ORDER BY/LIMIT
    -- re-merges them into the same page the single query used to produce.
    IF v_multi_row THEN
        v_batch_query := format(
            $sql$
            SELECT *
            FROM (
                (
                    SELECT o.name, o.id, o.updated_at, o.created_at,
                           o.last_accessed_at, o.metadata, o.version,
                           o.archived_at, o.is_delete_marker, o.is_versioned
                    FROM storage.objects o
                    WHERE o.bucket_id = $1
                      AND o.name COLLATE "C" = $2
                      AND %s
                      AND NOT $7::boolean
                      AND (
                          $5::timestamptz IS NULL
                          OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < $5
                          OR (
                              COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = $5
                              AND COALESCE(o.version, '') > $6
                          )
                      )
                      %s
                    ORDER BY
                        COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC,
                        COALESCE(o.version, '') ASC
                    LIMIT $4
                )
                UNION ALL
                (
                    SELECT o.name, o.id, o.updated_at, o.created_at,
                           o.last_accessed_at, o.metadata, o.version,
                           o.archived_at, o.is_delete_marker, o.is_versioned
                    FROM storage.objects o
                    WHERE o.bucket_id = $1
                      AND %s
                      %s
                    ORDER BY
                        o.name COLLATE "C" %s,
                        COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC,
                        COALESCE(o.version, '') ASC
                    LIMIT $4
                )
            ) sub
            ORDER BY
                sub.name COLLATE "C" %s,
                COALESCE(date_trunc('milliseconds', sub.archived_at), 'infinity'::timestamptz) DESC,
                COALESCE(sub.version, '') ASC
            LIMIT $4
            $sql$,
            v_exact_range_predicate,
            v_version_filter,
            v_strict_range_predicate,
            v_version_filter,
            v_name_order,
            v_name_order
        );
    ELSE
        v_batch_query := format(
            $sql$
            SELECT o.name, o.id, o.updated_at, o.created_at,
                   o.last_accessed_at, o.metadata, o.version,
                   o.archived_at, o.is_delete_marker, o.is_versioned
            FROM storage.objects o
            WHERE o.bucket_id = $1
              AND %s
              %s
            ORDER BY o.name COLLATE "C" %s, o.archived_at DESC
            LIMIT $4
            $sql$,
            v_inclusive_range_predicate,
            v_version_filter,
            v_name_order
        );

        -- Strict counterpart of the query above: used once the single-row
        -- ASC batch advance (below) has left v_next_seek pointing at the
        -- last row already emitted, so an inclusive predicate would
        -- re-match it forever. Only single-row mode ever sets strict mode,
        -- so this variant is never needed when v_multi_row.
        v_batch_query_strict := format(
            $sql$
            SELECT o.name, o.id, o.updated_at, o.created_at,
                   o.last_accessed_at, o.metadata, o.version,
                   o.archived_at, o.is_delete_marker, o.is_versioned
            FROM storage.objects o
            WHERE o.bucket_id = $1
              AND %s
              %s
            ORDER BY o.name COLLATE "C" %s, o.archived_at DESC
            LIMIT $4
            $sql$,
            v_strict_range_predicate,
            v_version_filter,
            v_name_order
        );
    END IF;

    -- The static peek predicates cannot use the partial delete-marker index
    -- once PL/pgSQL switches to a generic plan because whether
    -- is_delete_marker is required remains parameter-dependent. Reuse the
    -- already-specialized batch query with a one-row limit for this sparse
    -- filter so the plan sees a literal `o.is_delete_marker` predicate.
    IF delete_markers = 'only' THEN
        v_delete_marker_peek_query :=
            'SELECT marker_page.name FROM (' || v_batch_query || ') marker_page LIMIT 1';
        IF NOT v_multi_row THEN
            v_delete_marker_peek_query_strict :=
                'SELECT marker_page.name FROM (' || v_batch_query_strict || ') marker_page LIMIT 1';
        END IF;
    END IF;

    -- ========================================================================
    -- SEEK INITIALIZATION: Determine starting position
    -- ========================================================================
    IF v_start = '' THEN
        IF v_is_asc THEN
            v_next_seek := v_prefix;
        ELSE
            -- DESC without cursor performs one specialized initial seek so
            -- partial current-version and delete-marker indexes remain available.
            EXECUTE format(
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1%s%s ORDER BY o.name COLLATE "C" DESC LIMIT 1',
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND o.name COLLATE "C" >= $2 AND o.name COLLATE "C" < $3'
                    ELSE ''
                END,
                v_version_filter
            )
            INTO v_next_seek
            USING _bucket_id, v_prefix, v_upper_bound;

            IF v_next_seek IS NOT NULL THEN
                v_next_seek := v_next_seek || delimiter_param;
            ELSE
                RETURN;
            END IF;
        END IF;
    ELSE
        -- Folder continuation tokens retain their trailing delimiter. A
        -- delimiter-less startAfter is always a literal key boundary.
        v_cursor_is_folder := delimiter_param <> ''
            AND v_start_relative <> ''
            AND right(v_start_relative, length(delimiter_param)) = delimiter_param;

        IF v_cursor_is_folder THEN
            v_next_seek := CASE
                WHEN right(v_start, length(delimiter_param)) = delimiter_param
                    THEN v_start
                ELSE v_start || delimiter_param
            END;
            IF v_is_asc THEN
                v_next_seek := left(v_next_seek, -1)
                    || chr(ascii(right(v_next_seek, 1)) + 1);
            END IF;
            v_next_seek_strict := NOT v_is_asc;
        ELSE
            -- leaf object: when v_multi_row, stay on v_start with the
            -- caller-supplied tiebreak so a page boundary mid-key resumes
            -- that key's remaining rows instead of skipping them. Truncate
            -- to milliseconds like every other v_next_seek_at assignment -
            -- harmless today since object.ts's cursor always round-trips
            -- through JS Date first, but this shouldn't rely on that.
            IF v_multi_row THEN
                v_next_seek := v_start;
                v_next_seek_at := date_trunc('milliseconds', next_token_archived_at);
                v_next_seek_version := coalesce(next_token_version, '');
                v_next_seek_strict := coalesce(next_token, '') = '';
            ELSIF v_is_asc THEN
                v_next_seek := v_start;
                v_next_seek_strict := true;
            ELSE
                v_next_seek := v_start;
            END IF;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= max_keys;

        v_previous_seek := v_next_seek;
        v_previous_seek_at := v_next_seek_at;
        v_previous_seek_version := v_next_seek_version;
        v_previous_count := v_count;

        -- STEP 1: PEEK using STATIC SQL (plan cached, very fast)
        -- v_multi_row is branched here (rather than folded into the WHERE
        -- clause as a bound parameter) so each concrete query keeps an
        -- unconditional seek predicate - once PL/pgSQL switches to its
        -- cached generic plan (after 5 calls), a parameter-gated
        -- "(NOT v_multi_row AND name >= $x) OR (v_multi_row AND ...)"
        -- predicate stops the planner from using name as an index
        -- condition at all, degrading every subsequent peek to a full
        -- index scan filtered row-by-row instead of a bounded range scan.
        -- v_multi_row's seek predicate is a keyset tuple comparison
        -- ("name > x OR (name = x AND tiebreak)") - Postgres does not
        -- split this OR into indexable form even with fully literal
        -- values, so it falls back to a full scan filtered row-by-row.
        -- Splitting it into two independently-indexable branches (exact
        -- name match with the tiebreak filter, vs. strictly-past name)
        -- combined with UNION ALL lets each branch keep name as a real
        -- index condition; the outer ORDER BY/LIMIT picks whichever of
        -- the (at most 2) rows sorts first.
        IF delete_markers = 'only' THEN
            EXECUTE CASE WHEN v_next_seek_strict AND NOT v_multi_row
                THEN v_delete_marker_peek_query_strict
                ELSE v_delete_marker_peek_query
            END
                INTO v_peek_name
                USING _bucket_id, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END,
                    1, v_next_seek_at, v_next_seek_version, v_next_seek_strict;
        ELSIF v_multi_row THEN
            IF v_is_asc THEN
                IF v_upper_bound IS NOT NULL THEN
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND o.name COLLATE "C" < v_upper_bound
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" > v_next_seek AND o.name COLLATE "C" < v_upper_bound
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" ASC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" > v_next_seek
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" ASC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSE
                IF v_upper_bound IS NOT NULL THEN
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND o.name COLLATE "C" >= v_prefix
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek AND o.name COLLATE "C" >= v_prefix
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" DESC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" DESC LIMIT 1;
                ELSE
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" DESC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" DESC LIMIT 1;
                END IF;
            END IF;
        ELSE
            -- Single-row mode is always noncurrent_versions='exclude'. Keep
            -- this predicate literal so generic plans use the current index.
            IF v_is_asc THEN
                IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" > v_next_seek
                      AND o.name COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSIF v_next_seek_strict THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" > v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSIF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" >= v_next_seek
                      AND o.name COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" >= v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSE
                IF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" < v_next_seek
                      AND o.name COLLATE "C" >= v_prefix
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" DESC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" < v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" DESC LIMIT 1;
                END IF;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(v_peek_name, v_prefix, delimiter_param);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Emit and skip to next folder (no heap access needed)
            name := v_common_prefix;
            id := NULL;
            updated_at := NULL;
            created_at := NULL;
            last_accessed_at := NULL;
            metadata := NULL;
            version := NULL;
            archived_at := NULL;
            is_delete_marker := NULL;
            is_versioned := NULL;
            RETURN NEXT;
            v_count := v_count + 1;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := left(v_common_prefix, -1)
                    || chr(ascii(right(v_common_prefix, 1)) + 1);
            ELSE
                v_next_seek := v_common_prefix;
            END IF;
            v_next_seek_at := NULL;
            v_next_seek_version := '';
            v_next_seek_strict := NOT v_is_asc;
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE CASE WHEN v_next_seek_strict AND NOT v_multi_row THEN v_batch_query_strict ELSE v_batch_query END
                USING _bucket_id, v_next_seek,
                CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END, v_file_batch_size, v_next_seek_at, v_next_seek_version,
                v_next_seek_strict
            LOOP
                v_common_prefix := storage.get_common_prefix(v_current.name, v_prefix, delimiter_param);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it. Reset
                    -- strict mode too it may have been set by an earlier
                    -- row in this same batch (see the single-row ASC advance
                    -- below), and v_next_seek here is the folder-triggering
                    -- row's own name, which the next peek must find inclusively.
                    v_next_seek := CASE
                        WHEN v_is_asc THEN v_current.name
                        ELSE v_current.name || delimiter_param
                    END;
                    v_next_seek_at := NULL;
                    v_next_seek_version := '';
                    v_next_seek_strict := false;
                    EXIT;
                END IF;

                -- Emit file
                name := v_current.name;
                id := v_current.id;
                updated_at := v_current.updated_at;
                created_at := v_current.created_at;
                last_accessed_at := v_current.last_accessed_at;
                metadata := v_current.metadata;
                version := v_current.version;
                archived_at := v_current.archived_at;
                is_delete_marker := v_current.is_delete_marker;
                is_versioned := v_current.is_versioned;
                RETURN NEXT;
                v_count := v_count + 1;

                -- when v_multi_row, stay on this name and record its
                -- archived_at as the new tiebreak so remaining rows for the
                -- same key are picked up before moving to the next name
                IF v_multi_row THEN
                    v_next_seek := v_current.name;
                    v_next_seek_at := COALESCE(date_trunc('milliseconds', v_current.archived_at), 'infinity'::timestamptz);
                    v_next_seek_version := COALESCE(v_current.version, '');
                    v_next_seek_strict := false;
                ELSIF v_is_asc THEN
                    -- Appending the delimiter as a fake lexical successor
                    -- would skip a real key like `name || '!'` (or any
                    -- character sorting below the delimiter), which sorts
                    -- between `name` and `name || delimiter`. Track the real
                    -- name and mark the next comparison strict instead.
                    v_next_seek := v_current.name;
                    v_next_seek_strict := true;
                ELSE
                    v_next_seek := v_current.name;
                END IF;

                EXIT WHEN v_count >= max_keys;
            END LOOP;
        END IF;

        IF v_count = v_previous_count
           AND v_next_seek IS NOT DISTINCT FROM v_previous_seek
           AND v_next_seek_at IS NOT DISTINCT FROM v_previous_seek_at
           AND v_next_seek_version IS NOT DISTINCT FROM v_previous_seek_version THEN
            RAISE EXCEPTION 'storage.list_objects_with_delimiter made no progress at seek (%, %, %)',
                v_next_seek, v_next_seek_at, v_next_seek_version;
        END IF;
    END LOOP;
END;
$_$;


ALTER FUNCTION storage.list_objects_with_delimiter(_bucket_id text, prefix_param text, delimiter_param text, max_keys integer, start_after text, next_token text, sort_order text, noncurrent_versions text, delete_markers text, next_token_archived_at timestamp with time zone, next_token_version text) OWNER TO supabase_storage_admin;

--
-- Name: operation(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.operation() RETURNS text
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    RETURN current_setting('storage.operation', true);
END;
$$;


ALTER FUNCTION storage.operation() OWNER TO supabase_storage_admin;

--
-- Name: protect_active_lifecycle_states(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.protect_active_lifecycle_states() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM storage.bucket_lifecycle_states
        WHERE bucket_id = OLD.id
          AND NOT (
              continuation IS NULL
              OR (continuation @> '{"continuationVersion": 1}' AND continuation #> '{batch,inFlight}' IS NULL)
          )
    ) THEN
        RAISE EXCEPTION 'update or delete on table "buckets" violates foreign key constraint "bucket_lifecycle_states_bucket_id_fkey" on table "bucket_lifecycle_states"'
            USING ERRCODE = 'foreign_key_violation',
                  DETAIL = format('Key (id)=(%s) is still referenced from table "bucket_lifecycle_states".', OLD.id),
                  SCHEMA = 'storage',
                  TABLE = 'bucket_lifecycle_states',
                  CONSTRAINT = 'bucket_lifecycle_states_bucket_id_fkey';
    END IF;
    RETURN OLD;
END;
$$;


ALTER FUNCTION storage.protect_active_lifecycle_states() OWNER TO supabase_storage_admin;

--
-- Name: protect_bucket_control_columns(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.protect_bucket_control_columns() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
  configuration_changed boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.lifecycle_configuration IS NOT NULL
       OR NEW.lifecycle_configuration_generation IS NOT NULL THEN
      IF NOT pg_has_role(current_user, TG_ARGV[0], 'MEMBER') THEN
        RAISE EXCEPTION 'only members of the configured storage service role may insert lifecycle policy state'
          USING ERRCODE = '42501',
                HINT = format(
                  'Insert with both lifecycle columns NULL and configure lifecycle through the Storage API afterward, or insert as a member of %I.',
                  TG_ARGV[0]
                );
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  configuration_changed =
    OLD.lifecycle_configuration IS DISTINCT FROM NEW.lifecycle_configuration
    OR OLD.lifecycle_configuration_generation IS DISTINCT FROM NEW.lifecycle_configuration_generation;

  IF NOT configuration_changed THEN
    RETURN NEW;
  END IF;

  IF NEW.type IS DISTINCT FROM 'STANDARD' THEN
    RAISE EXCEPTION 'bucket versioning and lifecycle controls require a Standard bucket'
      USING ERRCODE = '0A000';
  END IF;

  IF NEW.lifecycle_configuration IS NULL
     AND NEW.lifecycle_configuration_generation IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.lifecycle_configuration IS NULL
     OR NEW.lifecycle_configuration_generation IS NULL
     OR OLD.lifecycle_configuration IS NOT DISTINCT FROM NEW.lifecycle_configuration
     OR OLD.lifecycle_configuration_generation IS NOT DISTINCT FROM NEW.lifecycle_configuration_generation THEN
    RAISE EXCEPTION 'a changed lifecycle policy requires a new non-null generation'
      USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION storage.protect_bucket_control_columns() OWNER TO supabase_storage_admin;

--
-- Name: protect_delete(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.protect_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Check if storage.allow_delete_query is set to 'true'
    IF COALESCE(current_setting('storage.allow_delete_query', true), 'false') != 'true' THEN
        RAISE EXCEPTION 'Direct deletion from storage tables is not allowed. Use the Storage API instead.'
            USING HINT = 'This prevents accidental data loss from orphaned objects.',
                  ERRCODE = '42501';
    END IF;
    RETURN NULL;
END;
$$;


ALTER FUNCTION storage.protect_delete() OWNER TO supabase_storage_admin;

--
-- Name: reconcile_lifecycle_state(text, boolean); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
    bucket storage.buckets%ROWTYPE;
    active boolean;
    idle boolean;
    state_generation uuid;
BEGIN
    SELECT * INTO bucket FROM storage.buckets WHERE id = target_bucket_id FOR NO KEY UPDATE;
    IF NOT FOUND THEN
        RETURN;
    END IF;

    SELECT continuation IS NULL OR (
               continuation @> '{"continuationVersion": 1}'
               AND continuation #> '{batch,inFlight}' IS NULL
           ), generation
    INTO idle, state_generation
    FROM storage.bucket_lifecycle_states
    WHERE bucket_id = target_bucket_id
    FOR UPDATE;

    IF bucket.lifecycle_configuration IS NULL THEN
        DELETE FROM storage.bucket_lifecycle_states
        WHERE bucket_id = target_bucket_id
          AND idle IS TRUE;

        UPDATE storage.bucket_lifecycle_states
        SET next_run_at = clock_timestamp(), updated_at = clock_timestamp()
        WHERE bucket_id = target_bucket_id
          AND idle IS NOT TRUE;
        RETURN;
    END IF;

    active := bucket.versioning_status <> 'DISABLED'
        AND bucket.lifecycle_configuration @> '{"rules":[{"status":"Enabled"}]}'::jsonb;

    -- The state row records the generation it was reconciled with so callers need not detect
    -- policy changes. Rows without a recorded generation keep their work.
    policy_changed := policy_changed OR (
        state_generation IS NOT NULL AND state_generation <> bucket.lifecycle_configuration_generation
    );

    INSERT INTO storage.bucket_lifecycle_states AS state (bucket_id, generation, next_run_at)
    VALUES (bucket.id, bucket.lifecycle_configuration_generation, CASE WHEN active THEN clock_timestamp() END)
    ON CONFLICT (bucket_id) DO UPDATE
    SET next_run_at = CASE
            WHEN policy_changed THEN
                CASE WHEN active OR idle IS NOT TRUE THEN clock_timestamp() END
            ELSE EXCLUDED.next_run_at
        END,
        generation = EXCLUDED.generation,
        claim_id = CASE WHEN policy_changed AND idle IS TRUE
                        THEN NULL ELSE state.claim_id END,
        claim_until = CASE WHEN policy_changed AND idle IS TRUE
                           THEN NULL ELSE state.claim_until END,
        continuation = CASE WHEN policy_changed AND idle IS TRUE
                            THEN NULL ELSE state.continuation END,
        failure_count = CASE WHEN policy_changed AND idle IS TRUE
                             THEN 0 ELSE state.failure_count END,
        last_error = CASE WHEN policy_changed AND idle IS TRUE
                          THEN NULL ELSE state.last_error END,
        updated_at = clock_timestamp()
    WHERE policy_changed OR (state.next_run_at IS NULL AND EXCLUDED.next_run_at IS NOT NULL);
END;
$$;


ALTER FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) OWNER TO supabase_storage_admin;

--
-- Name: search(text, text, integer, integer, integer, text, text, text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.search(prefix text, bucketname text, limits integer DEFAULT 100, levels integer DEFAULT 1, offsets integer DEFAULT 0, search text DEFAULT ''::text, sortcolumn text DEFAULT 'name'::text, sortorder text DEFAULT 'asc'::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text) RETURNS TABLE(name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;
    v_delimiter CONSTANT TEXT := '/';

    -- Configuration
    v_limit INT;
    v_prefix TEXT;
    v_prefix_lower TEXT;
    v_prefix_len INT;
    v_prefix_start INT;
    v_combined_levels INT;
    v_is_asc BOOLEAN;
    v_order_by TEXT;
    v_sort_order TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;
    v_version_filter TEXT;
    v_multi_row BOOLEAN;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;
    v_delete_marker_peek_query TEXT;
    v_delete_marker_peek_query_strict TEXT;

    -- Seek state
    v_next_seek TEXT;
    v_next_seek_at TIMESTAMPTZ;
    v_next_seek_version TEXT;
    v_next_seek_strict BOOLEAN := false;
    v_count INT := 0;
    v_skipped INT := 0;
    v_previous_seek TEXT;
    v_previous_seek_at TIMESTAMPTZ;
    v_previous_seek_version TEXT;
    v_previous_count INT;
    v_previous_skipped INT;
BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_limit := LEAST(coalesce(limits, 100), 1500);
    v_prefix := coalesce(prefix, '') || coalesce(search, '');
    v_prefix_lower := lower(v_prefix);
    v_prefix_len := length(coalesce(prefix, ''));
    v_prefix_start := coalesce(array_length(string_to_array(coalesce(prefix, ''), v_delimiter), 1), 1);
    v_combined_levels := coalesce(array_length(string_to_array(v_prefix, v_delimiter), 1), 1);
    v_is_asc := lower(coalesce(sortorder, 'asc')) = 'asc';
    v_file_batch_size := LEAST(GREATEST(v_limit * 2, 100), 1000);
    v_next_seek_at := NULL;
    v_next_seek_version := '';

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    v_multi_row := noncurrent_versions IN ('only', 'include');

    v_version_filter := '';
    IF noncurrent_versions = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NULL';
    ELSIF noncurrent_versions = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NOT NULL';
    END IF;
    IF delete_markers = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND NOT o.is_delete_marker';
    ELSIF delete_markers = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.is_delete_marker';
    END IF;

    -- Validate sort column
    CASE lower(coalesce(sortcolumn, 'name'))
        WHEN 'name' THEN v_order_by := 'name';
        WHEN 'updated_at' THEN v_order_by := 'updated_at';
        WHEN 'created_at' THEN v_order_by := 'created_at';
        WHEN 'last_accessed_at' THEN v_order_by := 'last_accessed_at';
        ELSE v_order_by := 'name';
    END CASE;

    v_sort_order := CASE WHEN v_is_asc THEN 'asc' ELSE 'desc' END;

    -- ========================================================================
    -- NON-NAME SORTING: Use path_tokens approach
    -- ========================================================================
    IF v_order_by != 'name' THEN
        RETURN QUERY EXECUTE format(
            $sql$
            WITH folders AS (
                SELECT array_to_string(path_tokens[$1:$2], '/') AS folder
                FROM storage.objects
                WHERE objects.name ILIKE $3 || '%%'
                  AND bucket_id = $4
                  AND array_length(objects.path_tokens, 1) <> $2
                  AND ($7 != 'exclude' OR objects.archived_at IS NULL)
                  AND ($7 != 'only' OR objects.archived_at IS NOT NULL)
                  AND ($8 != 'exclude' OR NOT objects.is_delete_marker)
                  AND ($8 != 'only' OR objects.is_delete_marker)
                GROUP BY folder
                ORDER BY folder %s
            )
            (SELECT folder AS "name",
                   NULL::uuid AS id,
                   NULL::timestamptz AS updated_at,
                   NULL::timestamptz AS created_at,
                   NULL::timestamptz AS last_accessed_at,
                   NULL::jsonb AS metadata,
                   NULL::text AS version,
                   NULL::timestamptz AS archived_at,
                   NULL::boolean AS is_delete_marker,
                   NULL::boolean AS is_versioned FROM folders)
            UNION ALL
            (SELECT array_to_string(path_tokens[$1:$2], '/') AS "name",
                   id, updated_at, created_at, last_accessed_at, metadata,
                   version, archived_at, is_delete_marker, is_versioned
             FROM storage.objects
             WHERE objects.name ILIKE $3 || '%%'
               AND bucket_id = $4
               AND array_length(objects.path_tokens, 1) = $2
               AND ($7 != 'exclude' OR objects.archived_at IS NULL)
               AND ($7 != 'only' OR objects.archived_at IS NOT NULL)
               AND ($8 != 'exclude' OR NOT objects.is_delete_marker)
               AND ($8 != 'only' OR objects.is_delete_marker)
             -- name, then version, as tiebreaks so two versions of the same
             -- key tying on the sort column still sort deterministically
             ORDER BY %I %s, name COLLATE "C" %s, COALESCE(version, '') %s)
            LIMIT $5 OFFSET $6
            $sql$, v_sort_order, v_order_by, v_sort_order, v_sort_order, v_sort_order
        ) USING v_prefix_start, v_combined_levels, v_prefix, bucketname, v_limit, offsets, noncurrent_versions, delete_markers;
        RETURN;
    END IF;

    -- ========================================================================
    -- NAME SORTING: Hybrid skip-scan with batch optimization
    -- ========================================================================

    -- Calculate upper bound for prefix filtering
    IF v_prefix_lower = '' THEN
        v_upper_bound := NULL;
    ELSIF right(v_prefix_lower, 1) = v_delimiter THEN
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(v_delimiter) + 1);
    ELSE
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(right(v_prefix_lower, 1)) + 1);
    END IF;

    -- Build a resume-safe batch query. The exact-name branch returns remaining
    -- versions after the current (archived_at, version) boundary; the strict
    -- name branch returns subsequent keys. UNION ALL keeps both predicates
    -- independently indexable.
    IF v_is_asc THEN
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" > $2 AND lower(o.name) COLLATE "C" < $3' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" ASC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" > $2' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" ASC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        END IF;
    ELSE
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2 AND lower(o.name) COLLATE "C" >= $3' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" DESC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" DESC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        END IF;
    END IF;

    -- Keep the delete-marker predicate literal so the cached generic
    -- plan can use idx_objects_delete_markers during the main-loop peek.
    IF delete_markers = 'only' THEN
        IF v_multi_row THEN
            v_delete_marker_peek_query :=
                'SELECT marker_page.name FROM (' || v_batch_query || ') marker_page LIMIT 1';
        ELSIF v_is_asc THEN
            -- Two separate literal query strings, not one gated by a bound
            -- boolean: folding "$n AND op1 OR NOT $n AND op2" into a single
            -- query defeats the generic plan's ability to push either
            -- comparison into the index. Branching in PL/pgSQL control flow
            -- instead keeps each query's index condition intact.
            v_delete_marker_peek_query :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" >= $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" < $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1';
            -- Strict variant: used once the single-row ASC batch advance
            -- (below) has left v_next_seek pointing at the last row already
            -- emitted, so a plain >= would re-match it forever.
            v_delete_marker_peek_query_strict :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" > $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" < $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1';
        ELSE
            v_delete_marker_peek_query :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" < $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" >= $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1';
        END IF;
    END IF;

    -- Initialize seek position
    IF v_is_asc THEN
        v_next_seek := v_prefix_lower;
    ELSE
        -- DESC performs one specialized initial seek so partial current-version
        -- and delete-marker indexes remain available.
        EXECUTE format(
            'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1%s%s ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1',
            CASE WHEN v_upper_bound IS NOT NULL
                THEN ' AND lower(o.name) COLLATE "C" >= $2 AND lower(o.name) COLLATE "C" < $3'
                ELSE ''
            END,
            v_version_filter
        )
        INTO v_peek_name
        USING bucketname, v_prefix_lower, v_upper_bound;

        IF v_peek_name IS NOT NULL THEN
            v_next_seek := lower(v_peek_name) || v_delimiter;
        ELSE
            RETURN;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch and
    -- the delete-marker-only path
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= v_limit;

        v_previous_seek := v_next_seek;
        v_previous_seek_at := v_next_seek_at;
        v_previous_seek_version := v_next_seek_version;
        v_previous_count := v_count;
        v_previous_skipped := v_skipped;

        -- STEP 1: PEEK
        v_peek_name := NULL;
        IF delete_markers = 'only' THEN
            EXECUTE CASE WHEN v_next_seek_strict
                THEN v_delete_marker_peek_query_strict
                ELSE v_delete_marker_peek_query
            END
                INTO v_peek_name
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END,
                    1, v_next_seek_at, v_next_seek_version;
        ELSIF v_multi_row AND v_next_seek_at IS NOT NULL THEN
            SELECT o.name INTO v_peek_name
            FROM storage.objects o
            WHERE o.bucket_id = bucketname
              AND lower(o.name) COLLATE "C" = v_next_seek
              AND (COALESCE(o.archived_at, 'infinity'::timestamptz) < v_next_seek_at
                   OR (COALESCE(o.archived_at, 'infinity'::timestamptz) = v_next_seek_at
                       AND COALESCE(o.version, '') > v_next_seek_version))
              AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
              AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
              AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
              AND (delete_markers != 'only' OR o.is_delete_marker)
            ORDER BY COALESCE(o.archived_at, 'infinity'::timestamptz) DESC,
                     COALESCE(o.version, '') ASC
            LIMIT 1;

            -- The current key is exhausted. Clear its version boundary and
            -- make the following ASC name peek strict. Appending '/' is not a
            -- valid lexical successor because keys ending in characters such
            -- as '!' sort between the exhausted name and name || '/'.
            IF v_peek_name IS NULL THEN
                IF v_is_asc THEN
                    v_next_seek_strict := true;
                END IF;
                v_next_seek_at := NULL;
                v_next_seek_version := '';
            END IF;
        END IF;

        -- Single-row mode is always noncurrent_versions='exclude'. Keep the
        -- current-row predicate literal so generic plans use the current index.
        IF delete_markers != 'only' AND v_peek_name IS NULL AND NOT v_multi_row THEN
            IF v_is_asc THEN
                IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSIF v_next_seek_strict THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSIF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSIF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                  AND o.archived_at IS NULL
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                  AND o.archived_at IS NULL
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        ELSIF delete_markers != 'only' AND v_peek_name IS NULL AND v_is_asc THEN
            IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSIF v_next_seek_strict THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSIF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            END IF;
        ELSIF delete_markers != 'only' AND v_peek_name IS NULL THEN
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- If the peek landed on a different key than we were tracking, any
        -- version boundary belongs to the OLD key and must not leak into the
        -- new one - e.g. the deleteMarkers='only' peek doesn't know or care
        -- whether it's continuing the same key or jumping to a new one, so
        -- it never clears these itself.
        IF lower(v_peek_name) IS DISTINCT FROM v_next_seek THEN
            v_next_seek_at := NULL;
            v_next_seek_version := '';
        END IF;

        -- The peek is authoritative for the next key to process. This is
        -- especially important after exhausting a multi-version key: the
        -- version boundary has been cleared, so executing the batch against
        -- a stale v_next_seek would replay every version of that old key.
        v_next_seek := lower(v_peek_name);
        v_next_seek_strict := false;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(lower(v_peek_name), v_prefix_lower, v_delimiter);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Handle offset, emit if needed, skip to next folder
            IF v_skipped < offsets THEN
                v_skipped := v_skipped + 1;
            ELSE
                name := substring(rtrim(storage.get_common_prefix(v_peek_name, v_prefix, v_delimiter), v_delimiter) from v_prefix_len + 1);
                id := NULL;
                updated_at := NULL;
                created_at := NULL;
                last_accessed_at := NULL;
                metadata := NULL;
                version := NULL;
                archived_at := NULL;
                is_delete_marker := NULL;
                is_versioned := NULL;
                RETURN NEXT;
                v_count := v_count + 1;
            END IF;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := lower(left(v_common_prefix, -1)) || chr(ascii(v_delimiter) + 1);
            ELSE
                v_next_seek := lower(v_common_prefix);
            END IF;
            v_next_seek_at := NULL;
            v_next_seek_version := '';
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix_lower is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE v_batch_query
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END, v_file_batch_size,
                    v_next_seek_at, v_next_seek_version
            LOOP
                v_common_prefix := storage.get_common_prefix(lower(v_current.name), v_prefix_lower, v_delimiter);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it. Reset
                    -- strict mode too - it may have been set by an earlier
                    -- row in this same batch (see the single-row ASC advance
                    -- below), and v_next_seek here is the folder-triggering
                    -- row's own name, which the next peek must find inclusively.
                    v_next_seek := CASE
                        WHEN v_is_asc THEN lower(v_current.name)
                        ELSE lower(v_current.name) || v_delimiter
                    END;
                    v_next_seek_at := NULL;
                    v_next_seek_version := '';
                    v_next_seek_strict := false;
                    EXIT;
                END IF;

                -- Handle offset skipping
                IF v_skipped < offsets THEN
                    v_skipped := v_skipped + 1;
                ELSE
                    -- Emit file
                    name := substring(v_current.name from v_prefix_len + 1);
                    id := v_current.id;
                    updated_at := v_current.updated_at;
                    created_at := v_current.created_at;
                    last_accessed_at := v_current.last_accessed_at;
                    metadata := v_current.metadata;
                    version := v_current.version;
                    archived_at := v_current.archived_at;
                    is_delete_marker := v_current.is_delete_marker;
                    is_versioned := v_current.is_versioned;
                    RETURN NEXT;
                    v_count := v_count + 1;
                END IF;

                -- Multi-row mode must remain on this key until all of its
                -- versions have crossed the internal batch boundary.
                IF v_multi_row THEN
                    v_next_seek := lower(v_current.name);
                    v_next_seek_at := COALESCE(v_current.archived_at, 'infinity'::timestamptz);
                    v_next_seek_version := COALESCE(v_current.version, '');
                ELSIF v_is_asc THEN
                    -- Appending the delimiter as a fake lexical successor would
                    -- skip a real key like `name || '!'` (or any character
                    -- sorting below the delimiter), which sorts between `name`
                    -- and `name || delimiter`. Track the real name and mark the
                    -- next comparison strict instead - same fix as the
                    -- exhausted-key case above.
                    v_next_seek := lower(v_current.name);
                    v_next_seek_strict := true;
                ELSE
                    v_next_seek := lower(v_current.name);
                END IF;

                EXIT WHEN v_count >= v_limit;
            END LOOP;
        END IF;

        IF v_count = v_previous_count
           AND v_skipped = v_previous_skipped
           AND v_next_seek IS NOT DISTINCT FROM v_previous_seek
           AND v_next_seek_at IS NOT DISTINCT FROM v_previous_seek_at
           AND v_next_seek_version IS NOT DISTINCT FROM v_previous_seek_version THEN
            RAISE EXCEPTION 'storage.search made no progress at seek (%, %, %)',
                v_next_seek, v_next_seek_at, v_next_seek_version;
        END IF;
    END LOOP;
END;
$_$;


ALTER FUNCTION storage.search(prefix text, bucketname text, limits integer, levels integer, offsets integer, search text, sortcolumn text, sortorder text, noncurrent_versions text, delete_markers text) OWNER TO supabase_storage_admin;

--
-- Name: search_by_timestamp(text, text, integer, integer, text, text, text, text, text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.search_by_timestamp(p_prefix text, p_bucket_id text, p_limit integer, p_level integer, p_start_after text, p_sort_order text, p_sort_column text, p_sort_column_after text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, p_start_after_version text DEFAULT ''::text) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_cursor_op text;
    v_query text;
    v_prefix text;
    v_prefix_pattern text;
    v_sort_order text;
    v_sort_column text;
    v_version_tiebreak text;
BEGIN
    v_prefix := coalesce(p_prefix, '');
    -- Keep the raw prefix for common-prefix calculations and escape only LIKE metacharacters.
    v_prefix_pattern := replace(v_prefix, chr(92), chr(92) || chr(92));
    v_prefix_pattern := replace(v_prefix_pattern, '%', chr(92) || '%');
    v_prefix_pattern := replace(v_prefix_pattern, '_', chr(92) || '_');

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    -- $9 is only populated in multi-row mode; it's always '' otherwise, so
    -- only use each row's real version as a tiebreak in multi-row mode.
    v_version_tiebreak := CASE WHEN noncurrent_versions IN ('only', 'include') THEN 'COALESCE(version, '''')' ELSE '''''' END;

    -- Defense-in-depth: this function is independently reachable and must
    -- not trust p_sort_order/p_sort_column to already be validated by a
    -- caller. Normalize to the same strict allow-list storage.search_v2
    -- uses before interpolating anything into dynamic SQL below.
    v_sort_order := lower(coalesce(p_sort_order, 'asc'));
    IF v_sort_order NOT IN ('asc', 'desc') THEN
        v_sort_order := 'asc';
    END IF;

    v_sort_column := lower(coalesce(p_sort_column, 'updated_at'));
    IF v_sort_column NOT IN ('updated_at', 'created_at') THEN
        v_sort_column := 'updated_at';
    END IF;

    IF v_sort_order = 'asc' THEN
        v_cursor_op := '>';
    ELSE
        v_cursor_op := '<';
    END IF;

    v_query := format($sql$
        WITH raw_objects AS (
            SELECT
                o.name AS obj_name,
                o.id AS obj_id,
                o.updated_at AS obj_updated_at,
                o.created_at AS obj_created_at,
                o.last_accessed_at AS obj_last_accessed_at,
                o.metadata AS obj_metadata,
                o.version AS obj_version,
                o.archived_at AS obj_archived_at,
                o.is_delete_marker AS obj_is_delete_marker,
                o.is_versioned AS obj_is_versioned,
                storage.get_common_prefix(o.name, $1, '/') AS common_prefix
            FROM storage.objects o
            WHERE o.bucket_id = $2
              AND o.name COLLATE "C" LIKE $10 || '%%'
              AND ($7 != 'exclude' OR o.archived_at IS NULL)
              AND ($7 != 'only' OR o.archived_at IS NOT NULL)
              AND ($8 != 'exclude' OR NOT o.is_delete_marker)
              AND ($8 != 'only' OR o.is_delete_marker)
        ),
        -- Aggregate common prefixes (folders)
        -- Both created_at and updated_at use MIN(obj_created_at) to match the old prefixes table behavior
        aggregated_prefixes AS (
            SELECT
                common_prefix AS name,
                NULL::uuid AS id,
                MIN(obj_created_at) AS updated_at,
                MIN(obj_created_at) AS created_at,
                NULL::timestamptz AS last_accessed_at,
                NULL::jsonb AS metadata,
                NULL::text AS version,
                NULL::timestamptz AS archived_at,
                NULL::boolean AS is_delete_marker,
                NULL::boolean AS is_versioned,
                TRUE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NOT NULL
            GROUP BY common_prefix
        ),
        leaf_objects AS (
            SELECT
                obj_name AS name,
                obj_id AS id,
                obj_updated_at AS updated_at,
                obj_created_at AS created_at,
                obj_last_accessed_at AS last_accessed_at,
                obj_metadata AS metadata,
                obj_version AS version,
                obj_archived_at AS archived_at,
                obj_is_delete_marker AS is_delete_marker,
                obj_is_versioned AS is_versioned,
                FALSE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NULL
        ),
        combined AS (
            SELECT * FROM aggregated_prefixes
            UNION ALL
            SELECT * FROM leaf_objects
        ),
        filtered AS (
            SELECT *
            FROM combined
            WHERE (
                $5 = ''
                OR ROW(
                    COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz),
                    name COLLATE "C",
                    %s
                ) %s ROW(
                    -- truncated the same way as the stored value above
                    date_trunc('milliseconds', COALESCE(NULLIF($6, '')::timestamptz, 'epoch'::timestamptz)),
                    $5,
                    $9
                )
            )
        )
        SELECT
            split_part(name, '/', $3) AS key,
            name,
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata,
            version,
            archived_at,
            is_delete_marker,
            is_versioned
        FROM filtered
        ORDER BY
            COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz) %s,
            name COLLATE "C" %s,
            COALESCE(version, '') %s
        LIMIT $4
    $sql$,
        v_sort_column,
        v_version_tiebreak,
        v_cursor_op,
        v_sort_column,
        v_sort_order,
        v_sort_order,
        v_sort_order
    );

    -- version is the third tiebreak component for two versions of the same
    -- key tying on both timestamp and name (see filtered CTE / ORDER BY above)
    RETURN QUERY EXECUTE v_query
    USING v_prefix, p_bucket_id, p_level, p_limit, p_start_after, p_sort_column_after, noncurrent_versions, delete_markers, coalesce(p_start_after_version, ''), v_prefix_pattern;
END;
$_$;


ALTER FUNCTION storage.search_by_timestamp(p_prefix text, p_bucket_id text, p_limit integer, p_level integer, p_start_after text, p_sort_order text, p_sort_column text, p_sort_column_after text, noncurrent_versions text, delete_markers text, p_start_after_version text) OWNER TO supabase_storage_admin;

--
-- Name: search_v2(text, text, integer, integer, text, text, text, text, text, text, timestamp with time zone, text, boolean); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.search_v2(prefix text, bucket_name text, limits integer DEFAULT 100, levels integer DEFAULT 1, start_after text DEFAULT ''::text, sort_order text DEFAULT 'asc'::text, sort_column text DEFAULT 'name'::text, sort_column_after text DEFAULT ''::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, start_after_archived_at timestamp with time zone DEFAULT NULL::timestamp with time zone, start_after_version text DEFAULT ''::text, start_after_is_continuation boolean DEFAULT false) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $$
DECLARE
    v_sort_col text;
    v_sort_ord text;
    v_limit int;
BEGIN
    -- Cap limit to maximum of 1500 records
    v_limit := LEAST(coalesce(limits, 100), 1500);

    -- Validate and normalize sort_order
    v_sort_ord := lower(coalesce(sort_order, 'asc'));
    IF v_sort_ord NOT IN ('asc', 'desc') THEN
        v_sort_ord := 'asc';
    END IF;

    -- Validate and normalize sort_column
    v_sort_col := lower(coalesce(sort_column, 'name'));
    IF v_sort_col NOT IN ('name', 'updated_at', 'created_at') THEN
        v_sort_col := 'name';
    END IF;

    -- Route to appropriate implementation
    IF v_sort_col = 'name' THEN
        -- Use list_objects_with_delimiter for name sorting (most efficient: O(k * log n))
        RETURN QUERY
        SELECT
            split_part(l.name, '/', levels) AS key,
            l.name AS name,
            l.id,
            l.updated_at,
            l.created_at,
            l.last_accessed_at,
            l.metadata,
            l.version,
            l.archived_at,
            l.is_delete_marker,
            l.is_versioned
        FROM storage.list_objects_with_delimiter(
            bucket_name,
            coalesce(prefix, ''),
            '/',
            v_limit,
            CASE WHEN start_after_is_continuation THEN '' ELSE start_after END,
            CASE WHEN start_after_is_continuation THEN start_after ELSE '' END,
            v_sort_ord,
            noncurrent_versions,
            delete_markers,
            start_after_archived_at,
            start_after_version
        ) l;
    ELSE
        -- Use aggregation approach for timestamp sorting
        -- Not efficient for large datasets but supports correct pagination
        RETURN QUERY SELECT * FROM storage.search_by_timestamp(
            prefix, bucket_name, v_limit, levels, start_after,
            v_sort_ord, v_sort_col, sort_column_after,
            noncurrent_versions, delete_markers, start_after_version
        );
    END IF;
END;
$$;


ALTER FUNCTION storage.search_v2(prefix text, bucket_name text, limits integer, levels integer, start_after text, sort_order text, sort_column text, sort_column_after text, noncurrent_versions text, delete_markers text, start_after_archived_at timestamp with time zone, start_after_version text, start_after_is_continuation boolean) OWNER TO supabase_storage_admin;

--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW; 
END;
$$;


ALTER FUNCTION storage.update_updated_at_column() OWNER TO supabase_storage_admin;

--
-- Name: wake_lifecycle_state(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.wake_lifecycle_state() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.lifecycle_configuration IS NULL THEN
        RETURN NEW;
    END IF;

    PERFORM storage.reconcile_lifecycle_state(NEW.id, false);
    RETURN NEW;
END;
$$;


ALTER FUNCTION storage.wake_lifecycle_state() OWNER TO supabase_storage_admin;

--
-- Name: http_request(); Type: FUNCTION; Schema: supabase_functions; Owner: supabase_functions_admin
--

CREATE FUNCTION supabase_functions.http_request() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'supabase_functions'
    AS $$
  DECLARE
    request_id bigint;
    payload jsonb;
    url text := TG_ARGV[0]::text;
    method text := TG_ARGV[1]::text;
    headers jsonb DEFAULT '{}'::jsonb;
    params jsonb DEFAULT '{}'::jsonb;
    timeout_ms integer DEFAULT 1000;
  BEGIN
    IF url IS NULL OR url = 'null' THEN
      RAISE EXCEPTION 'url argument is missing';
    END IF;

    IF method IS NULL OR method = 'null' THEN
      RAISE EXCEPTION 'method argument is missing';
    END IF;

    IF TG_ARGV[2] IS NULL OR TG_ARGV[2] = 'null' THEN
      headers = '{"Content-Type": "application/json"}'::jsonb;
    ELSE
      headers = TG_ARGV[2]::jsonb;
    END IF;

    IF TG_ARGV[3] IS NULL OR TG_ARGV[3] = 'null' THEN
      params = '{}'::jsonb;
    ELSE
      params = TG_ARGV[3]::jsonb;
    END IF;

    IF TG_ARGV[4] IS NULL OR TG_ARGV[4] = 'null' THEN
      timeout_ms = 1000;
    ELSE
      timeout_ms = TG_ARGV[4]::integer;
    END IF;

    CASE
      WHEN method = 'GET' THEN
        SELECT http_get INTO request_id FROM net.http_get(
          url,
          params,
          headers,
          timeout_ms
        );
      WHEN method = 'POST' THEN
        payload = jsonb_build_object(
          'old_record', OLD,
          'record', NEW,
          'type', TG_OP,
          'table', TG_TABLE_NAME,
          'schema', TG_TABLE_SCHEMA
        );

        SELECT http_post INTO request_id FROM net.http_post(
          url,
          payload,
          params,
          headers,
          timeout_ms
        );
      ELSE
        RAISE EXCEPTION 'method argument % is invalid', method;
    END CASE;

    INSERT INTO supabase_functions.hooks
      (hook_table_id, hook_name, request_id)
    VALUES
      (TG_RELID, TG_NAME, request_id);

    RETURN NEW;
  END
$$;


ALTER FUNCTION supabase_functions.http_request() OWNER TO supabase_functions_admin;

--
-- Name: extensions; Type: TABLE; Schema: _realtime; Owner: supabase_admin
--

CREATE TABLE _realtime.extensions (
    id uuid NOT NULL,
    type text,
    settings jsonb,
    tenant_external_id text,
    inserted_at timestamp(0) without time zone NOT NULL,
    updated_at timestamp(0) without time zone NOT NULL
);


ALTER TABLE _realtime.extensions OWNER TO supabase_admin;

--
-- Name: feature_flags; Type: TABLE; Schema: _realtime; Owner: supabase_admin
--

CREATE TABLE _realtime.feature_flags (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    enabled boolean DEFAULT false NOT NULL,
    inserted_at timestamp(0) without time zone NOT NULL,
    updated_at timestamp(0) without time zone NOT NULL,
    rollout_percentage integer DEFAULT 100 NOT NULL,
    bucket_key character varying(255),
    CONSTRAINT rollout_percentage_must_be_between_0_and_100 CHECK (((rollout_percentage >= 0) AND (rollout_percentage <= 100)))
);


ALTER TABLE _realtime.feature_flags OWNER TO supabase_admin;

--
-- Name: schema_migrations; Type: TABLE; Schema: _realtime; Owner: supabase_admin
--

CREATE TABLE _realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp(0) without time zone
);


ALTER TABLE _realtime.schema_migrations OWNER TO supabase_admin;

--
-- Name: tenants; Type: TABLE; Schema: _realtime; Owner: supabase_admin
--

CREATE TABLE _realtime.tenants (
    id uuid NOT NULL,
    name text,
    external_id text,
    jwt_secret text,
    max_concurrent_users integer DEFAULT 200 NOT NULL,
    inserted_at timestamp(0) without time zone NOT NULL,
    updated_at timestamp(0) without time zone NOT NULL,
    max_events_per_second integer DEFAULT 100 NOT NULL,
    postgres_cdc_default text DEFAULT 'postgres_cdc_rls'::text,
    max_bytes_per_second integer DEFAULT 100000 NOT NULL,
    max_channels_per_client integer DEFAULT 100 NOT NULL,
    max_joins_per_second integer DEFAULT 500 NOT NULL,
    suspend boolean DEFAULT false,
    jwt_jwks jsonb,
    notify_private_alpha boolean DEFAULT false,
    private_only boolean DEFAULT false NOT NULL,
    migrations_ran integer DEFAULT 0,
    broadcast_adapter character varying(255) DEFAULT 'gen_rpc'::character varying,
    max_presence_events_per_second integer DEFAULT 1000,
    max_payload_size_in_kb integer DEFAULT 3000,
    max_client_presence_events_per_window integer,
    client_presence_window_ms integer,
    presence_enabled boolean DEFAULT false NOT NULL,
    feature_flags jsonb DEFAULT '{}'::jsonb NOT NULL,
    CONSTRAINT jwt_secret_or_jwt_jwks_required CHECK (((jwt_secret IS NOT NULL) OR (jwt_jwks IS NOT NULL)))
);


ALTER TABLE _realtime.tenants OWNER TO supabase_admin;

--
-- Name: audit_log_entries; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.audit_log_entries (
    instance_id uuid,
    id uuid NOT NULL,
    payload json,
    created_at timestamp with time zone,
    ip_address character varying(64) DEFAULT ''::character varying NOT NULL
);


ALTER TABLE auth.audit_log_entries OWNER TO supabase_auth_admin;

--
-- Name: TABLE audit_log_entries; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.audit_log_entries IS 'Auth: Audit trail for user actions.';


--
-- Name: custom_oauth_providers; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.custom_oauth_providers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    provider_type text NOT NULL,
    identifier text NOT NULL,
    name text NOT NULL,
    client_id text NOT NULL,
    client_secret text NOT NULL,
    acceptable_client_ids text[] DEFAULT '{}'::text[] NOT NULL,
    scopes text[] DEFAULT '{}'::text[] NOT NULL,
    pkce_enabled boolean DEFAULT true NOT NULL,
    attribute_mapping jsonb DEFAULT '{}'::jsonb NOT NULL,
    authorization_params jsonb DEFAULT '{}'::jsonb NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    email_optional boolean DEFAULT false NOT NULL,
    issuer text,
    discovery_url text,
    skip_nonce_check boolean DEFAULT false NOT NULL,
    cached_discovery jsonb,
    discovery_cached_at timestamp with time zone,
    authorization_url text,
    token_url text,
    userinfo_url text,
    jwks_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    custom_claims_allowlist text[] DEFAULT '{}'::text[] NOT NULL,
    CONSTRAINT custom_oauth_providers_authorization_url_https CHECK (((authorization_url IS NULL) OR (authorization_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_authorization_url_length CHECK (((authorization_url IS NULL) OR (char_length(authorization_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_client_id_length CHECK (((char_length(client_id) >= 1) AND (char_length(client_id) <= 512))),
    CONSTRAINT custom_oauth_providers_discovery_url_length CHECK (((discovery_url IS NULL) OR (char_length(discovery_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_identifier_format CHECK ((identifier ~ '^[a-z0-9][a-z0-9:-]{0,48}[a-z0-9]$'::text)),
    CONSTRAINT custom_oauth_providers_issuer_length CHECK (((issuer IS NULL) OR ((char_length(issuer) >= 1) AND (char_length(issuer) <= 2048)))),
    CONSTRAINT custom_oauth_providers_jwks_uri_https CHECK (((jwks_uri IS NULL) OR (jwks_uri ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_jwks_uri_length CHECK (((jwks_uri IS NULL) OR (char_length(jwks_uri) <= 2048))),
    CONSTRAINT custom_oauth_providers_name_length CHECK (((char_length(name) >= 1) AND (char_length(name) <= 100))),
    CONSTRAINT custom_oauth_providers_oauth2_requires_endpoints CHECK (((provider_type <> 'oauth2'::text) OR ((authorization_url IS NOT NULL) AND (token_url IS NOT NULL) AND (userinfo_url IS NOT NULL)))),
    CONSTRAINT custom_oauth_providers_oidc_discovery_url_https CHECK (((provider_type <> 'oidc'::text) OR (discovery_url IS NULL) OR (discovery_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_oidc_issuer_https CHECK (((provider_type <> 'oidc'::text) OR (issuer IS NULL) OR (issuer ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_oidc_requires_issuer CHECK (((provider_type <> 'oidc'::text) OR (issuer IS NOT NULL))),
    CONSTRAINT custom_oauth_providers_provider_type_check CHECK ((provider_type = ANY (ARRAY['oauth2'::text, 'oidc'::text]))),
    CONSTRAINT custom_oauth_providers_token_url_https CHECK (((token_url IS NULL) OR (token_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_token_url_length CHECK (((token_url IS NULL) OR (char_length(token_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_userinfo_url_https CHECK (((userinfo_url IS NULL) OR (userinfo_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_userinfo_url_length CHECK (((userinfo_url IS NULL) OR (char_length(userinfo_url) <= 2048)))
);


ALTER TABLE auth.custom_oauth_providers OWNER TO supabase_auth_admin;

--
-- Name: flow_state; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.flow_state (
    id uuid NOT NULL,
    user_id uuid,
    auth_code text,
    code_challenge_method auth.code_challenge_method,
    code_challenge text,
    provider_type text NOT NULL,
    provider_access_token text,
    provider_refresh_token text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    authentication_method text NOT NULL,
    auth_code_issued_at timestamp with time zone,
    invite_token text,
    referrer text,
    oauth_client_state_id uuid,
    linking_target_id uuid,
    email_optional boolean DEFAULT false NOT NULL
);


ALTER TABLE auth.flow_state OWNER TO supabase_auth_admin;

--
-- Name: TABLE flow_state; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.flow_state IS 'Stores metadata for all OAuth/SSO login flows';


--
-- Name: identities; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.identities (
    provider_id text NOT NULL,
    user_id uuid NOT NULL,
    identity_data jsonb NOT NULL,
    provider text NOT NULL,
    last_sign_in_at timestamp with time zone,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    email text GENERATED ALWAYS AS (lower((identity_data ->> 'email'::text))) STORED,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


ALTER TABLE auth.identities OWNER TO supabase_auth_admin;

--
-- Name: TABLE identities; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.identities IS 'Auth: Stores identities associated to a user.';


--
-- Name: COLUMN identities.email; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.identities.email IS 'Auth: Email is a generated column that references the optional email property in the identity_data';


--
-- Name: instances; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.instances (
    id uuid NOT NULL,
    uuid uuid,
    raw_base_config text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone
);


ALTER TABLE auth.instances OWNER TO supabase_auth_admin;

--
-- Name: TABLE instances; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.instances IS 'Auth: Manages users across multiple sites.';


--
-- Name: mfa_amr_claims; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_amr_claims (
    session_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    authentication_method text NOT NULL,
    id uuid NOT NULL
);


ALTER TABLE auth.mfa_amr_claims OWNER TO supabase_auth_admin;

--
-- Name: TABLE mfa_amr_claims; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.mfa_amr_claims IS 'auth: stores authenticator method reference claims for multi factor authentication';


--
-- Name: mfa_challenges; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_challenges (
    id uuid NOT NULL,
    factor_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    verified_at timestamp with time zone,
    ip_address inet NOT NULL,
    otp_code text,
    web_authn_session_data jsonb
);


ALTER TABLE auth.mfa_challenges OWNER TO supabase_auth_admin;

--
-- Name: TABLE mfa_challenges; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.mfa_challenges IS 'auth: stores metadata about challenge requests made';


--
-- Name: mfa_factors; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_factors (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    friendly_name text,
    factor_type auth.factor_type NOT NULL,
    status auth.factor_status NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    secret text,
    phone text,
    last_challenged_at timestamp with time zone,
    web_authn_credential jsonb,
    web_authn_aaguid uuid,
    last_webauthn_challenge_data jsonb
);


ALTER TABLE auth.mfa_factors OWNER TO supabase_auth_admin;

--
-- Name: TABLE mfa_factors; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.mfa_factors IS 'auth: stores metadata about factors';


--
-- Name: COLUMN mfa_factors.last_webauthn_challenge_data; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.mfa_factors.last_webauthn_challenge_data IS 'Stores the latest WebAuthn challenge data including attestation/assertion for customer verification';


--
-- Name: mfa_recovery_code_sets; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_recovery_code_sets (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    mfa_factor_id uuid NOT NULL,
    failed_verification_count integer DEFAULT 0 NOT NULL,
    verification_locked_until timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT mfa_recovery_code_sets_failed_verification_count_check CHECK ((failed_verification_count >= 0))
);


ALTER TABLE auth.mfa_recovery_code_sets OWNER TO supabase_auth_admin;

--
-- Name: mfa_recovery_codes; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_recovery_codes (
    id uuid NOT NULL,
    mfa_recovery_code_set_id uuid NOT NULL,
    code_hash text NOT NULL,
    consumed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE auth.mfa_recovery_codes OWNER TO supabase_auth_admin;

--
-- Name: oauth_authorizations; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_authorizations (
    id uuid NOT NULL,
    authorization_id text NOT NULL,
    client_id uuid NOT NULL,
    user_id uuid,
    redirect_uri text NOT NULL,
    scope text NOT NULL,
    state text,
    resource text,
    code_challenge text,
    code_challenge_method auth.code_challenge_method,
    response_type auth.oauth_response_type DEFAULT 'code'::auth.oauth_response_type NOT NULL,
    status auth.oauth_authorization_status DEFAULT 'pending'::auth.oauth_authorization_status NOT NULL,
    authorization_code text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '00:03:00'::interval) NOT NULL,
    approved_at timestamp with time zone,
    nonce text,
    CONSTRAINT oauth_authorizations_authorization_code_length CHECK ((char_length(authorization_code) <= 255)),
    CONSTRAINT oauth_authorizations_code_challenge_length CHECK ((char_length(code_challenge) <= 128)),
    CONSTRAINT oauth_authorizations_expires_at_future CHECK ((expires_at > created_at)),
    CONSTRAINT oauth_authorizations_nonce_length CHECK ((char_length(nonce) <= 255)),
    CONSTRAINT oauth_authorizations_redirect_uri_length CHECK ((char_length(redirect_uri) <= 2048)),
    CONSTRAINT oauth_authorizations_resource_length CHECK ((char_length(resource) <= 2048)),
    CONSTRAINT oauth_authorizations_scope_length CHECK ((char_length(scope) <= 4096)),
    CONSTRAINT oauth_authorizations_state_length CHECK ((char_length(state) <= 4096))
);


ALTER TABLE auth.oauth_authorizations OWNER TO supabase_auth_admin;

--
-- Name: oauth_client_states; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_client_states (
    id uuid NOT NULL,
    provider_type text NOT NULL,
    code_verifier text,
    created_at timestamp with time zone NOT NULL
);


ALTER TABLE auth.oauth_client_states OWNER TO supabase_auth_admin;

--
-- Name: TABLE oauth_client_states; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.oauth_client_states IS 'Stores OAuth states for third-party provider authentication flows where Supabase acts as the OAuth client.';


--
-- Name: oauth_clients; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_clients (
    id uuid NOT NULL,
    client_secret_hash text,
    registration_type auth.oauth_registration_type NOT NULL,
    redirect_uris text NOT NULL,
    grant_types text NOT NULL,
    client_name text,
    client_uri text,
    logo_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone,
    client_type auth.oauth_client_type DEFAULT 'confidential'::auth.oauth_client_type NOT NULL,
    token_endpoint_auth_method text NOT NULL,
    CONSTRAINT oauth_clients_client_name_length CHECK ((char_length(client_name) <= 1024)),
    CONSTRAINT oauth_clients_client_uri_length CHECK ((char_length(client_uri) <= 2048)),
    CONSTRAINT oauth_clients_logo_uri_length CHECK ((char_length(logo_uri) <= 2048)),
    CONSTRAINT oauth_clients_token_endpoint_auth_method_check CHECK ((token_endpoint_auth_method = ANY (ARRAY['client_secret_basic'::text, 'client_secret_post'::text, 'none'::text])))
);


ALTER TABLE auth.oauth_clients OWNER TO supabase_auth_admin;

--
-- Name: oauth_consents; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_consents (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    client_id uuid NOT NULL,
    scopes text NOT NULL,
    granted_at timestamp with time zone DEFAULT now() NOT NULL,
    revoked_at timestamp with time zone,
    CONSTRAINT oauth_consents_revoked_after_granted CHECK (((revoked_at IS NULL) OR (revoked_at >= granted_at))),
    CONSTRAINT oauth_consents_scopes_length CHECK ((char_length(scopes) <= 2048)),
    CONSTRAINT oauth_consents_scopes_not_empty CHECK ((char_length(TRIM(BOTH FROM scopes)) > 0))
);


ALTER TABLE auth.oauth_consents OWNER TO supabase_auth_admin;

--
-- Name: one_time_tokens; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.one_time_tokens (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    token_type auth.one_time_token_type NOT NULL,
    token_hash text NOT NULL,
    relates_to text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    CONSTRAINT one_time_tokens_token_hash_check CHECK ((char_length(token_hash) > 0))
);


ALTER TABLE auth.one_time_tokens OWNER TO supabase_auth_admin;

--
-- Name: refresh_tokens; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.refresh_tokens (
    instance_id uuid,
    id bigint NOT NULL,
    token character varying(255),
    user_id character varying(255),
    revoked boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    parent character varying(255),
    session_id uuid
);


ALTER TABLE auth.refresh_tokens OWNER TO supabase_auth_admin;

--
-- Name: TABLE refresh_tokens; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.refresh_tokens IS 'Auth: Store of tokens used to refresh JWT tokens once they expire.';


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE; Schema: auth; Owner: supabase_auth_admin
--

CREATE SEQUENCE auth.refresh_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE auth.refresh_tokens_id_seq OWNER TO supabase_auth_admin;

--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: auth; Owner: supabase_auth_admin
--

ALTER SEQUENCE auth.refresh_tokens_id_seq OWNED BY auth.refresh_tokens.id;


--
-- Name: saml_providers; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.saml_providers (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    entity_id text NOT NULL,
    metadata_xml text NOT NULL,
    metadata_url text,
    attribute_mapping jsonb,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    name_id_format text,
    CONSTRAINT "entity_id not empty" CHECK ((char_length(entity_id) > 0)),
    CONSTRAINT "metadata_url not empty" CHECK (((metadata_url = NULL::text) OR (char_length(metadata_url) > 0))),
    CONSTRAINT "metadata_xml not empty" CHECK ((char_length(metadata_xml) > 0))
);


ALTER TABLE auth.saml_providers OWNER TO supabase_auth_admin;

--
-- Name: TABLE saml_providers; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.saml_providers IS 'Auth: Manages SAML Identity Provider connections.';


--
-- Name: saml_relay_states; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.saml_relay_states (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    request_id text NOT NULL,
    for_email text,
    redirect_to text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    flow_state_id uuid,
    CONSTRAINT "request_id not empty" CHECK ((char_length(request_id) > 0))
);


ALTER TABLE auth.saml_relay_states OWNER TO supabase_auth_admin;

--
-- Name: TABLE saml_relay_states; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.saml_relay_states IS 'Auth: Contains SAML Relay State information for each Service Provider initiated login.';


--
-- Name: schema_migrations; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.schema_migrations (
    version character varying(255) NOT NULL
);


ALTER TABLE auth.schema_migrations OWNER TO supabase_auth_admin;

--
-- Name: TABLE schema_migrations; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.schema_migrations IS 'Auth: Manages updates to the auth system.';


--
-- Name: scim_tokens; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.scim_tokens (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    token_hash text NOT NULL,
    prefix text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    revoked_at timestamp with time zone,
    last_used_at timestamp with time zone,
    CONSTRAINT scim_tokens_expires_at_future CHECK (((expires_at IS NULL) OR (expires_at > created_at))),
    CONSTRAINT scim_tokens_revoked_after_created CHECK (((revoked_at IS NULL) OR (revoked_at >= created_at))),
    CONSTRAINT scim_tokens_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE auth.scim_tokens OWNER TO supabase_auth_admin;

--
-- Name: scim_users; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.scim_users (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    user_id uuid,
    resource jsonb NOT NULL,
    user_name text GENERATED ALWAYS AS (lower((resource ->> 'userName'::text))) STORED NOT NULL,
    external_id text GENERATED ALWAYS AS ((resource ->> 'externalId'::text)) STORED,
    active boolean GENERATED ALWAYS AS (COALESCE(((resource ->> 'active'::text))::boolean, true)) STORED NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE auth.scim_users OWNER TO supabase_auth_admin;

--
-- Name: sessions; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.sessions (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    factor_id uuid,
    aal auth.aal_level,
    not_after timestamp with time zone,
    refreshed_at timestamp without time zone,
    user_agent text,
    ip inet,
    tag text,
    oauth_client_id uuid,
    refresh_token_hmac_key text,
    refresh_token_counter bigint,
    scopes text,
    CONSTRAINT sessions_scopes_length CHECK ((char_length(scopes) <= 4096))
);


ALTER TABLE auth.sessions OWNER TO supabase_auth_admin;

--
-- Name: TABLE sessions; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.sessions IS 'Auth: Stores session data associated to a user.';


--
-- Name: COLUMN sessions.not_after; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sessions.not_after IS 'Auth: Not after is a nullable column that contains a timestamp after which the session should be regarded as expired.';


--
-- Name: COLUMN sessions.refresh_token_hmac_key; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sessions.refresh_token_hmac_key IS 'Holds a HMAC-SHA256 key used to sign refresh tokens for this session.';


--
-- Name: COLUMN sessions.refresh_token_counter; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sessions.refresh_token_counter IS 'Holds the ID (counter) of the last issued refresh token.';


--
-- Name: sso_domains; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.sso_domains (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    domain text NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT "domain not empty" CHECK ((char_length(domain) > 0))
);


ALTER TABLE auth.sso_domains OWNER TO supabase_auth_admin;

--
-- Name: TABLE sso_domains; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.sso_domains IS 'Auth: Manages SSO email address domain mapping to an SSO Identity Provider.';


--
-- Name: sso_providers; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.sso_providers (
    id uuid NOT NULL,
    resource_id text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    disabled boolean,
    CONSTRAINT "resource_id not empty" CHECK (((resource_id = NULL::text) OR (char_length(resource_id) > 0)))
);


ALTER TABLE auth.sso_providers OWNER TO supabase_auth_admin;

--
-- Name: TABLE sso_providers; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.sso_providers IS 'Auth: Manages SSO identity provider information; see saml_providers for SAML.';


--
-- Name: COLUMN sso_providers.resource_id; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sso_providers.resource_id IS 'Auth: Uniquely identifies a SSO provider according to a user-chosen resource ID (case insensitive), useful in infrastructure as code.';


--
-- Name: users; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.users (
    instance_id uuid,
    id uuid NOT NULL,
    aud character varying(255),
    role character varying(255),
    email character varying(255),
    encrypted_password character varying(255),
    email_confirmed_at timestamp with time zone,
    invited_at timestamp with time zone,
    confirmation_token character varying(255),
    confirmation_sent_at timestamp with time zone,
    recovery_token character varying(255),
    recovery_sent_at timestamp with time zone,
    email_change_token_new character varying(255),
    email_change character varying(255),
    email_change_sent_at timestamp with time zone,
    last_sign_in_at timestamp with time zone,
    raw_app_meta_data jsonb,
    raw_user_meta_data jsonb,
    is_super_admin boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    phone text DEFAULT NULL::character varying,
    phone_confirmed_at timestamp with time zone,
    phone_change text DEFAULT ''::character varying,
    phone_change_token character varying(255) DEFAULT ''::character varying,
    phone_change_sent_at timestamp with time zone,
    confirmed_at timestamp with time zone GENERATED ALWAYS AS (LEAST(email_confirmed_at, phone_confirmed_at)) STORED,
    email_change_token_current character varying(255) DEFAULT ''::character varying,
    email_change_confirm_status smallint DEFAULT 0,
    banned_until timestamp with time zone,
    reauthentication_token character varying(255) DEFAULT ''::character varying,
    reauthentication_sent_at timestamp with time zone,
    is_sso_user boolean DEFAULT false NOT NULL,
    deleted_at timestamp with time zone,
    is_anonymous boolean DEFAULT false NOT NULL,
    CONSTRAINT users_email_change_confirm_status_check CHECK (((email_change_confirm_status >= 0) AND (email_change_confirm_status <= 2)))
);


ALTER TABLE auth.users OWNER TO supabase_auth_admin;

--
-- Name: TABLE users; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.users IS 'Auth: Stores user login data within a secure schema.';


--
-- Name: COLUMN users.is_sso_user; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.users.is_sso_user IS 'Auth: Set this column to true when the account comes from SSO. These accounts can have duplicate emails.';


--
-- Name: webauthn_challenges; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.webauthn_challenges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    challenge_type text NOT NULL,
    session_data jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    CONSTRAINT webauthn_challenges_challenge_type_check CHECK ((challenge_type = ANY (ARRAY['signup'::text, 'registration'::text, 'authentication'::text])))
);


ALTER TABLE auth.webauthn_challenges OWNER TO supabase_auth_admin;

--
-- Name: webauthn_credentials; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.webauthn_credentials (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    credential_id bytea NOT NULL,
    public_key bytea NOT NULL,
    attestation_type text DEFAULT ''::text NOT NULL,
    aaguid uuid,
    sign_count bigint DEFAULT 0 NOT NULL,
    transports jsonb DEFAULT '[]'::jsonb NOT NULL,
    backup_eligible boolean DEFAULT false NOT NULL,
    backed_up boolean DEFAULT false NOT NULL,
    friendly_name text DEFAULT ''::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    last_used_at timestamp with time zone
);


ALTER TABLE auth.webauthn_credentials OWNER TO supabase_auth_admin;

--
-- Name: accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.accounts (
    id uuid NOT NULL,
    full_name text NOT NULL,
    email text NOT NULL,
    kyc_status public.kyc_status DEFAULT 'unverified'::public.kyc_status NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.accounts OWNER TO postgres;

--
-- Name: horses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.horses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    microchip text,
    slug text NOT NULL,
    legal_name text NOT NULL,
    foaling_date date NOT NULL,
    sex text NOT NULL,
    colour text NOT NULL,
    breeder text,
    sire_name text NOT NULL,
    dam_name text NOT NULL,
    life_number text,
    loveracing_id text,
    registered boolean DEFAULT false NOT NULL,
    about_horse text,
    racing_outlook_and_pedigree text,
    race_expectation text,
    image_count integer DEFAULT 0 NOT NULL,
    race_record jsonb DEFAULT '{}'::jsonb NOT NULL,
    barn_name text,
    pedigree jsonb,
    image_order smallint[] DEFAULT '{}'::smallint[] NOT NULL,
    CONSTRAINT horses_image_count_check CHECK ((image_count >= 0)),
    CONSTRAINT horses_image_order_shape CHECK (((cardinality(image_order) <= 100) AND (array_position(image_order, NULL::smallint) IS NULL) AND (0 < ALL (image_order))))
);


ALTER TABLE public.horses OWNER TO postgres;

--
-- Name: COLUMN horses.barn_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.horses.barn_name IS 'Unofficial stable nickname (law §4). Display only; null when there is none. Never a slug or key.';


--
-- Name: COLUMN horses.pedigree; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.horses.pedigree IS 'Versioned Loveracing four-generation snapshot: 1 horse, 2 parents, 4 grandparents, 8 great-grandparents, with source HorseIDs and URLs.';


--
-- Name: COLUMN horses.image_order; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.horses.image_order IS 'Image numbers in display order; position 1 is the cover. The bucket key remains image_number under the horse slug.';


--
-- Name: parties; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parties (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    display_name text NOT NULL,
    company text,
    contact text,
    location text,
    website text,
    bio text,
    achievements text,
    other text,
    x_url text,
    facebook_url text,
    instagram_url text,
    links jsonb DEFAULT '[]'::jsonb NOT NULL
);


ALTER TABLE public.parties OWNER TO postgres;

--
-- Name: TABLE parties; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.parties IS 'One profile per real-world person or company (ruling 10).';


--
-- Name: COLUMN parties.bio; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.parties.bio IS 'Trainer bio / owner profile — one shared prose field.';


--
-- Name: party_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.party_roles (
    party_id uuid NOT NULL,
    role text NOT NULL,
    CONSTRAINT party_roles_role_check CHECK ((role = ANY (ARRAY['trainer'::text, 'owner'::text])))
);


ALTER TABLE public.party_roles OWNER TO postgres;

--
-- Name: TABLE party_roles; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.party_roles IS 'Relationships, not permissions (ruling 22).';


--
-- Name: messages; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea
)
PARTITION BY RANGE (inserted_at);


ALTER TABLE realtime.messages OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_21; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_21 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_21 OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_22; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_22 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_22 OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_23; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_23 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_23 OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_24; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_24 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_24 OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_25; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_25 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_25 OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_26; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_26 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_26 OWNER TO supabase_realtime_admin;

--
-- Name: messages_2026_11_27; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages_2026_11_27 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL)))
);


ALTER TABLE realtime.messages_2026_11_27 OWNER TO supabase_realtime_admin;

--
-- Name: schema_migrations; Type: TABLE; Schema: realtime; Owner: supabase_admin
--

CREATE TABLE realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp(0) without time zone DEFAULT now()
);


ALTER TABLE realtime.schema_migrations OWNER TO supabase_admin;

--
-- Name: subscription; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.subscription (
    id bigint NOT NULL,
    subscription_id uuid NOT NULL,
    entity regclass NOT NULL,
    filters realtime.user_defined_filter[] DEFAULT '{}'::realtime.user_defined_filter[] NOT NULL,
    claims jsonb NOT NULL,
    claims_role regrole GENERATED ALWAYS AS (realtime.to_regrole((claims ->> 'role'::text))) STORED NOT NULL,
    created_at timestamp without time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    action_filter text DEFAULT '*'::text,
    selected_columns text[],
    CONSTRAINT subscription_action_filter_check CHECK ((action_filter = ANY (ARRAY['*'::text, 'INSERT'::text, 'UPDATE'::text, 'DELETE'::text])))
);


ALTER TABLE realtime.subscription OWNER TO supabase_realtime_admin;

--
-- Name: subscription_id_seq; Type: SEQUENCE; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE realtime.subscription ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME realtime.subscription_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: bucket_lifecycle_states; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.bucket_lifecycle_states (
    bucket_id text NOT NULL,
    generation uuid,
    next_run_at timestamp with time zone,
    claim_id uuid,
    claim_until timestamp with time zone,
    continuation jsonb,
    last_started_at timestamp with time zone,
    last_completed_at timestamp with time zone,
    last_success_at timestamp with time zone,
    last_result jsonb,
    failure_count integer DEFAULT 0 NOT NULL,
    last_error jsonb,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bucket_lifecycle_continuation_object_check CHECK (((continuation IS NULL) OR (jsonb_typeof(continuation) = 'object'::text))),
    CONSTRAINT bucket_lifecycle_failure_count_check CHECK ((failure_count >= 0)),
    CONSTRAINT bucket_lifecycle_last_result_object_check CHECK (((last_result IS NULL) OR (jsonb_typeof(last_result) = 'object'::text))),
    CONSTRAINT bucket_lifecycle_recovery_due_check CHECK (((next_run_at IS NOT NULL) OR (NOT jsonb_path_exists(COALESCE(continuation, '{}'::jsonb), '$."batch"."inFlight"'::jsonpath))))
);


ALTER TABLE storage.bucket_lifecycle_states OWNER TO supabase_storage_admin;

--
-- Name: buckets; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.buckets (
    id text NOT NULL,
    name text NOT NULL,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    public boolean DEFAULT false,
    avif_autodetection boolean DEFAULT false,
    file_size_limit bigint,
    allowed_mime_types text[],
    owner_id text,
    type storage.buckettype DEFAULT 'STANDARD'::storage.buckettype NOT NULL,
    versioning_status text DEFAULT 'DISABLED'::text NOT NULL,
    lifecycle_configuration jsonb,
    lifecycle_configuration_generation uuid,
    CONSTRAINT buckets_lifecycle_configuration_pair_check CHECK (((lifecycle_configuration IS NULL) = (lifecycle_configuration_generation IS NULL))),
    CONSTRAINT buckets_lifecycle_configuration_shape_check CHECK (((lifecycle_configuration IS NULL) OR ((jsonb_typeof(lifecycle_configuration) = 'object'::text) AND (lifecycle_configuration ? 'rules'::text) AND
CASE
    WHEN (jsonb_typeof((lifecycle_configuration -> 'rules'::text)) = 'array'::text) THEN ((jsonb_array_length((lifecycle_configuration -> 'rules'::text)) >= 1) AND (jsonb_array_length((lifecycle_configuration -> 'rules'::text)) <= 1000))
    ELSE false
END))),
    CONSTRAINT buckets_lifecycle_configuration_standard_only_check CHECK (((type = 'STANDARD'::storage.buckettype) OR ((lifecycle_configuration IS NULL) AND (lifecycle_configuration_generation IS NULL)))),
    CONSTRAINT buckets_versioning_standard_only_check CHECK (((type = 'STANDARD'::storage.buckettype) OR (versioning_status = 'DISABLED'::text))),
    CONSTRAINT buckets_versioning_status_check CHECK ((versioning_status = ANY (ARRAY['DISABLED'::text, 'ENABLED'::text, 'SUSPENDED'::text])))
);


ALTER TABLE storage.buckets OWNER TO supabase_storage_admin;

--
-- Name: COLUMN buckets.owner; Type: COMMENT; Schema: storage; Owner: supabase_storage_admin
--

COMMENT ON COLUMN storage.buckets.owner IS 'Field is deprecated, use owner_id instead';


--
-- Name: buckets_analytics; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.buckets_analytics (
    name text NOT NULL,
    type storage.buckettype DEFAULT 'ANALYTICS'::storage.buckettype NOT NULL,
    format text DEFAULT 'ICEBERG'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE storage.buckets_analytics OWNER TO supabase_storage_admin;

--
-- Name: buckets_vectors; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.buckets_vectors (
    id text NOT NULL,
    type storage.buckettype DEFAULT 'VECTOR'::storage.buckettype NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.buckets_vectors OWNER TO supabase_storage_admin;

--
-- Name: iceberg_namespaces; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.iceberg_namespaces (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bucket_name text NOT NULL,
    name text NOT NULL COLLATE pg_catalog."C",
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
    catalog_id uuid NOT NULL
);


ALTER TABLE storage.iceberg_namespaces OWNER TO supabase_storage_admin;

--
-- Name: iceberg_tables; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.iceberg_tables (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    namespace_id uuid NOT NULL,
    bucket_name text NOT NULL,
    name text NOT NULL COLLATE pg_catalog."C",
    location text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    remote_table_id text,
    shard_key text,
    shard_id text,
    catalog_id uuid NOT NULL
);


ALTER TABLE storage.iceberg_tables OWNER TO supabase_storage_admin;

--
-- Name: lifecycle_abandoned_artifacts; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.lifecycle_abandoned_artifacts (
    bucket_id text NOT NULL,
    key text NOT NULL,
    name text NOT NULL,
    version text,
    attempted_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.lifecycle_abandoned_artifacts OWNER TO supabase_storage_admin;

--
-- Name: migrations; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.migrations (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    hash character varying(40) NOT NULL,
    executed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE storage.migrations OWNER TO supabase_storage_admin;

--
-- Name: objects; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.objects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bucket_id text,
    name text,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_accessed_at timestamp with time zone DEFAULT now(),
    metadata jsonb,
    path_tokens text[] GENERATED ALWAYS AS (string_to_array(name, '/'::text)) STORED,
    version text,
    owner_id text,
    user_metadata jsonb,
    archived_at timestamp with time zone,
    is_delete_marker boolean DEFAULT false NOT NULL,
    is_versioned boolean DEFAULT false NOT NULL
);


ALTER TABLE storage.objects OWNER TO supabase_storage_admin;

--
-- Name: COLUMN objects.owner; Type: COMMENT; Schema: storage; Owner: supabase_storage_admin
--

COMMENT ON COLUMN storage.objects.owner IS 'Field is deprecated, use owner_id instead';


--
-- Name: s3_multipart_uploads; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.s3_multipart_uploads (
    id text NOT NULL,
    in_progress_size bigint DEFAULT 0 NOT NULL,
    upload_signature text NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    version text NOT NULL,
    owner_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_metadata jsonb,
    metadata jsonb
);


ALTER TABLE storage.s3_multipart_uploads OWNER TO supabase_storage_admin;

--
-- Name: s3_multipart_uploads_parts; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.s3_multipart_uploads_parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    upload_id text NOT NULL,
    size bigint DEFAULT 0 NOT NULL,
    part_number integer NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    etag text NOT NULL,
    owner_id text,
    version text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.s3_multipart_uploads_parts OWNER TO supabase_storage_admin;

--
-- Name: vector_indexes; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.vector_indexes (
    id text DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL COLLATE pg_catalog."C",
    bucket_id text NOT NULL,
    data_type text NOT NULL,
    dimension integer NOT NULL,
    distance_metric text NOT NULL,
    metadata_configuration jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.vector_indexes OWNER TO supabase_storage_admin;

--
-- Name: hooks; Type: TABLE; Schema: supabase_functions; Owner: supabase_functions_admin
--

CREATE TABLE supabase_functions.hooks (
    id bigint NOT NULL,
    hook_table_id integer NOT NULL,
    hook_name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    request_id bigint
);


ALTER TABLE supabase_functions.hooks OWNER TO supabase_functions_admin;

--
-- Name: TABLE hooks; Type: COMMENT; Schema: supabase_functions; Owner: supabase_functions_admin
--

COMMENT ON TABLE supabase_functions.hooks IS 'Supabase Functions Hooks: Audit trail for triggered hooks.';


--
-- Name: hooks_id_seq; Type: SEQUENCE; Schema: supabase_functions; Owner: supabase_functions_admin
--

CREATE SEQUENCE supabase_functions.hooks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE supabase_functions.hooks_id_seq OWNER TO supabase_functions_admin;

--
-- Name: hooks_id_seq; Type: SEQUENCE OWNED BY; Schema: supabase_functions; Owner: supabase_functions_admin
--

ALTER SEQUENCE supabase_functions.hooks_id_seq OWNED BY supabase_functions.hooks.id;


--
-- Name: migrations; Type: TABLE; Schema: supabase_functions; Owner: supabase_functions_admin
--

CREATE TABLE supabase_functions.migrations (
    version text NOT NULL,
    inserted_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE supabase_functions.migrations OWNER TO supabase_functions_admin;

--
-- Name: schema_migrations; Type: TABLE; Schema: supabase_migrations; Owner: postgres
--

CREATE TABLE supabase_migrations.schema_migrations (
    version text NOT NULL,
    statements text[],
    name text
);


ALTER TABLE supabase_migrations.schema_migrations OWNER TO postgres;

--
-- Name: messages_2026_11_21; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_21 FOR VALUES FROM ('2026-11-21 00:00:00') TO ('2026-11-22 00:00:00');


--
-- Name: messages_2026_11_22; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_22 FOR VALUES FROM ('2026-11-22 00:00:00') TO ('2026-11-23 00:00:00');


--
-- Name: messages_2026_11_23; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_23 FOR VALUES FROM ('2026-11-23 00:00:00') TO ('2026-11-24 00:00:00');


--
-- Name: messages_2026_11_24; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_24 FOR VALUES FROM ('2026-11-24 00:00:00') TO ('2026-11-25 00:00:00');


--
-- Name: messages_2026_11_25; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_25 FOR VALUES FROM ('2026-11-25 00:00:00') TO ('2026-11-26 00:00:00');


--
-- Name: messages_2026_11_26; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_26 FOR VALUES FROM ('2026-11-26 00:00:00') TO ('2026-11-27 00:00:00');


--
-- Name: messages_2026_11_27; Type: TABLE ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2026_11_27 FOR VALUES FROM ('2026-11-27 00:00:00') TO ('2026-11-28 00:00:00');


--
-- Name: refresh_tokens id; Type: DEFAULT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens ALTER COLUMN id SET DEFAULT nextval('auth.refresh_tokens_id_seq'::regclass);


--
-- Name: hooks id; Type: DEFAULT; Schema: supabase_functions; Owner: supabase_functions_admin
--

ALTER TABLE ONLY supabase_functions.hooks ALTER COLUMN id SET DEFAULT nextval('supabase_functions.hooks_id_seq'::regclass);


--
-- Data for Name: extensions; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

COPY _realtime.extensions (id, type, settings, tenant_external_id, inserted_at, updated_at) FROM stdin;
d36342f1-a588-4c37-8150-cebfcde1c9d3	postgres_cdc_rls	{"region": "us-east-1", "db_host": "kPQhGFO9egMasdeAXusjBhmyv4b6uzWtfUcEZKx2V7I=", "db_name": "sWBpZNdjggEPTQVlI52Zfw==", "db_port": "+enMDFi1J/3IrrquHHwUmA==", "db_user": "uxbEq/zz8DXVD53TOI1zmw==", "slot_name": "supabase_realtime_replication_slot", "db_password": "sWBpZNdjggEPTQVlI52Zfw==", "publication": "supabase_realtime", "ssl_enforced": false, "poll_interval_ms": 100, "poll_max_changes": 100, "poll_max_record_bytes": 1048576}	realtime-dev	2026-11-24 00:30:38	2026-11-24 00:30:38
\.


--
-- Data for Name: feature_flags; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

COPY _realtime.feature_flags (id, name, enabled, inserted_at, updated_at, rollout_percentage, bucket_key) FROM stdin;
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

COPY _realtime.schema_migrations (version, inserted_at) FROM stdin;
20210706140551	2026-11-10 22:48:27
20220329161857	2026-11-10 22:48:27
20220410212326	2026-11-10 22:48:27
20220506102948	2026-11-10 22:48:27
20220527210857	2026-11-10 22:48:27
20220815211129	2026-11-10 22:48:27
20220815215024	2026-11-10 22:48:27
20220818141501	2026-11-10 22:48:27
20221018173709	2026-11-10 22:48:27
20221102172703	2026-11-10 22:48:27
20221223010058	2026-11-10 22:48:27
20230110180046	2026-11-10 22:48:27
20230810220907	2026-11-10 22:48:27
20230810220924	2026-11-10 22:48:27
20231024094642	2026-11-10 22:48:27
20240306114423	2026-11-10 22:48:28
20240418082835	2026-11-10 22:48:28
20240625211759	2026-11-10 22:48:28
20240704172020	2026-11-10 22:48:28
20240902173232	2026-11-10 22:48:28
20241106103258	2026-11-10 22:48:28
20250424203323	2026-11-10 22:48:28
20250613072131	2026-11-10 22:48:28
20250711044927	2026-11-10 22:48:28
20250811121559	2026-11-10 22:48:28
20250926223044	2026-11-10 22:48:28
20251204170944	2026-11-10 22:48:28
20251218000543	2026-11-10 22:48:28
20260209232800	2026-11-10 22:48:28
20260304000000	2026-11-10 22:48:28
20260422000000	2026-11-10 22:48:28
20260709151810	2026-11-10 22:48:28
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

COPY _realtime.tenants (id, name, external_id, jwt_secret, max_concurrent_users, inserted_at, updated_at, max_events_per_second, postgres_cdc_default, max_bytes_per_second, max_channels_per_client, max_joins_per_second, suspend, jwt_jwks, notify_private_alpha, private_only, migrations_ran, broadcast_adapter, max_presence_events_per_second, max_payload_size_in_kb, max_client_presence_events_per_window, client_presence_window_ms, presence_enabled, feature_flags) FROM stdin;
dae09024-5021-4fc4-b4dd-0f32d2ef0e88	realtime-dev	realtime-dev	iNjicxc4+llvc9wovDvqymwfnj9teWMlyOIbJ8Fh6j2WNU8CIJ2ZgjR6MUIKqSmeDmvpsKLsZ9jgXJmQPpwL8w==	200	2026-11-24 00:30:38	2026-11-24 00:30:38	100	postgres_cdc_rls	100000	100	100	f	{"keys": [{"x": "M5Sjqn5zwC9Kl1zVfUUGvv9boQjCGd45G8sdopBExB4", "y": "P6IXMvA2WYXSHSOMTBH2jsw_9rrzGy89FjPf6oOsIxQ", "alg": "ES256", "crv": "P-256", "ext": true, "kid": "b81269f1-21d8-4f2e-b719-c2240a840d90", "kty": "EC", "use": "sig", "key_ops": ["verify"]}, {"k": "c3VwZXItc2VjcmV0LWp3dC10b2tlbi13aXRoLWF0LWxlYXN0LTMyLWNoYXJhY3RlcnMtbG9uZw", "kty": "oct"}]}	f	f	81	gen_rpc	1000	3000	\N	\N	f	{}
\.


--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.audit_log_entries (instance_id, id, payload, created_at, ip_address) FROM stdin;
\.


--
-- Data for Name: custom_oauth_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.custom_oauth_providers (id, provider_type, identifier, name, client_id, client_secret, acceptable_client_ids, scopes, pkce_enabled, attribute_mapping, authorization_params, enabled, email_optional, issuer, discovery_url, skip_nonce_check, cached_discovery, discovery_cached_at, authorization_url, token_url, userinfo_url, jwks_uri, created_at, updated_at, custom_claims_allowlist) FROM stdin;
\.


--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.flow_state (id, user_id, auth_code, code_challenge_method, code_challenge, provider_type, provider_access_token, provider_refresh_token, created_at, updated_at, authentication_method, auth_code_issued_at, invite_token, referrer, oauth_client_state_id, linking_target_id, email_optional) FROM stdin;
\.


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, id) FROM stdin;
\.


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.instances (id, uuid, raw_base_config, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_amr_claims (session_id, created_at, updated_at, authentication_method, id) FROM stdin;
\.


--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_challenges (id, factor_id, created_at, verified_at, ip_address, otp_code, web_authn_session_data) FROM stdin;
\.


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret, phone, last_challenged_at, web_authn_credential, web_authn_aaguid, last_webauthn_challenge_data) FROM stdin;
\.


--
-- Data for Name: mfa_recovery_code_sets; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_recovery_code_sets (id, user_id, mfa_factor_id, failed_verification_count, verification_locked_until, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: mfa_recovery_codes; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_recovery_codes (id, mfa_recovery_code_set_id, code_hash, consumed_at, created_at) FROM stdin;
\.


--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_authorizations (id, authorization_id, client_id, user_id, redirect_uri, scope, state, resource, code_challenge, code_challenge_method, response_type, status, authorization_code, created_at, expires_at, approved_at, nonce) FROM stdin;
\.


--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_client_states (id, provider_type, code_verifier, created_at) FROM stdin;
\.


--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_clients (id, client_secret_hash, registration_type, redirect_uris, grant_types, client_name, client_uri, logo_uri, created_at, updated_at, deleted_at, client_type, token_endpoint_auth_method) FROM stdin;
\.


--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_consents (id, user_id, client_id, scopes, granted_at, revoked_at) FROM stdin;
\.


--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.one_time_tokens (id, user_id, token_type, token_hash, relates_to, created_at, updated_at, expires_at) FROM stdin;
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.refresh_tokens (instance_id, id, token, user_id, revoked, created_at, updated_at, parent, session_id) FROM stdin;
\.


--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.saml_providers (id, sso_provider_id, entity_id, metadata_xml, metadata_url, attribute_mapping, created_at, updated_at, name_id_format) FROM stdin;
\.


--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.saml_relay_states (id, sso_provider_id, request_id, for_email, redirect_to, created_at, updated_at, flow_state_id) FROM stdin;
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.schema_migrations (version) FROM stdin;
20171026211738
20171026211808
20171026211834
20180103212743
20180108183307
20180119214651
20180125194653
00
20210710035447
20210722035447
20210730183235
20210909172000
20210927181326
20211122151130
20211124214934
20211202183645
20220114185221
20220114185340
20220224000811
20220323170000
20220429102000
20220531120530
20220614074223
20220811173540
20221003041349
20221003041400
20221011041400
20221020193600
20221021073300
20221021082433
20221027105023
20221114143122
20221114143410
20221125140132
20221208132122
20221215195500
20221215195800
20221215195900
20230116124310
20230116124412
20230131181311
20230322519590
20230402418590
20230411005111
20230508135423
20230523124323
20230818113222
20230914180801
20231027141322
20231114161723
20231117164230
20240115144230
20240214120130
20240306115329
20240314092811
20240427152123
20240612123726
20240729123726
20240802193726
20240806073726
20241009103726
20250717082212
20250731150234
20250804100000
20250901200500
20250903112500
20250904133000
20250925093508
20251007112900
20251104100000
20251111201300
20251201000000
20260115000000
20260121000000
20260219120000
20260302000000
20260625000000
20260821000000
20260821010000
20260824000000
20260824000001
20260831180000
\.


--
-- Data for Name: scim_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.scim_tokens (id, sso_provider_id, token_hash, prefix, created_at, expires_at, revoked_at, last_used_at) FROM stdin;
\.


--
-- Data for Name: scim_users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.scim_users (id, sso_provider_id, user_id, resource, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.sessions (id, user_id, created_at, updated_at, factor_id, aal, not_after, refreshed_at, user_agent, ip, tag, oauth_client_id, refresh_token_hmac_key, refresh_token_counter, scopes) FROM stdin;
\.


--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.sso_domains (id, sso_provider_id, domain, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.sso_providers (id, resource_id, created_at, updated_at, disabled) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, invited_at, confirmation_token, confirmation_sent_at, recovery_token, recovery_sent_at, email_change_token_new, email_change, email_change_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, created_at, updated_at, phone, phone_confirmed_at, phone_change, phone_change_token, phone_change_sent_at, email_change_token_current, email_change_confirm_status, banned_until, reauthentication_token, reauthentication_sent_at, is_sso_user, deleted_at, is_anonymous) FROM stdin;
\.


--
-- Data for Name: webauthn_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.webauthn_challenges (id, user_id, challenge_type, session_data, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: webauthn_credentials; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.webauthn_credentials (id, user_id, credential_id, public_key, attestation_type, aaguid, sign_count, transports, backup_eligible, backed_up, friendly_name, created_at, updated_at, last_used_at) FROM stdin;
\.


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.accounts (id, full_name, email, kyc_status, created_at) FROM stdin;
\.


--
-- Data for Name: checkout_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.checkout_sessions (id, stripe_session_id, dsl_id, account_id, printed_name, email, horse_legal_name, stake, amount_nzd, executed_date, pds_markdown, sa_markdown, pds_hash, sa_hash, status, expires_at, created_at, closed_at, stake_returned_at, resolved_at, resolved_by, resolution, pds_accepted_at, sa_accepted_at, declarations_accepted, typed_signature, acceptance_recorded_at) FROM stdin;
\.


--
-- Data for Name: dsls; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dsls (id, horse_id, end_date, term_start, payment_model, close_style, status, published, wholesale_monthly_per_percent, investor_split, listed_stake, min_stake, step, stake_remaining, distribution_schedule, owner_id, trainer_id, narrative_signoff, narrative_approved_at, narrative_approved_hash, narrative_about_horse, narrative_racing_outlook, narrative_race_expectation, narrative_override_meta, closed_at, closed_reason, closed_by) FROM stdin;
ff316bf4-dce2-4160-b502-c89b58adf632	ed4560e3-3039-4c04-97aa-e52801d9e3db	2027-06-30	\N	subscription_float	fourteen_day	available	t	60.00	75.00	5.00	0.50	0.50	5.00	quarterly	f9cc623d-d10c-41b3-a72f-a11e1ca65d6b	f9cc623d-d10c-41b3-a72f-a11e1ca65d6b	{"trainer.bio": true, "horse.about_horse": true, "horse.race_expectation": true, "horse.racing_outlook_and_pedigree": true}	2026-11-23 02:27:44.807+00	1d593972096d4c3c7681ac88d3a013438c14ecdc3d840888009c4b06c7c22790	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: horses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.horses (id, microchip, slug, legal_name, foaling_date, sex, colour, breeder, sire_name, dam_name, life_number, loveracing_id, registered, about_horse, racing_outlook_and_pedigree, race_expectation, image_count, race_record, barn_name, pedigree, image_order) FROM stdin;
ed4560e3-3039-4c04-97aa-e52801d9e3db	985125000128426	mulan-the-brave	Mulan The Brave (NZ)	2023-08-17	Filly	Bay	C W Kwok	TURN ME LOOSE (NZ) 2011	YEARN (NZ) 2013	NZ00460867	460867	t	Mulan The Brave is a bay filly foaled on 17 August 2023, by the triple Group 1 winner Turn Me Loose out of the Savabeel mare Yearn. Bred by C W Kwok, she was withdrawn from Lot 413 of the Windsor Park Stud draft at the 2025 NZB National Yearling Sales.\n\nHer sire brings New Zealand and Australian sprint-to-mile speed, while her dam won at Group 2 level over 1400m and placed at Group 1 level. Her pedigree carries a 3x3 duplication of Danehill through Indomitable and Princess Uno.\n\nMulan is in training with Kevin and Stephen Gray at Copper Belt Lodge near Palmerston North. The career of Stephen Gray includes more than 825 winners and six Singapore Group 1 races.	The sire line begins with Turn Me Loose, who recorded seven wins, four seconds and one third from 20 starts, including Group 1 victories in the New Zealand 2000 Guineas, Emirates Stakes and Futurity Stakes. He was named Champion Sprinter/Miler and Champion Middle Distance Horse, and his progeny include Group 1 Sistema Stakes winner Lickety Split.\n\nYearn recorded seven wins, nine seconds and seven thirds from 45 starts, earning NZ$339,895. She won the Group 2 Auckland Thoroughbred Breeders Stakes over 1400m, finished second in the Group 2 Rich Hill Mile and third in the Group 1 Thorndon Mile. Princess Uno, the Danehill dam of Yearn, won over 1100m at two. The 3x3 Danehill duplication appears through Indomitable and Princess Uno, and the 1200m to 1400m record of Yearn supports a sprint-to-mile profile from 1200m to 1600m.	Mulan The Brave is an active three-year-old. She had one start on 8 November 2026, finishing ninth over 1300m in the Central ITM Carterton Maiden at Tauherenikau. No next target is fixed. Her next trial or race will be decided by the yard after assessing fitness, education and nominations, with Members receiving stable updates as her programme develops.	3	{"summary": {"wins": 0, "source": "loveracing_nz", "starts": 1, "thirds": 0, "seconds": 0, "stakesNzd": 370, "retrievedAt": "2026-11-22T00:24:33.076Z", "sourceHorseId": "460867"}, "resultLines": [{"date": "2026-11-08", "race": "Central ITM Carterton Maiden 1300", "venue": "Tauherenikau", "result": 9, "distance": 1300}]}	\N	{"nodes": [{"name": "Mulan The Brave (NZ)", "path": "horse", "horseId": "460867", "sourceUrl": "https://loveracing.nz/stud-book/460867/Mulan-The-Brave-NZ-2023.aspx", "generation": 0}, {"name": "TURN ME LOOSE (NZ) 2011", "path": "sire", "horseId": "290223", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=290223&DisplayContext=Modal", "generation": 1}, {"name": "YEARN (NZ) 2013", "path": "dam", "horseId": "317105", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=317105&DisplayContext=Modal", "generation": 1}, {"name": "IFFRAAJ (GB) 2001", "path": "sire.sire", "horseId": "255989", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=255989&DisplayContext=Modal", "generation": 2}, {"name": "INDOMITABLE (NZ) 2003", "path": "sire.dam", "horseId": "234436", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=234436&DisplayContext=Modal", "generation": 2}, {"name": "SAVABEEL (AUS) 2001", "path": "dam.sire", "horseId": "238456", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=238456&DisplayContext=Modal", "generation": 2}, {"name": "PRINCESS UNO (AUS) 2003", "path": "dam.dam", "horseId": "250539", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=250539&DisplayContext=Modal", "generation": 2}, {"name": "ZAFONIC (USA) 1990", "path": "sire.sire.sire", "horseId": "213094", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=213094&DisplayContext=Modal", "generation": 3}, {"name": "PASTORALE (GB) 1988", "path": "sire.sire.dam", "horseId": "255990", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=255990&DisplayContext=Modal", "generation": 3}, {"name": "DANEHILL (USA) 1986", "path": "sire.dam.sire", "horseId": "151645", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=151645&DisplayContext=Modal", "generation": 3}, {"name": "KWAN (IRE) 2000", "path": "sire.dam.dam", "horseId": "230341", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=230341&DisplayContext=Modal", "generation": 3}, {"name": "ZABEEL (NZ) 1986", "path": "dam.sire.sire", "horseId": "87997", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=87997&DisplayContext=Modal", "generation": 3}, {"name": "SAVANNAH SUCCESS (AUS) 1995", "path": "dam.sire.dam", "horseId": "186542", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=186542&DisplayContext=Modal", "generation": 3}, {"name": "DANEHILL (USA) 1986", "path": "dam.dam.sire", "horseId": "151645", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=151645&DisplayContext=Modal", "generation": 3}, {"name": "NUMERO PRIVEE (USA) 1990", "path": "dam.dam.dam", "horseId": "250540", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=250540&DisplayContext=Modal", "generation": 3}], "source": "loveracing_nz", "version": 1, "sourceUrl": "https://loveracing.nz/stud-book/460867/Mulan-The-Brave-NZ-2023.aspx", "retrievedAt": "2026-11-13T09:22:16.584Z", "rootHorseId": "460867"}	{1,2,3}
fa4c599a-eb47-48a1-8c56-b7f8d460f038	985125000139219	i-stole-a-manolo	I Stole A Manolo (NZ)	2023-08-30	Filly	Bay	Goldeye Trust	SATONO ALADDIN (JPN) 2011	CANUHANDLEAJANDAL (NZ) 2017	NZ00451442	451442	t	I Stole A Manolo is a New Zealand-bred bay filly foaled on 30 August 2023, by Satono Aladdin out of Canuhandleajandal. Bred by Goldeye Trust, she is trained by Lance O’Sullivan and Andrew Scott at Wexford Stables in Matamata.\r\n\r\nShe remains unraced and is continuing her education with the Wexford team. Her pedigree brings together the Japanese miler Satono Aladdin, a son of Deep Impact, and the Jimmy Choux mare Canuhandleajandal.\r\n\r\nWexford Stables carries a strong record in New Zealand racing, with the O’Sullivan–Scott partnership having prepared Group 1 winners including Waitak, Molly Bloom and Rocket Spade. I Stole A Manolo represents the next stage of her development within that established programme.	Satono Aladdin was a Group 1-winning miler in Japan, taking the Yasuda Kinen over a mile and adding Group 2 victories in the Keio Hai Spring Cup and Swan Stakes over seven furlongs. By Deep Impact and out of Magic Storm, he brings the Sunday Silence and Storm Cat lines into the pedigree and stands at Rich Hill Stud in New Zealand.\r\n\r\nCanuhandleajandal is by Jimmy Choux, while the next dam, Ouzo, is by Mastercraftsman. The family continues through Za Star, by Zabeel, and Soleil Etoile. That mix gives I Stole A Manolo a pedigree shaped by Japanese miler class on the sire’s side and established New Zealand staying influences through the female family. Her programme will be guided by how she develops at Wexford, with the yard determining the most suitable race distances as her aptitude becomes clearer.	I Stole A Manolo remains unraced, with no official starts recorded. Her trial and race programme will be set by the Wexford team according to her fitness, education and nominations. No debut date or target is fixed. Members will receive updates as her preparation develops and the yard confirms her next step.	4	{"summary": {"wins": 0, "source": "loveracing_nz", "starts": 0, "thirds": 0, "seconds": 0, "stakesNzd": 0, "retrievedAt": "2026-11-23T02:58:56.655Z", "sourceHorseId": "451442"}, "resultLines": []}	\N	{"nodes": [{"name": "I Stole A Manolo (NZ)", "path": "horse", "horseId": "451442", "sourceUrl": "https://loveracing.nz/Breeding/451442/I-Stole-A-Manolo-NZ-2023.aspx", "generation": 0}, {"name": "SATONO ALADDIN (JPN) 2011", "path": "sire", "horseId": "381166", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381166&DisplayContext=Modal", "generation": 1}, {"name": "CANUHANDLEAJANDAL (NZ) 2017", "path": "dam", "horseId": "371087", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=371087&DisplayContext=Modal", "generation": 1}, {"name": "DEEP IMPACT (JPN) 2002", "path": "sire.sire", "horseId": "379204", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=379204&DisplayContext=Modal", "generation": 2}, {"name": "MAGIC STORM (USA) 1999", "path": "sire.dam", "horseId": "381167", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381167&DisplayContext=Modal", "generation": 2}, {"name": "JIMMY CHOUX (NZ) 2007", "path": "dam.sire", "horseId": "258606", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=258606&DisplayContext=Modal", "generation": 2}, {"name": "OUZO (NZ) 2012", "path": "dam.dam", "horseId": "308478", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=308478&DisplayContext=Modal", "generation": 2}, {"name": "SUNDAY SILENCE (USA) 1986", "path": "sire.sire.sire", "horseId": "205619", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=205619&DisplayContext=Modal", "generation": 3}, {"name": "WIND IN HER HAIR (IRE) 1991", "path": "sire.sire.dam", "horseId": "380200", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=380200&DisplayContext=Modal", "generation": 3}, {"name": "STORM CAT (USA) 1983", "path": "sire.dam.sire", "horseId": "169749", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=169749&DisplayContext=Modal", "generation": 3}, {"name": "FOPPY DANCER (USA) 1990", "path": "sire.dam.dam", "horseId": "381168", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381168&DisplayContext=Modal", "generation": 3}, {"name": "THORN PARK (AUS) 1999", "path": "dam.sire.sire", "horseId": "238003", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=238003&DisplayContext=Modal", "generation": 3}, {"name": "CIERZO (NZ) 1999", "path": "dam.sire.dam", "horseId": "210159", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=210159&DisplayContext=Modal", "generation": 3}, {"name": "MASTERCRAFTSMAN (IRE) 2006", "path": "dam.dam.sire", "horseId": "278104", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=278104&DisplayContext=Modal", "generation": 3}, {"name": "ZA STAR (NZ) 2006", "path": "dam.dam.dam", "horseId": "253651", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=253651&DisplayContext=Modal", "generation": 3}], "source": "loveracing_nz", "version": 1, "sourceUrl": "https://loveracing.nz/Breeding/451442/I-Stole-A-Manolo-NZ-2023.aspx", "retrievedAt": "2026-11-23T02:58:53.499Z", "rootHorseId": "451442"}	{1,2,3,4}
afa51a15-5fc3-4b75-aab5-ec2aed5468a9	985125000137408	lady-ketchikan	Lady Ketchikan (NZ)	2023-10-20	Filly	Bay or Brown	Mrs H G & W G Bax	ALMANZOR (FR) 2013	NIGHT DANZA (AUS) 2006	NZ00454763	454763	t	Lady Ketchikan (NZ) is a bay or brown filly by the Cartier European champion three-year-old Almanzor out of the Danzero mare Night Danza. Foaled on 20 October 2023, she was bred by Mrs H G & W G Bax of Blandford Lodge and remains early in her three-year-old career.\n\nHer sire supplies European Classic form through Almanzor's victories in the Prix du Jockey Club, Irish Champion Stakes and Champion Stakes. Her dam line supplies Australian speed through Night Danza's sire Danzero, the 1994 Golden Slipper winner, while Night Danza's earlier foals include the dual Group 1 winner Danzdanzdance and Listed winner Le Gai Soleil.\n\nLady Ketchikan is in training with Barbara Kennedy at Byerley Park. She is the final live foal of Night Danza before the mare's death in October 2025, connecting her to a family that has already produced black type at Group and Listed level.	The sire line is anchored by Almanzor, a European champion three-year-old who won 8 of 11 starts, recorded three Group 1 victories and earned more than $3.66 million. At Cambridge Stud he has produced Group 1 winners in both hemispheres, including Manzoice in the Victoria Derby, Circle of Fire in the Sydney Cup and Gezora in the Prix de Diane and Breeders' Cup Filly & Mare Turf. His sire Wootton Bassett was a champion French two-year-old, won the Prix Jean-Luc Lagardere and became a leading international sire.\n\nNight Danza is by Danzero, the 1994 Golden Slipper winner and the first Australian Group 1 winner for Danehill. Her produce includes Danzdanzdance, winner of the Captain Cook Stakes and Zabeel Classic, and Le Gai Soleil, winner of the Listed Glasshouse Handicap. Her intended programme begins over sprint-to-mile trips before extending toward 1600m to 2000m as she develops.	Lady Ketchikan is in training with Barbara Kennedy at Byerley Park and has not yet raced. Her trial and race programme will be set by the yard according to fitness, education and nominations, with no start date fixed until those markers are met. Members receive stable updates as her preparation and confirmed targets develop.	6	{"summary": {"wins": 0, "source": "loveracing_nz", "starts": 0, "thirds": 0, "seconds": 0, "stakesNzd": 0, "retrievedAt": "2026-11-20T04:37:32.400Z", "sourceHorseId": "454763"}, "resultLines": []}	Nellie	{"nodes": [{"name": "Lady Ketchikan (NZ)", "path": "horse", "horseId": "454763", "sourceUrl": "https://loveracing.nz/Breeding/454763/Lady-Ketchikan-NZ-2023.aspx", "generation": 0}, {"name": "ALMANZOR (FR) 2013", "path": "sire", "horseId": "381902", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381902&DisplayContext=Modal", "generation": 1}, {"name": "NIGHT DANZA (AUS) 2006", "path": "dam", "horseId": "250867", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=250867&DisplayContext=Modal", "generation": 1}, {"name": "WOOTTON BASSETT (GB) 2008", "path": "sire.sire", "horseId": "381903", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381903&DisplayContext=Modal", "generation": 2}, {"name": "DARKOVA (USA) 2008", "path": "sire.dam", "horseId": "381907", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381907&DisplayContext=Modal", "generation": 2}, {"name": "DANZERO (AUS) 1991", "path": "dam.sire", "horseId": "186896", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=186896&DisplayContext=Modal", "generation": 2}, {"name": "GRETCHEN (NZ) 2000", "path": "dam.dam", "horseId": "213757", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=213757&DisplayContext=Modal", "generation": 2}, {"name": "IFFRAAJ (GB) 2001", "path": "sire.sire.sire", "horseId": "255989", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=255989&DisplayContext=Modal", "generation": 3}, {"name": "BALLADONIA (GB) 1996", "path": "sire.sire.dam", "horseId": "381904", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381904&DisplayContext=Modal", "generation": 3}, {"name": "MARIA'S MON (USA) 1993", "path": "sire.dam.sire", "horseId": "289548", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=289548&DisplayContext=Modal", "generation": 3}, {"name": "DARKARA (IRE) 2001", "path": "sire.dam.dam", "horseId": "381908", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381908&DisplayContext=Modal", "generation": 3}, {"name": "DANEHILL (USA) 1986", "path": "dam.sire.sire", "horseId": "151645", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=151645&DisplayContext=Modal", "generation": 3}, {"name": "CONFIDENTIALLY (AUS) 1978", "path": "dam.sire.dam", "horseId": "186898", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=186898&DisplayContext=Modal", "generation": 3}, {"name": "BAHHARE (USA) 1994", "path": "dam.dam.sire", "horseId": "206002", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=206002&DisplayContext=Modal", "generation": 3}, {"name": "SOLEIL ETOILE (NZ) 1993", "path": "dam.dam.dam", "horseId": "168651", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=168651&DisplayContext=Modal", "generation": 3}], "source": "loveracing_nz", "version": 1, "sourceUrl": "https://loveracing.nz/Breeding/454763/Lady-Ketchikan-NZ-2023.aspx", "retrievedAt": "2026-11-20T04:37:29.918Z", "rootHorseId": "454763"}	{1,2,6,3,4,5}
ddde8e6c-d44f-4db9-9dd0-03160d7209cb	985125000126713	first-gear	First Gear (NZ)	2021-10-02	Gelding	Bay	M & W Rose	DERRYN (AUS) 2013	A'GUIN ACE (NZ) 2007	NZ00428364	428364	t	First Gear is a New Zealand-bred bay gelding foaled on 2 October 2021, by Derryn and out of A’Guin Ace. Bred by M & W Rose, he was prepared during his racing career by Stephen Gray Racing from Copper Belt Lodge in Palmerston North.\r\n\r\nHe made 11 raced appearances, recording one win and two seconds for NZ$24,975 in stakes. His most notable performance came at Trentham on 25 May 2024, when he won a 1200m maiden on a Heavy 10 track by a clear margin at a starting price of $2.10.\r\n\r\nThe regard for that performance was immediate. His connections declined a $300,000 offer from Australian interests following the win. First Gear is now retired, with his race record retained as part of the Evolution Stables campaign history.	First Gear is by Derryn, the Australian sprinter-miler who won the Group 2 Arrowfield Stakes and Listed Darby Munro Stakes during a 20-start career of three wins, one second and three thirds for $824,839. Derryn brings a speed-oriented profile through the Hinchinbrook and Fastnet Rock line.\r\n\r\nHis dam, A’Guin Ace, is by O’Reilly, while the next dam, Guinness Affair, is by Kaapstad. First Gear’s own form was concentrated from 1100m to 1340m, with his best result coming over 1200m. He was placed twice over 1200m as a two-year-old and later contested Rating 65 company from 1200m to 1340m. His strongest performance came on a Heavy 10 track at Trentham. The campaign is complete, so this record now stands as history rather than a projection of future performance.	First Gear has been retired, and his racing campaign is complete. There is no next target or further race plan. His record closes with 11 starts, one win, two seconds and NZ$24,975 in stakes, including his 1200m maiden victory at Trentham on 25 May 2024. This listing stands as a completed campaign record.	4	{"summary": {"wins": 1, "source": "loveracing_nz", "starts": 11, "thirds": 0, "seconds": 2, "stakesNzd": 24975, "retrievedAt": "2026-11-23T02:40:37.699Z", "sourceHorseId": "428364"}, "resultLines": []}	\N	{"nodes": [{"name": "First Gear (NZ)", "path": "horse", "horseId": "428364", "sourceUrl": "https://loveracing.nz/Breeding/428364/First-Gear-NZ-2021.aspx", "generation": 0}, {"name": "DERRYN (AUS) 2013", "path": "sire", "horseId": "381526", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381526&DisplayContext=Modal", "generation": 1}, {"name": "A'GUIN ACE (NZ) 2007", "path": "dam", "horseId": "257208", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=257208&DisplayContext=Modal", "generation": 1}, {"name": "HINCHINBROOK (AUS) 2007", "path": "sire.sire", "horseId": "289457", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=289457&DisplayContext=Modal", "generation": 2}, {"name": "MUNHRO (AUS) 2005", "path": "sire.dam", "horseId": "381527", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381527&DisplayContext=Modal", "generation": 2}, {"name": "O'REILLY (NZ) 1993", "path": "dam.sire", "horseId": "172521", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=172521&DisplayContext=Modal", "generation": 2}, {"name": "GUINNESS AFFAIR (NZ) 1996", "path": "dam.dam", "horseId": "189278", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=189278&DisplayContext=Modal", "generation": 2}, {"name": "FASTNET ROCK (AUS) 2001", "path": "sire.sire.sire", "horseId": "244847", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=244847&DisplayContext=Modal", "generation": 3}, {"name": "SNIPPETS' LASS (AUS) 1993", "path": "sire.sire.dam", "horseId": "250719", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=250719&DisplayContext=Modal", "generation": 3}, {"name": "LONHRO (AUS) 1998", "path": "sire.dam.sire", "horseId": "238780", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=238780&DisplayContext=Modal", "generation": 3}, {"name": "REGROWTH (AUS) 2000", "path": "sire.dam.dam", "horseId": "381528", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=381528&DisplayContext=Modal", "generation": 3}, {"name": "LAST TYCOON (IRE) 1983", "path": "dam.sire.sire", "horseId": "145313", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=145313&DisplayContext=Modal", "generation": 3}, {"name": "COURTZA (NZ) 1986", "path": "dam.sire.dam", "horseId": "85006", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=85006&DisplayContext=Modal", "generation": 3}, {"name": "KAAPSTAD (NZ) 1984", "path": "dam.dam.sire", "horseId": "79353", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=79353&DisplayContext=Modal", "generation": 3}, {"name": "THREADNEEDLE (NZ) 1987", "path": "dam.dam.dam", "horseId": "117356", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=117356&DisplayContext=Modal", "generation": 3}], "source": "loveracing_nz", "version": 1, "sourceUrl": "https://loveracing.nz/Breeding/428364/First-Gear-NZ-2021.aspx", "retrievedAt": "2026-11-23T02:40:34.924Z", "rootHorseId": "428364"}	{1,2,3,4}
cdc6a2bd-7727-4445-854b-db28a302023c	985125000126462	prudentia	Prudentia (NZ)	2021-11-13	Mare	Bay	Goldeye Trust	PROISIR (AUS) 2009	LITTLE BIT IRISH (NZ) 2012	NZ00427416	427416	t	Prudentia (NZ) is a bay mare by multiple New Zealand champion sire Proisir out of the unraced O'Reilly mare Little Bit Irish. Foaled on 13 November 2021, she was bred by the Goldeye Trust and is retired from racing after 10 starts, two wins, one third and NZ$36,585 in stakes.\n\nHer dam has produced four winners from four runners. The best include Cork, a six-time winner and Listed Tauranga Classic winner, and Little Bit of Love, a multiple winner by Time Test. The female line reaches Family 13-c and the champion mare Dahlia.\n\nPrudentia was trained by Lance O'Sullivan and Andrew Scott at Wexford Stables and showed a clear wet-track affinity, including a 2.25-length maiden win over 1400m on Heavy10 at Tauranga. She has been covered by Sword of State for the 2027 season.	Proisir was a Group 3 winner of the Newcastle Spring Stakes and twice Group 1-placed behind Dundeel in the Randwick Guineas and Spring Champion Stakes. At Rich Hill Stud he has become a multiple New Zealand champion sire, with Group 1 winners including Legarto, Prowess, Levante, Waitak, Pier and Dark Destroyer. His sire Choisir won the King's Stand Stakes and Golden Jubilee Stakes at Royal Ascot in 2003 and became a dual-hemisphere Group 1 sire.\n\nLittle Bit Irish is by four-time New Zealand champion sire O'Reilly and produced four winners from four runners, including Cork and Little Bit of Love. Her line runs through Whiffle, Whist, Wajd and Dahlia. Dahlia won 15 races across four countries, two King George VI and Queen Elizabeth Stakes, the Irish Oaks and the Washington D.C. International. That Family 13-c background gives Prudentia a middle-distance and staying pedigree alongside the speed and durability associated with Proisir, O'Reilly and Choisir.	Prudentia is retired from racing and no further race programme is planned. She has been covered by Sword of State for the 2027 season, with her next phase centred on the stud plan set by her connections. Members receive stable updates through the Evolution Stables record as the covering and foaling timeline develops.	5	{"summary": {"wins": 2, "source": "loveracing_nz", "starts": 10, "thirds": 1, "seconds": 0, "stakesNzd": 36585, "retrievedAt": "2026-11-20T04:42:07.475Z", "sourceHorseId": "427416"}, "resultLines": []}	\N	{"nodes": [{"name": "Prudentia (NZ)", "path": "horse", "horseId": "427416", "sourceUrl": "https://loveracing.nz/Breeding/427416/Prudentia-NZ-2021.aspx", "generation": 0}, {"name": "PROISIR (AUS) 2009", "path": "sire", "horseId": "337555", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=337555&DisplayContext=Modal", "generation": 1}, {"name": "LITTLE BIT IRISH (NZ) 2012", "path": "dam", "horseId": "308484", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=308484&DisplayContext=Modal", "generation": 1}, {"name": "CHOISIR (AUS) 1999", "path": "sire.sire", "horseId": "238385", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=238385&DisplayContext=Modal", "generation": 2}, {"name": "PROPHET JEWEL (AUS) 1999", "path": "sire.dam", "horseId": "337556", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=337556&DisplayContext=Modal", "generation": 2}, {"name": "O'REILLY (NZ) 1993", "path": "dam.sire", "horseId": "172521", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=172521&DisplayContext=Modal", "generation": 2}, {"name": "WHIFFLE (USA) 2004", "path": "dam.dam", "horseId": "271437", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=271437&DisplayContext=Modal", "generation": 2}, {"name": "DANEHILL DANCER (IRE) 1993", "path": "sire.sire.sire", "horseId": "198534", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=198534&DisplayContext=Modal", "generation": 3}, {"name": "GREAT SELECTION (AUS) 1990", "path": "sire.sire.dam", "horseId": "238386", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=238386&DisplayContext=Modal", "generation": 3}, {"name": "ENCOSTA DE LAGO (AUS) 1993", "path": "sire.dam.sire", "horseId": "215858", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=215858&DisplayContext=Modal", "generation": 3}, {"name": "FACTOR (NZ) 1986", "path": "sire.dam.dam", "horseId": "85235", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=85235&DisplayContext=Modal", "generation": 3}, {"name": "LAST TYCOON (IRE) 1983", "path": "dam.sire.sire", "horseId": "145313", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=145313&DisplayContext=Modal", "generation": 3}, {"name": "COURTZA (NZ) 1986", "path": "dam.sire.dam", "horseId": "85006", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=85006&DisplayContext=Modal", "generation": 3}, {"name": "RED RANSOM (USA) 1987", "path": "dam.dam.sire", "horseId": "206514", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=206514&DisplayContext=Modal", "generation": 3}, {"name": "WHIST (GB) 1994", "path": "dam.dam.dam", "horseId": "244690", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=244690&DisplayContext=Modal", "generation": 3}], "source": "loveracing_nz", "version": 1, "sourceUrl": "https://loveracing.nz/Breeding/427416/Prudentia-NZ-2021.aspx", "retrievedAt": "2026-11-20T04:42:04.147Z", "rootHorseId": "427416"}	{5,1,2,3,4}
d9442d9d-9ae5-4561-812b-d3b651ff0d0d	985125000139165	hottathanafantasy	Hottathanafantasy (NZ)	2023-10-24	Filly	Bay	Goldeye Trust	CONTRIBUTER (IRE) 2010	WHIFFLE (USA) 2004	NZ00452052	452052	t	Hottathanafantasy is a New Zealand-bred bay filly foaled on 24 October 2023, by Contributer out of Whiffle. Bred by Goldeye Trust, she is prepared by Lance O’Sullivan and Andrew Scott at Wexford Stables in Matamata.\r\n\r\nShe remains unraced. Wexford’s Andrew Scott described her as “a snappy little filly who came a long way very quickly,” reflecting the regard for her early development within the stable.\r\n\r\nWexford Stables continues the legacy of Hall of Fame trainer Dave O’Sullivan, with the O’Sullivan–Scott partnership having prepared more than 600 winners and Group 1 winners including Waitak, Molly Bloom and Rocket Spade. Hottathanafantasy is developing inside that established programme.	Contributer was a dual Group 1 winner, taking the Chipping Norton Stakes over 1600m and Ranvet Stakes over 2000m in Australia. By High Chaparral and out of Serisia, he brings the Sadler’s Wells and European classic-distance influence associated with his sire line. His other notable wins included the Group 2 Apollo Stakes, Group 3 David Jones Cup and Listed Wolferton Handicap.\r\n\r\nWhiffle is by Red Ransom, while the next dam, Whist, is by Mr. Prospector. The family continues through Wajd, by Northern Dancer, and Dahlia, winner of 15 races across four countries, including two King George VI and Queen Elizabeth Stakes. That background gives Hottathanafantasy a pedigree shaped by proven middle-distance and staying influences. Her distance range will be determined by the Wexford team as she develops.	Hottathanafantasy remains unraced, with no official starts recorded. Her trial and race programme will be set by the Wexford team according to fitness, education and nominations. No debut date or target is fixed. Members will receive stable updates as her preparation develops and will be notified once the next step is confirmed and entered in the race record.	2	{"summary": {"wins": 0, "source": "loveracing_nz", "starts": 0, "thirds": 0, "seconds": 0, "stakesNzd": 0, "retrievedAt": "2026-11-23T03:01:05.023Z", "sourceHorseId": "452052"}, "resultLines": []}	\N	{"nodes": [{"name": "Hottathanafantasy (NZ)", "path": "horse", "horseId": "452052", "sourceUrl": "https://loveracing.nz/Breeding/452052/Hottathanafantasy-NZ-2023.aspx", "generation": 0}, {"name": "CONTRIBUTER (IRE) 2010", "path": "sire", "horseId": "350875", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=350875&DisplayContext=Modal", "generation": 1}, {"name": "WHIFFLE (USA) 2004", "path": "dam", "horseId": "271437", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=271437&DisplayContext=Modal", "generation": 1}, {"name": "HIGH CHAPARRAL (IRE) 1999", "path": "sire.sire", "horseId": "244646", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=244646&DisplayContext=Modal", "generation": 2}, {"name": "SERISIA (FR) 1999", "path": "sire.dam", "horseId": "350876", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=350876&DisplayContext=Modal", "generation": 2}, {"name": "RED RANSOM (USA) 1987", "path": "dam.sire", "horseId": "206514", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=206514&DisplayContext=Modal", "generation": 2}, {"name": "WHIST (GB) 1994", "path": "dam.dam", "horseId": "244690", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=244690&DisplayContext=Modal", "generation": 2}, {"name": "SADLER'S WELLS (USA) 1981", "path": "sire.sire.sire", "horseId": "152711", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=152711&DisplayContext=Modal", "generation": 3}, {"name": "KASORA (IRE) 1993", "path": "sire.sire.dam", "horseId": "244647", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=244647&DisplayContext=Modal", "generation": 3}, {"name": "EXIT TO NOWHERE (USA) 1988", "path": "sire.dam.sire", "horseId": "263301", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=263301&DisplayContext=Modal", "generation": 3}, {"name": "SERALIA (GB) 1995", "path": "sire.dam.dam", "horseId": "350877", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=350877&DisplayContext=Modal", "generation": 3}, {"name": "ROBERTO (USA) 1969", "path": "dam.sire.sire", "horseId": "66039", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=66039&DisplayContext=Modal", "generation": 3}, {"name": "ARABIA (USA) 1977", "path": "dam.sire.dam", "horseId": "205248", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=205248&DisplayContext=Modal", "generation": 3}, {"name": "MR. PROSPECTOR (USA) 1970", "path": "dam.dam.sire", "horseId": "141669", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=141669&DisplayContext=Modal", "generation": 3}, {"name": "WAJD (USA) 1987", "path": "dam.dam.dam", "horseId": "244691", "sourceUrl": "https://loveracing.nz/Common/SystemTemplates/Modal/EntryDetail.aspx?HorseID=244691&DisplayContext=Modal", "generation": 3}], "source": "loveracing_nz", "version": 1, "sourceUrl": "https://loveracing.nz/Breeding/452052/Hottathanafantasy-NZ-2023.aspx", "retrievedAt": "2026-11-23T03:01:00.491Z", "rootHorseId": "452052"}	{1,2}
\.


--
-- Data for Name: parties; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.parties (id, display_name, company, contact, location, website, bio, achievements, other, x_url, facebook_url, instagram_url, links) FROM stdin;
f9cc623d-d10c-41b3-a72f-a11e1ca65d6b	Stephen Gray Racing	Stephen Gray Racing (SGR)	\N	Copper Belt Lodge, Awahuri, Palmerston North, NZ	http://stephengrayracing.com/	Stephen Gray Racing (SGR) is the Copper Belt Lodge stable of licensed trainers Kevin Gray and his son, Stephen Gray. Kevin and Stephen trained more than 400 New Zealand winners together before Stephen moved to Singapore in 2000. Stephen spent 24 years at Kranji, where he trained 825 winners and 22 Group races, including six Group 1s. His major wins included two Singapore Derbies, the Singapore Gold Cup, Queen Elizabeth II Cup, Lion City Cup, Stewards’ Cup and Kranji Sprint. Emperor Max finished seventh in the Group 1 Champions’ Sprint at Royal Ascot, and other stable runners competed in Hong Kong. Stephen returned to New Zealand after Singapore racing closed in 2024 and reunited with Kevin at Copper Belt Lodge, the family training property in Awahuri.	Singapore career: 825 wins and 22 Group races, including six Group 1s. Major wins include the Singapore Derby in 2007 with Lim’s Prestige and 2021 with Hard Too Think, the 2016 Singapore Gold Cup with Bahana, the 2021 Queen Elizabeth II Cup with Hard Too Think, and back-to-back Lion City Cups with Lim’s Cruiser in 2017 and 2018. Earlier Copper Belt Lodge partnership with Kevin Gray: more than 400 New Zealand winners. Loveracing partnership snapshot at 22 November 2026: 64 wins from 490 starts, NZ$1,741,543 in stakes and 78 horses in training.	Legal entity: Stephen Gray Racing (SGR)\nLicensed trainers: Kevin Gray & Stephen Gray\nContact: +64 21 933 183\nEmail: stephen@stephengrayracing.com\nBase: Copper Belt Lodge, 160 Green Road, RD6, Palmerston North 4476	https://x.com/copperbelt_stc	https://www.facebook.com/stephengrayracing	https://www.instagram.com/stephengrayracing/	[{"url": "http://stephengrayracing.com/stephen-gray/", "label": "stephengrayracing.com"}, {"url": "http://stephengrayracing.com/copperbelt-lodge/", "label": "stephengrayracing.com"}, {"url": "https://loveracing.nz/RaceInfo/Trainers/141433/Profile.aspx", "label": "loveracing.nz"}, {"url": "https://loveracing.nz/News/45327/StephenGrayreturnstoCopperBeltLodge.aspx", "label": "loveracing.nz"}]
2a4eaae9-ec1e-4b14-8e5f-68d9f8cac163	Lance O'Sullivan & Andrew Scott	Wexford Stables	\N	Matamata, NZ	https://wexfordstables.co.nz	Lance O’Sullivan ONZM and Andrew Scott train together at Wexford Stables in Matamata, the stable founded by Hall of Fame trainer Dave O’Sullivan in 1961. O’Sullivan was a 12-time New Zealand champion jockey with 2,380 riding wins, including the 1989 Japan Cup aboard Horlicks, before moving into training in 2004. Scott joined him at Wexford in 2006 after more than 15 years with Mike Moroney at Ballymore Stables, then continued as sole trainer when O’Sullivan stepped back in 2009. Their current partnership began in 2013-14 and has produced more than 600 winners and 63 Group or Listed victories. Recent Group 1 winners include Waitak, Molly Bloom and Rocket Spade.	Loveracing partnership record at 22 November 2026: 612 wins from 4,619 starts, NZ$23,641,389 in stakes and 63 Group or Listed wins. The stable has 82 horses in training and ranks sixth in the current flat trainer premiership. Andrew Scott has trained more than 1,000 winners overall; Lance O’Sullivan won 12 New Zealand jockeys’ premierships, was inducted into the New Zealand Racing Hall of Fame in 2006 and was appointed an Officer of the New Zealand Order of Merit in 2003.	Office: (07) 888 7639\nLance O’Sullivan: 021 488 884\nAndrew Scott: 027 360 2276\nEmail: info@wexfordstables.co.nz	https://x.com/WexfordStables	https://www.facebook.com/Wexford-Stables-172756672763857/	https://www.instagram.com/wexford_stables	[{"url": "https://www.wexfordstables.co.nz/our-story/", "label": "wexfordstables.co.nz"}, {"url": "https://www.wexfordstables.co.nz/our-team/", "label": "wexfordstables.co.nz"}, {"url": "https://loveracing.nz/RaceInfo/Trainers/112312/Profile.aspx", "label": "loveracing.nz"}, {"url": "https://www.wexfordstables.co.nz/page/contact/", "label": "wexfordstables.co.nz"}]
02dd390b-cde5-4a1d-82d7-55adf0d52fcd	Barbara Kennedy	Barbara Kennedy Racing	\N	Byerley Park, Kingseat, Auckland, NZ	https://www.byerleypark.co.nz/training-centre/	Barbara Kennedy is a Class A thoroughbred trainer based at Byerley Park in Kingseat, south Auckland. She took over the stable of retiring trainers Peter and Dawn Williams in June 2024 after training in partnership with her brother in South Africa, where she recorded 59 wins in three years. Kennedy was named the NZTR Newcomer to Training for 2024/25 after preparing 11 individual winners in her first New Zealand season. Her first New Zealand winner was Subtle Power at Ruakaka on 29 June 2024, ridden by her husband, champion jockey Warren Kennedy. She operates Barbara Kennedy Racing from Byerley Park, a 250-acre training complex with a 1,600m Woodhill sand track.	NZTR Newcomer to Training Award, 2024/25, sponsored by gavelhouse.com. First New Zealand winner: Subtle Power at Ruakaka, 29 June 2024. First stakes winner: Pour The Wine in the Listed Timaru Stakes at Riccarton, 24 January 2026. Loveracing career record at 22 November 2026: 28 wins from 209 starts, NZ$838,810 in stakes, including one Group or Listed win.	Contact: 021 796 523\nEmail: barbskennedyracing@gmail.com\nBase: Byerley Park, 3 McKenzie Road, Kingseat 2679	\N	https://www.facebook.com/profile.php?id=100057679620227	\N	[{"url": "https://www.byerleypark.co.nz/training-centre/", "label": "byerleypark.co.nz"}, {"url": "https://loveracing.nz/RaceInfo/Trainers/138210/Profile.aspx", "label": "loveracing.nz"}, {"url": "https://loveracing.nz/News/50414/BarbaraKennedy-NewcomertoTrainingAward.aspx", "label": "loveracing.nz"}, {"url": "https://www.racingnews.co.nz/kennedy-enjoys-first-winner-at-ruakaka/", "label": "racingnews.co.nz"}, {"url": "https://www.youtube.com/watch?v=VWMubc2-GnU", "label": "youtube.com"}]
f49f0831-2d1f-4311-ae46-b82192d8be14	B.A.X Bloodstock	B.A.X Bloodstock Achieving Xcellence Limited	Kylie Bax	Cambridge, Waikato, NZ	https://www.baxltd.com/	Kylie Bax is the principal and manager of B.A.X Bloodstock Achieving Xcellence Limited, a boutique thoroughbred syndication company based in Cambridge, Waikato. Raised in a New Zealand breeding family linked to Blandford Lodge, Bax returned home after an international modelling and acting career and now works hands-on in bloodstock selection, breeding, pre-training and racehorse syndication. B.A.X offers ownership and lease-to-race shares in horses she has purchased or raced, with a focus on strong female families and accessible involvement. The company manages syndicates including the I’m Pru Syndicate that owns Prudentia.	B.A.X’s published winners list includes Beauty Generation, Danzdanzdance, Ahuriri, Lux Libertas, Ruby Armani, Canuhandleajandal, Aspen Colorado and Prudentia. Beauty Generation was Hong Kong Horse of the Year in 2018 and 2019; Danzdanzdance won the Captain Cook Stakes and Zabeel Classic.	Principal and manager: Kylie Bax\nLegal entity: B.A.X Bloodstock Achieving Xcellence Limited\nBase: Cambridge, Waikato, New Zealand\nPhone: +64 21 557 045\nEmail: BAXLTD@yahoo.co.nz	https://x.com/BAXLTD	https://www.facebook.com/bloodstockachievingxcellence/	https://www.instagram.com/b.a.x_syndications/	[{"url": "https://www.baxltd.com/", "label": "baxltd.com"}, {"url": "https://www.baxltd.com/availablehorses", "label": "baxltd.com/availablehorses"}, {"url": "https://www.baxltd.com/contact", "label": "baxltd.com/contact"}, {"url": "https://en.wikipedia.org/wiki/Kylie_Bax", "label": "en.wikipedia.org/wiki/Kylie_Bax"}, {"url": "https://x.com/conistonlodge", "label": "x.com/conistonlodge"}]
\.


--
-- Data for Name: party_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.party_roles (party_id, role) FROM stdin;
02dd390b-cde5-4a1d-82d7-55adf0d52fcd	trainer
2a4eaae9-ec1e-4b14-8e5f-68d9f8cac163	trainer
f9cc623d-d10c-41b3-a72f-a11e1ca65d6b	trainer
f9cc623d-d10c-41b3-a72f-a11e1ca65d6b	owner
f49f0831-2d1f-4311-ae46-b82192d8be14	owner
\.


--
-- Data for Name: sales; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sales (id, dsl_id, user_id, printed_name, email, stake, amount, stripe_session_id, stripe_identity_id, pds_markdown, sa_markdown, pds_hash, sa_hash, created_at, checkout_session_id, stripe_amount_total, stripe_currency, wholesale_monthly_per_percent, retail_monthly_per_percent, investor_split, listed_stake, min_stake, step, end_date, payment_model_at_sale, close_style, distribution_schedule, term_start, term_end, term_months, trainer_id, owner_id) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_21; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_21 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_22; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_22 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_23; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_23 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_24; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_24 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_25; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_25 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_26; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_26 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: messages_2026_11_27; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.messages_2026_11_27 (topic, extension, payload, event, private, updated_at, inserted_at, id, binary_payload) FROM stdin;
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

COPY realtime.schema_migrations (version, inserted_at) FROM stdin;
20211116024918	2026-11-10 22:48:29
20211116045059	2026-11-10 22:48:29
20211116050929	2026-11-10 22:48:29
20211116051442	2026-11-10 22:48:29
20211116212300	2026-11-10 22:48:29
20211116213355	2026-11-10 22:48:29
20211116213934	2026-11-10 22:48:29
20211116214523	2026-11-10 22:48:29
20211122062447	2026-11-10 22:48:29
20211124070109	2026-11-10 22:48:29
20211202204204	2026-11-10 22:48:29
20211202204605	2026-11-10 22:48:29
20211210212804	2026-11-10 22:48:29
20211228014915	2026-11-10 22:48:29
20220107221237	2026-11-10 22:48:29
20220228202821	2026-11-10 22:48:29
20220312004840	2026-11-10 22:48:29
20220603231003	2026-11-10 22:48:29
20220603232444	2026-11-10 22:48:29
20220615214548	2026-11-10 22:48:29
20220712093339	2026-11-10 22:48:29
20220908172859	2026-11-10 22:48:29
20220916233421	2026-11-10 22:48:29
20230119133233	2026-11-10 22:48:29
20230128025114	2026-11-10 22:48:29
20230128025212	2026-11-10 22:48:29
20230227211149	2026-11-10 22:48:29
20230228184745	2026-11-10 22:48:29
20230308225145	2026-11-10 22:48:29
20230328144023	2026-11-10 22:48:29
20231018144023	2026-11-10 22:48:29
20231204144023	2026-11-10 22:48:29
20231204144024	2026-11-10 22:48:29
20231204144025	2026-11-10 22:48:29
20240108234812	2026-11-10 22:48:29
20240109165339	2026-11-10 22:48:29
20240227174441	2026-11-10 22:48:29
20240311171622	2026-11-10 22:48:29
20240321100241	2026-11-10 22:48:29
20240401105812	2026-11-10 22:48:29
20240418121054	2026-11-10 22:48:29
20240523004032	2026-11-10 22:48:29
20240618124746	2026-11-10 22:48:29
20240801235015	2026-11-10 22:48:29
20240805133720	2026-11-10 22:48:29
20240827160934	2026-11-10 22:48:29
20240919163303	2026-11-10 22:48:29
20240919163305	2026-11-10 22:48:29
20241019105805	2026-11-10 22:48:29
20241030150047	2026-11-10 22:48:29
20241108114728	2026-11-10 22:48:29
20241121104152	2026-11-10 22:48:29
20241130184212	2026-11-10 22:48:29
20241220035512	2026-11-10 22:48:29
20241220123912	2026-11-10 22:48:29
20241224161212	2026-11-10 22:48:29
20250107150512	2026-11-10 22:48:29
20250110162412	2026-11-10 22:48:29
20250123174212	2026-11-10 22:48:29
20250128220012	2026-11-10 22:48:29
20250506224012	2026-11-10 22:48:29
20250523164012	2026-11-10 22:48:29
20250714121412	2026-11-10 22:48:29
20250905041441	2026-11-10 22:48:29
20251103001201	2026-11-10 22:48:29
20251120212548	2026-11-10 22:48:29
20251120215549	2026-11-10 22:48:29
20260218120000	2026-11-10 22:48:29
20260326120000	2026-11-10 22:48:29
20260514120000	2026-11-10 22:48:29
20260527120000	2026-11-10 22:48:29
20260528120000	2026-11-10 22:48:29
20260603120000	2026-11-10 22:48:29
20260605120000	2026-11-10 22:48:29
20260606110000	2026-11-10 22:48:29
20260616120000	2026-11-10 22:48:29
20260624120000	2026-11-10 22:48:29
20260626120000	2026-11-10 22:48:29
20260706120000	2026-11-10 22:48:29
20260707120000	2026-11-10 22:48:29
20260709120000	2026-11-10 22:48:29
\.


--
-- Data for Name: subscription; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.subscription (id, subscription_id, entity, filters, claims, created_at, action_filter, selected_columns) FROM stdin;
\.


--
-- Data for Name: bucket_lifecycle_states; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.bucket_lifecycle_states (bucket_id, generation, next_run_at, claim_id, claim_until, continuation, last_started_at, last_completed_at, last_success_at, last_result, failure_count, last_error, updated_at) FROM stdin;
\.


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.buckets (id, name, owner, created_at, updated_at, public, avif_autodetection, file_size_limit, allowed_mime_types, owner_id, type, versioning_status, lifecycle_configuration, lifecycle_configuration_generation) FROM stdin;
\.


--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.buckets_analytics (name, type, format, created_at, updated_at, id, deleted_at) FROM stdin;
\.


--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.buckets_vectors (id, type, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: iceberg_namespaces; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.iceberg_namespaces (id, bucket_name, name, created_at, updated_at, metadata, catalog_id) FROM stdin;
\.


--
-- Data for Name: iceberg_tables; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.iceberg_tables (id, namespace_id, bucket_name, name, location, created_at, updated_at, remote_table_id, shard_key, shard_id, catalog_id) FROM stdin;
\.


--
-- Data for Name: lifecycle_abandoned_artifacts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.lifecycle_abandoned_artifacts (bucket_id, key, name, version, attempted_at) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.migrations (id, name, hash, executed_at) FROM stdin;
0	create-migrations-table	e18db593bcde2aca2a408c4d1100f6abba2195df	2026-11-10 22:49:04.82401
1	initialmigration	6ab16121fbaa08bbd11b712d05f358f9b555d777	2026-11-10 22:49:04.828138
3	pathtoken-column	2cb1b0004b817b29d5b0a971af16bafeede4b70d	2026-11-10 22:49:04.84001
4	add-migrations-rls	427c5b63fe1c5937495d9c635c263ee7a5905058	2026-11-10 22:49:04.846277
5	add-size-functions	79e081a1455b63666c1294a440f8ad4b1e6a7f84	2026-11-10 22:49:04.848994
6	change-column-name-in-get-size	ded78e2f1b5d7e616117897e6443a925965b30d2	2026-11-10 22:49:04.851441
7	add-rls-to-buckets	e7e7f86adbc51049f341dfe8d30256c1abca17aa	2026-11-10 22:49:04.854339
8	add-public-to-buckets	fd670db39ed65f9d08b01db09d6202503ca2bab3	2026-11-10 22:49:04.856408
9	fix-search-function	af597a1b590c70519b464a4ab3be54490712796b	2026-11-10 22:49:04.859262
10	search-files-search-function	b595f05e92f7e91211af1bbfe9c6a13bb3391e16	2026-11-10 22:49:04.861413
11	add-trigger-to-auto-update-updated_at-column	7425bdb14366d1739fa8a18c83100636d74dcaa2	2026-11-10 22:49:04.864393
12	add-automatic-avif-detection-flag	8e92e1266eb29518b6a4c5313ab8f29dd0d08df9	2026-11-10 22:49:04.867042
13	add-bucket-custom-limits	cce962054138135cd9a8c4bcd531598684b25e7d	2026-11-10 22:49:04.870153
14	use-bytes-for-max-size	941c41b346f9802b411f06f30e972ad4744dad27	2026-11-10 22:49:04.872262
15	add-can-insert-object-function	934146bc38ead475f4ef4b555c524ee5d66799e5	2026-11-10 22:49:04.884193
16	add-version	76debf38d3fd07dcfc747ca49096457d95b1221b	2026-11-10 22:49:04.886574
17	drop-owner-foreign-key	f1cbb288f1b7a4c1eb8c38504b80ae2a0153d101	2026-11-10 22:49:04.8892
18	add_owner_id_column_deprecate_owner	e7a511b379110b08e2f214be852c35414749fe66	2026-11-10 22:49:04.891344
19	alter-default-value-objects-id	02e5e22a78626187e00d173dc45f58fa66a4f043	2026-11-10 22:49:04.894354
20	list-objects-with-delimiter	cd694ae708e51ba82bf012bba00caf4f3b6393b7	2026-11-10 22:49:04.896644
21	s3-multipart-uploads	8c804d4a566c40cd1e4cc5b3725a664a9303657f	2026-11-10 22:49:04.899873
22	s3-multipart-uploads-big-ints	9737dc258d2397953c9953d9b86920b8be0cdb73	2026-11-10 22:49:04.904938
23	optimize-search-function	9d7e604cddc4b56a5422dc68c9313f4a1b6f132c	2026-11-10 22:49:04.930167
24	operation-function	8312e37c2bf9e76bbe841aa5fda889206d2bf8aa	2026-11-10 22:49:04.93327
25	custom-metadata	d974c6057c3db1c1f847afa0e291e6165693b990	2026-11-10 22:49:04.935686
26	objects-prefixes	215cabcb7f78121892a5a2037a09fedf9a1ae322	2026-11-10 22:49:04.938639
27	search-v2	859ba38092ac96eb3964d83bf53ccc0b141663a6	2026-11-10 22:49:04.940854
28	object-bucket-name-sorting	c73a2b5b5d4041e39705814fd3a1b95502d38ce4	2026-11-10 22:49:04.943482
29	create-prefixes	ad2c1207f76703d11a9f9007f821620017a66c21	2026-11-10 22:49:04.945674
30	update-object-levels	2be814ff05c8252fdfdc7cfb4b7f5c7e17f0bed6	2026-11-10 22:49:04.948774
31	objects-level-index	b40367c14c3440ec75f19bbce2d71e914ddd3da0	2026-11-10 22:49:04.950778
32	backward-compatible-index-on-objects	e0c37182b0f7aee3efd823298fb3c76f1042c0f7	2026-11-10 22:49:04.953383
33	backward-compatible-index-on-prefixes	b480e99ed951e0900f033ec4eb34b5bdcb4e3d49	2026-11-10 22:49:04.955302
34	optimize-search-function-v1	ca80a3dc7bfef894df17108785ce29a7fc8ee456	2026-11-10 22:49:04.95802
35	add-insert-trigger-prefixes	458fe0ffd07ec53f5e3ce9df51bfdf4861929ccc	2026-11-10 22:49:04.960149
36	optimise-existing-functions	6ae5fca6af5c55abe95369cd4f93985d1814ca8f	2026-11-10 22:49:04.963007
37	add-bucket-name-length-trigger	3944135b4e3e8b22d6d4cbb568fe3b0b51df15c1	2026-11-10 22:49:04.965161
38	iceberg-catalog-flag-on-buckets	02716b81ceec9705aed84aa1501657095b32e5c5	2026-11-10 22:49:04.968414
39	add-search-v2-sort-support	6706c5f2928846abee18461279799ad12b279b78	2026-11-10 22:49:04.976626
40	fix-prefix-race-conditions-optimized	7ad69982ae2d372b21f48fc4829ae9752c518f6b	2026-11-10 22:49:04.979448
41	add-object-level-update-trigger	07fcf1a22165849b7a029deed059ffcde08d1ae0	2026-11-10 22:49:04.98142
42	rollback-prefix-triggers	771479077764adc09e2ea2043eb627503c034cd4	2026-11-10 22:49:04.983962
43	fix-object-level	84b35d6caca9d937478ad8a797491f38b8c2979f	2026-11-10 22:49:04.986193
44	vector-bucket-type	99c20c0ffd52bb1ff1f32fb992f3b351e3ef8fb3	2026-11-10 22:49:04.988683
45	vector-buckets	049e27196d77a7cb76497a85afae669d8b230953	2026-11-10 22:49:04.990899
46	buckets-objects-grants	fedeb96d60fefd8e02ab3ded9fbde05632f84aed	2026-11-10 22:49:04.995501
47	iceberg-table-metadata	649df56855c24d8b36dd4cc1aeb8251aa9ad42c2	2026-11-10 22:49:04.998044
48	iceberg-catalog-ids	e0e8b460c609b9999ccd0df9ad14294613eed939	2026-11-10 22:49:05.001139
49	buckets-objects-grants-postgres	072b1195d0d5a2f888af6b2302a1938dd94b8b3d	2026-11-10 22:49:05.013822
50	search-v2-optimised	6323ac4f850aa14e7387eb32102869578b5bd478	2026-11-10 22:49:05.016858
51	index-backward-compatible-search	2ee395d433f76e38bcd3856debaf6e0e5b674011	2026-11-10 22:49:05.028435
52	drop-not-used-indexes-and-functions	5cc44c8696749ac11dd0dc37f2a3802075f3a171	2026-11-10 22:49:05.029966
53	drop-index-lower-name	d0cb18777d9e2a98ebe0bc5cc7a42e57ebe41854	2026-11-10 22:49:05.035388
54	drop-index-object-level	6289e048b1472da17c31a7eba1ded625a6457e67	2026-11-10 22:49:05.037292
55	prevent-direct-deletes	262a4798d5e0f2e7c8970232e03ce8be695d5819	2026-11-10 22:49:05.039439
56	fix-optimized-search-function	b823ed1e418101032fa01374edc9a436e54e3ed4	2026-11-10 22:49:05.042296
57	s3-multipart-uploads-metadata	f127886e00d1b374fadbc7c6b31e09336aad5287	2026-11-10 22:49:05.045368
58	operation-ergonomics	00ca5d483b3fe0d522133d9002ccc5df98365120	2026-11-10 22:49:05.047362
59	drop-unused-functions	38456f13e39691c2bbb4b5151d0d1cdbabd4a8c4	2026-11-10 22:49:05.050224
60	optimize-existing-functions-again	db35e1c91a9201e59f4fef8d972c2f277d68b157	2026-11-10 22:49:05.052433
61	mark-filename-immutable	fe0096517ae9d60aaec1d110172ba9036dc66bb7	2026-11-10 22:49:05.055353
62	object-versioning-core	c6567e688f8c4a76887e7c1b117b2d58f4feccba	2026-11-10 22:49:05.060964
63	fix-search-name-relative-to-prefix	c7485e417624f795ce8bb2da21927f48e088904d	2026-11-10 22:49:05.064659
64	fix-search-by-timestamp-sqli	0af424ecd388a39bb1645184b222185a12149675	2026-11-10 22:49:05.067508
65	objects-key-version-index	da319c4b89ba800ce795d1b699f3a70675138058	2026-11-10 22:49:05.076134
66	objects-current-version-index	191466c93aa2c46a00e36505577c5fcab8d7cb4b	2026-11-10 22:49:05.083393
67	objects-null-version-index	15bfe8c35b66642b6c78ba60060fa8793bd2207a	2026-11-10 22:49:05.090663
68	bucket-lifecycle-configuration	3c08f6f889922f399519722a932b51007c11bebc	2026-11-10 22:49:05.092768
69	validate-bucket-lifecycle-constraints	4febacaaaa0e61e2b783bef081fe03a287e65eb3	2026-11-10 22:49:05.096568
70	list-objects-with-versions	5c17c3777616cd8d7b18b82835525fa3205af57b	2026-11-10 22:49:05.100506
71	objects-delete-marker-index	6d14858e66c66f8d6accf8a2630aefd1527fddba	2026-11-10 22:49:05.113549
72	drop-bucketid-objname-index	302beb09e1b469d7d4db19566f2389d280b64aa3	2026-11-10 22:49:05.120594
2	storage-schema	f6a1fa2c93cbcd16d4e487b362e45fca157a8dbd	2026-11-10 22:49:04.833383
73	revoke-grants-to-unused-operations	ba9244051be09f22f714fc0170a2539f8b5f0e68	2026-11-10 22:49:05.122263
74	unlock-object-versioning	dacb58ecb37678de855505b3e1c5aec0d5df7894	2026-11-10 22:49:05.125636
75	enforce-bucket-lifecycle-update-role	8454a556116c985db857d3b99de94a31a68ad273	2026-11-10 22:49:05.127872
76	noncurrent-lifecycle	052cbe11956fd14b85861fc19537c0303b73010e	2026-11-10 22:49:05.130412
77	noncurrent-lifecycle-archived-order-index	d68b03438a987aa1324a0fca68f7078cb2ffb849	2026-11-10 22:49:05.140876
78	noncurrent-lifecycle-archived-due-index	c82ba0e577ec5c3496b1077ff385ce4645497698	2026-11-10 22:49:05.148327
79	lifecycle-writer-coordination	3b38458424d2099e6b2e3cb4233590060f527fe1	2026-11-10 22:49:05.149803
\.


--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.objects (id, bucket_id, name, owner, created_at, updated_at, last_accessed_at, metadata, version, owner_id, user_metadata, archived_at, is_delete_marker, is_versioned) FROM stdin;
\.


--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.s3_multipart_uploads (id, in_progress_size, upload_signature, bucket_id, key, version, owner_id, created_at, user_metadata, metadata) FROM stdin;
\.


--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.s3_multipart_uploads_parts (id, upload_id, size, part_number, bucket_id, key, etag, owner_id, version, created_at) FROM stdin;
\.


--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.vector_indexes (id, name, bucket_id, data_type, dimension, distance_metric, metadata_configuration, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: hooks; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--

COPY supabase_functions.hooks (id, hook_table_id, hook_name, created_at, request_id) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--

COPY supabase_functions.migrations (version, inserted_at) FROM stdin;
initial	2026-11-10 22:48:26.660101+00
20210809183423_update_grants	2026-11-10 22:48:26.660101+00
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: supabase_migrations; Owner: postgres
--

COPY supabase_migrations.schema_migrations (version, statements, name) FROM stdin;
00001	{"-- 00001_enums.sql\n-- The four Tier 1 enums. Names and members are fixed by PLAN.md step 2 and\n-- OUTCOME.md § DSL. No member is added here that those files do not name.\n\ncreate type public.payment_model as enum ('subscription_float', 'upfront')","create type public.close_style as enum ('fourteen_day', 'three_x_remaining')","create type public.status as enum ('coming_soon', 'available', 'fully_allocated', 'completed')","create type public.kyc_status as enum ('unverified', 'pending', 'verified', 'failed')"}	enums
00002	{"-- 00002_trainers.sql\n-- OUTCOME.md § Records, Trainer: name, stable, location, website, one bio.\n\ncreate table public.trainers (\n  id uuid primary key,\n  name text not null,\n  stable text not null,\n  location text not null,\n  website text,\n  bio text\n)","alter table public.trainers enable row level security"}	trainers
00003	{"-- 00003_owners.sql\n-- OUTCOME.md § Records, Owner: entity name, contact person, website, one\n-- profile paragraph. No race record and no results column.\n\ncreate table public.owners (\n  id uuid primary key,\n  entity text not null,\n  contact text not null,\n  website text,\n  profile text\n)","alter table public.owners enable row level security"}	owners
00004	{"-- 00004_horses.sql\n-- OUTCOME.md § Records, Horse. Internal key is the uuid, external key is the\n-- microchip, the slug is derived from the legal name when the horse is saved.\n-- Sire and dam are stored names, not foreign keys.\n--\n-- Soft prose is limited to exactly three columns (about_horse,\n-- racing_outlook_and_pedigree, race_expectation) plus the one race_record\n-- jsonb blob. The PDS reads these; the SA reads none of them.\n\ncreate table public.horses (\n  id uuid primary key default gen_random_uuid(),\n  microchip text unique,\n  slug text unique not null,\n  legal_name text not null,\n  foaling_date date not null,\n  sex text not null,\n  colour text not null,\n  breeder text,\n  sire_name text not null,\n  dam_name text not null,\n  life_number text,\n  loveracing_id text,\n  registered boolean not null default false,\n  trainer_id uuid references public.trainers (id),\n  owner_id uuid references public.owners (id),\n  about_horse text,\n  racing_outlook_and_pedigree text,\n  race_expectation text,\n  image_count integer not null default 0 check (image_count >= 0),\n  race_record jsonb not null default '{}'::jsonb\n)","alter table public.horses enable row level security"}	horses
00005	{"-- 00005_dsls.sql\n-- OUTCOME.md § DSL and § Pricing Rules. One DSL per horse per end date.\n--\n-- wholesale_monthly_per_percent is the single user-editable price input. The\n-- retail figure and the 100% wholesale total are generated columns, so a\n-- writer cannot store a second price. The retail expression is the listed\n-- price rule: wholesale x 1.05 x 1.03, rounded up to the next whole dollar.\n--\n-- investor_split carries no default. 75% is the value an empty form shows and\n-- is not a substitute for a horse's own split, so it is not written here.\n\ncreate table public.dsls (\n  id uuid primary key default gen_random_uuid(),\n  horse_id uuid not null references public.horses (id),\n  end_date date not null,\n  term_start date not null,\n  payment_model public.payment_model not null,\n  close_style public.close_style not null,\n  status public.status not null default 'coming_soon',\n  published boolean not null default false,\n  wholesale_monthly_per_percent numeric(10, 2) not null\n    check (wholesale_monthly_per_percent > 0),\n  retail_monthly_per_percent numeric(10, 2)\n    generated always as (ceil(wholesale_monthly_per_percent * 1.05 * 1.03)) stored,\n  wholesale_monthly_total numeric(10, 2)\n    generated always as (wholesale_monthly_per_percent * 100.0) stored,\n  investor_split numeric(5, 2)\n    check (investor_split is null or (investor_split >= 50 and investor_split <= 85)),\n  listed_stake numeric(5, 2) not null,\n  min_stake numeric(5, 2) not null,\n  step numeric(5, 2) not null,\n  stake_remaining numeric(5, 2) not null\n    check (stake_remaining >= 0 and stake_remaining <= listed_stake),\n  distribution_schedule text,\n  constraint dsls_horse_id_end_date_key unique (horse_id, end_date),\n  constraint dsls_stake_shape_check check (\n    min_stake > 0\n    and step > 0\n    and min_stake <= listed_stake\n    and mod(listed_stake, step) = 0\n  )\n)","alter table public.dsls enable row level security"}	dsls
00006	{"-- 00006_accounts.sql\n-- OUTCOME.md § Rows, accounts. Created at signup. The primary key is the\n-- Supabase Auth user, so checkout does not create another profile.\n\ncreate table public.accounts (\n  id uuid primary key references auth.users (id),\n  full_name text not null,\n  email text unique not null,\n  kyc_status public.kyc_status not null default 'unverified',\n  created_at timestamptz default now()\n)","alter table public.accounts enable row level security"}	accounts
00007	{"-- 00007_sales.sql\n-- OUTCOME.md § Sale. A sale freezes the compiled PDS and the SA, including\n-- their hashes, so a later edit to the horse does not change a sold document.\n-- The webhook is what writes this row.\n\ncreate table public.sales (\n  id uuid primary key default gen_random_uuid(),\n  dsl_id uuid not null references public.dsls (id),\n  user_id uuid not null references public.accounts (id),\n  printed_name text not null,\n  email text not null,\n  stake numeric(5, 2) not null check (stake > 0),\n  amount numeric(10, 2) not null check (amount > 0),\n  stripe_session_id text unique not null,\n  stripe_identity_id text,\n  pds_markdown text not null,\n  sa_markdown text not null,\n  pds_hash text not null,\n  sa_hash text not null,\n  created_at timestamptz default now()\n)","alter table public.sales enable row level security"}	sales
00008	{"-- 00008_dsl_availability_trigger.sql\n-- PLAN.md step 2, constraint trigger. A DSL may only sit at status\n-- 'available' when it is complete: published, priced, split assigned, and\n-- backed by a registered horse with at least three images.\n--\n-- image_count and registered live on the horse, so this cannot be a CHECK\n-- constraint. It is a deferrable constraint trigger so the operator may add\n-- images and flip the status inside one transaction.\n\ncreate or replace function public.assert_dsl_available()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\n  horse_image_count integer;\nbegin\n  if new.status <> 'available' then\n    return new;\n  end if;\n\n  if not new.published then\n    raise exception 'dsl % cannot be available: published is false', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.investor_split is null then\n    raise exception 'dsl % cannot be available: investor_split is null', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.wholesale_monthly_per_percent is null\n     or new.wholesale_monthly_per_percent <= 0 then\n    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id\n      using errcode = '23514';\n  end if;\n\n  select h.registered, h.image_count\n    into horse_registered, horse_image_count\n    from public.horses h\n   where h.id = new.horse_id;\n\n  if horse_image_count is null then\n    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_registered is distinct from true then\n    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_image_count < 3 then\n    raise exception 'dsl % cannot be available: horse % has % image(s), three is the minimum',\n      new.id, new.horse_id, horse_image_count\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create constraint trigger dsls_available_invariants\n  after insert or update on public.dsls\n  deferrable initially immediate\n  for each row\n  execute function public.assert_dsl_available()"}	dsl_availability_trigger
00009	{"-- 00009_website_read_policies.sql\n-- PLAN.md step 6b-i. Every table is deny-by-default, so before this file an anon\n-- read returns [] and raises no error — an empty site and a broken one are\n-- indistinguishable from the client. These six policies are the whole of what\n-- the website is allowed to read.\n--\n-- Four predicate shapes across six tables, per PLAN.md:277-280:\n--\n--   trainers, owners, horses   for select using (true)\n--   dsls                       for select using (published = true)\n--   accounts                   for select using (auth.uid() = id)\n--   sales                      for select using (auth.uid() = user_id)\n--\n-- No `to` clause anywhere: the ruling writes the shapes without one, and an\n-- unnamed policy already defaults to `to public`, which covers anon and\n-- authenticated. service_role bypasses row level security outright, so the\n-- distinction is moot in practice.\n--\n-- horses_read_public grants every column of every horse, registered or not, to\n-- anon. That is deliberate and it is safe for exactly one reason: the website\n-- never queries horses directly. `published` lives only on dsls, so the site\n-- reads dsls and joins outward; a direct from('horses') would leak unpublished\n-- and unregistered rows. scripts/assert-read-policies.sh fails the build if\n-- that stops being true.\n--\n-- THE GRANTS ARE NOT OPTIONAL, and this was found the hard way. Supabase\n-- configures default privileges on schema public twice: once for\n-- `supabase_admin` and once for `postgres`. The `postgres` set grants anon and\n-- authenticated only `Dxtm` — truncate, references, trigger, maintain. It does\n-- NOT grant `r`. Every table in this series was created by `postgres`, so an anon\n-- read fails with 42501 \\"permission denied for table dsls\\" before a policy is\n-- ever consulted. A policy with no grant is inert.\n--\n-- So the grant is part of making the ruling real, not a separate concern. The\n-- four public tables go to anon as well as authenticated. accounts and sales go\n-- to authenticated only: no visitor path reads them, and a logged-out reader has\n-- no rows to see under either policy, so granting anon would buy nothing and\n-- rely on the policy alone for a surface nothing calls.\n--\n-- This file still adds policies and privileges only. The six tables enable row\n-- level security in their own migrations and that is not repeated here.\n\ngrant select on public.trainers to anon, authenticated","grant select on public.owners to anon, authenticated","grant select on public.horses to anon, authenticated","grant select on public.dsls to anon, authenticated","grant select on public.accounts to authenticated","grant select on public.sales to authenticated","create policy trainers_read_public\n  on public.trainers\n  for select\n  using (true)","create policy owners_read_public\n  on public.owners\n  for select\n  using (true)","create policy horses_read_public\n  on public.horses\n  for select\n  using (true)","create policy dsls_read_published\n  on public.dsls\n  for select\n  using (published = true)","create policy accounts_read_own\n  on public.accounts\n  for select\n  using (auth.uid() = id)","create policy sales_read_own\n  on public.sales\n  for select\n  using (auth.uid() = user_id)"}	website_read_policies
00010	{"-- 00010_payment_model_eligibility.sql\n-- PLAN.md step 7, `PLAN.md:72`. The payment-model rule at the database.\n--\n-- `upfront` is available for any term. A term of 5 months or less must use\n-- `upfront`, because the five-month initial payment already covers the whole\n-- term. A term of 6 months or more may use either model, defaulting to\n-- `subscription_float`.\n--\n-- The month count is inclusive of both the start month and the end month and\n-- mirrors `engine/src/lib/term.ts`. The same rule is enforced by the save gate\n-- (`checkCommercialTerms`) and by the compiler, so no door is open.\n--\n-- The migration refuses to apply if an existing row already violates the rule,\n-- so the table cannot be left in a state the trigger would refuse to reproduce.\n\ncreate or replace function public.dsl_term_months(term_start date, end_date date)\nreturns integer\nlanguage sql\nimmutable\nset search_path = ''\nas $$\n  select (\n    (extract(year from end_date) - extract(year from term_start)) * 12\n    + (extract(month from end_date) - extract(month from term_start))\n    + 1\n  )::integer\n$$","do $$\ndeclare\n  row record;\n  term_months integer;\nbegin\n  for row in select d.id, d.payment_model, d.term_start, d.end_date from public.dsls d loop\n    term_months := public.dsl_term_months(row.term_start, row.end_date);\n\n    if term_months < 1 then\n      raise exception 'dsl % has term_start % and end_date %, which is not one month or more',\n        row.id, row.term_start, row.end_date\n        using errcode = '23514';\n    end if;\n\n    if row.payment_model = 'subscription_float' and term_months <= 5 then\n      raise exception 'dsl % is a %-month subscription_float; a term of 5 months or less must use upfront',\n        row.id, term_months\n        using errcode = '23514';\n    end if;\n  end loop;\nend\n$$","create or replace function public.assert_payment_model_eligible()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  term_months integer;\nbegin\n  term_months := public.dsl_term_months(new.term_start, new.end_date);\n\n  if term_months < 1 then\n    raise exception 'dsl has term_start % and end_date %, which is not one month or more',\n      new.term_start, new.end_date\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model = 'subscription_float' and term_months <= 5 then\n    raise exception 'a %-month term must use upfront; subscription_float requires 6 months or more',\n      term_months\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create trigger dsls_payment_model_eligibility\n  before insert or update of payment_model, term_start, end_date on public.dsls\n  for each row\n  execute function public.assert_payment_model_eligible()"}	payment_model_eligibility
00011	{"-- 00011_term_month_boundaries.sql\n-- PLAN.md step 7, ruling of 2026-10-20. Tightens the term rule from 00010.\n--\n-- A legal term runs from the 1st of a month to the last day of a month, and it\n-- ends after it starts. The templates say the lease term is \\"counted in full\n-- calendar months\\" (`SA.template.md:32`), so a mid-month date is not a term.\n--\n-- 00010 counted year and month only, which accepted 20 March to 1 March as a\n-- one-month term. This migration replaces the helper and the trigger. The\n-- application gate mirrors the same rule in `engine/src/lib/term.ts`.\n--\n-- The migration refuses to apply if an existing row already breaks the rule.\n\ncreate or replace function public.dsl_term_months(term_start date, end_date date)\nreturns integer\nlanguage sql\nimmutable\nset search_path = ''\nas $$\n  with counted as (\n    select (\n      (extract(year from end_date) - extract(year from term_start)) * 12\n      + (extract(month from end_date) - extract(month from term_start))\n      + 1\n    )::integer as months\n  )\n  select case\n    when extract(day from term_start) <> 1 then null\n    when end_date <> (date_trunc('month', end_date) + interval '1 month' - interval '1 day')::date then null\n    when counted.months < 1 then null\n    else counted.months\n  end\n  from counted\n$$","do $$\ndeclare\n  row record;\n  term_months integer;\nbegin\n  for row in select d.id, d.payment_model, d.term_start, d.end_date from public.dsls d loop\n    term_months := public.dsl_term_months(row.term_start, row.end_date);\n\n    if term_months is null then\n      raise exception 'dsl % has term_start % and end_date %; a term starts on the 1st and ends on the last day of a month',\n        row.id, row.term_start, row.end_date\n        using errcode = '23514';\n    end if;\n\n    if row.payment_model = 'subscription_float' and term_months <= 5 then\n      raise exception 'dsl % is a %-month subscription_float; a term of 5 months or less must use upfront',\n        row.id, term_months\n        using errcode = '23514';\n    end if;\n  end loop;\nend\n$$","create or replace function public.assert_payment_model_eligible()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  term_months integer;\nbegin\n  term_months := public.dsl_term_months(new.term_start, new.end_date);\n\n  if term_months is null then\n    raise exception 'a term starts on the 1st and ends on the last day of a month, and the end must follow the start (received % to %)',\n      new.term_start, new.end_date\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model = 'subscription_float' and term_months <= 5 then\n    raise exception 'a %-month term must use upfront; subscription_float requires 6 months or more',\n      term_months\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","drop trigger if exists dsls_payment_model_eligibility on public.dsls","create trigger dsls_payment_model_eligibility\n  before insert or update of payment_model, term_start, end_date on public.dsls\n  for each row\n  execute function public.assert_payment_model_eligible()"}	term_month_boundaries
00012	{"-- 00012_accounts_signup.sql\n-- PLAN.md step 8 (`PLAN.md:24`, `:316`) and `00006_accounts.sql`.\n--\n-- Signup collects full name and creates the one `public.accounts` row from\n-- `auth.users` (`id`, `full_name`, `email`, `kyc_status = 'unverified'`).\n-- Checkout reads that row and never creates a second profile.\n\ncreate or replace function public.handle_auth_user_created()\nreturns trigger\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  resolved_name text;\nbegin\n  resolved_name := coalesce(\n    nullif(btrim(new.raw_user_meta_data->>'full_name'), ''),\n    nullif(btrim(new.raw_user_meta_data->>'name'), '')\n  );\n\n  if resolved_name is null then\n    raise exception 'signup requires full_name in user metadata'\n      using errcode = '23502';\n  end if;\n\n  if new.email is null or btrim(new.email) = '' then\n    raise exception 'signup requires email on auth.users'\n      using errcode = '23502';\n  end if;\n\n  insert into public.accounts (id, full_name, email, kyc_status)\n  values (new.id, resolved_name, btrim(new.email), 'unverified'::public.kyc_status)\n  on conflict (id) do update\n    set full_name = excluded.full_name,\n        email = excluded.email;\n\n  return new;\nend;\n$$","drop trigger if exists on_auth_user_created on auth.users","create trigger on_auth_user_created\n  after insert on auth.users\n  for each row\n  execute function public.handle_auth_user_created()"}	accounts_signup
00013	{"-- 00013_service_role_grants.sql\n-- The operator surface needs table privileges, not just RLS bypass.\n--\n-- Found 2026-10-23 by saving a horse through `/dsl/new` against the local\n-- stack: the save failed with `horses: permission denied for table horses`.\n--\n-- `service_role` has `rolbypassrls = true`, but bypassing row level security\n-- does not grant table privileges. Supabase configures default privileges on\n-- schema public for `postgres`, and that set grants service_role only\n-- `REFERENCES, TRIGGER, TRUNCATE` — the same shape that made anon reads fail\n-- with 42501 in 00009. No earlier migration granted the engine's role the\n-- four DML privileges, and every engine test runs against an in-memory store,\n-- so nothing executed a real write.\n--\n-- The engine is the operator surface and the webhook writer. It reads and\n-- writes all six tables. This grant is the whole of its permission; RLS still\n-- applies to anon and authenticated through their own policies.\n\ngrant select, insert, update, delete\n  on public.trainers,\n     public.owners,\n     public.horses,\n     public.dsls,\n     public.accounts,\n     public.sales\n  to service_role"}	service_role_grants
00014	{"-- 00014_dsl_commercial_nullable.sql\n-- DSL engine decision 2026-11-07.\n--\n-- A DSL is created with the horse, before the deal is done, so it can sit on\n-- the website as Coming Soon with no commercial terms. The commercial and\n-- term columns therefore become nullable, and completeness moves entirely\n-- into the `available` gate.\n--\n-- The operator is trusted to enter a valid stake. There is no cross-DSL 100%\n-- ceiling; only the within-DSL shape check and this readiness gate apply.\n--\n-- `dsl_term_months` is unchanged. `assert_payment_model_eligible` now returns\n-- early when the term is not yet set: a null term is a listing that has not\n-- been priced, not an illegal term.\n\nalter table public.dsls\n  alter column end_date drop not null,\n  alter column term_start drop not null,\n  alter column payment_model drop not null,\n  alter column close_style drop not null,\n  alter column wholesale_monthly_per_percent drop not null,\n  alter column listed_stake drop not null,\n  alter column min_stake drop not null,\n  alter column step drop not null,\n  alter column stake_remaining drop not null","create or replace function public.assert_payment_model_eligible()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  term_months integer;\nbegin\n  -- No term yet: the listing exists but has not been priced.\n  if new.term_start is null or new.end_date is null or new.payment_model is null then\n    return new;\n  end if;\n\n  term_months := public.dsl_term_months(new.term_start, new.end_date);\n\n  if term_months is null then\n    raise exception 'a term starts on the 1st and ends on the last day of a month, and the end must follow the start (received % to %)',\n      new.term_start, new.end_date\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model = 'subscription_float' and term_months <= 5 then\n    raise exception 'a %-month term must use upfront; subscription_float requires 6 months or more',\n      term_months\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","-- Refuse to apply if any existing available row would fail the tightened gate.\ndo $$\ndeclare\n  row record;\nbegin\n  for row in\n    select d.id\n      from public.dsls d\n      join public.horses h on h.id = d.horse_id\n      left join public.trainers t on t.id = h.trainer_id\n     where d.status = 'available'\n       and (\n         d.end_date is null\n         or d.term_start is null\n         or d.payment_model is null\n         or d.close_style is null\n         or d.wholesale_monthly_per_percent is null\n         or d.listed_stake is null\n         or d.min_stake is null\n         or d.step is null\n         or d.stake_remaining is null\n         or d.distribution_schedule is null\n         or btrim(d.distribution_schedule) = ''\n         or h.about_horse is null or btrim(h.about_horse) = ''\n         or h.racing_outlook_and_pedigree is null or btrim(h.racing_outlook_and_pedigree) = ''\n         or h.race_expectation is null or btrim(h.race_expectation) = ''\n         or t.bio is null or btrim(t.bio) = ''\n       )\n  loop\n    raise exception 'dsl % is available but is missing content the legal pack needs', row.id\n      using errcode = '23514';\n  end loop;\nend\n$$","create or replace function public.assert_dsl_available()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\n  horse_image_count integer;\n  horse_about text;\n  horse_outlook text;\n  horse_expectation text;\n  trainer_bio text;\nbegin\n  if new.status <> 'available' then\n    return new;\n  end if;\n\n  if not new.published then\n    raise exception 'dsl % cannot be available: published is false', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.investor_split is null then\n    raise exception 'dsl % cannot be available: investor_split is null', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.wholesale_monthly_per_percent is null\n     or new.wholesale_monthly_per_percent <= 0 then\n    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.end_date is null or new.term_start is null then\n    raise exception 'dsl % cannot be available: the term dates are not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model is null or new.close_style is null then\n    raise exception 'dsl % cannot be available: the payment model or close style is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.listed_stake is null or new.min_stake is null or new.step is null\n     or new.stake_remaining is null then\n    raise exception 'dsl % cannot be available: the stake shape is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.distribution_schedule is null\n     or btrim(new.distribution_schedule) = '' then\n    raise exception 'dsl % cannot be available: the distribution schedule is empty', new.id\n      using errcode = '23514';\n  end if;\n\n  select h.registered,\n         h.image_count,\n         h.about_horse,\n         h.racing_outlook_and_pedigree,\n         h.race_expectation,\n         t.bio\n    into horse_registered,\n         horse_image_count,\n         horse_about,\n         horse_outlook,\n         horse_expectation,\n         trainer_bio\n    from public.horses h\n    left join public.trainers t on t.id = h.trainer_id\n   where h.id = new.horse_id;\n\n  if horse_image_count is null then\n    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_registered is distinct from true then\n    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_image_count < 3 then\n    raise exception 'dsl % cannot be available: horse % has % image(s), three is the minimum',\n      new.id, new.horse_id, horse_image_count\n      using errcode = '23514';\n  end if;\n\n  if horse_about is null or btrim(horse_about) = ''\n     or horse_outlook is null or btrim(horse_outlook) = ''\n     or horse_expectation is null or btrim(horse_expectation) = '' then\n    raise exception 'dsl % cannot be available: horse % is missing one of the three soft-prose paragraphs',\n      new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if trainer_bio is null or btrim(trainer_bio) = '' then\n    raise exception 'dsl % cannot be available: the horse''s trainer has no bio', new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$"}	dsl_commercial_nullable
00015	{"-- 00015_owner_moves_to_dsl.sql\n-- DSL engine decision 2026-11-07.\n--\n-- A horse can have several owners, and each lists their own stake on their\n-- own terms. The owner is therefore a party to the deal, not an attribute of\n-- the horse. Trainer stays on the horse: a horse is physically with one\n-- trainer at a time, and a change follows every live DSL.\n--\n-- `owner_id` is nullable because a DSL can exist before its deal is done.\n-- The availability gate requires it, so a listing cannot be bought without\n-- an owner on the term sheet.\n\nalter table public.dsls\n  add column owner_id uuid references public.owners (id)","update public.dsls d\n   set owner_id = h.owner_id\n  from public.horses h\n where h.id = d.horse_id","alter table public.horses\n  drop column owner_id","create or replace function public.assert_dsl_available()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\n  horse_image_count integer;\n  horse_about text;\n  horse_outlook text;\n  horse_expectation text;\n  trainer_bio text;\nbegin\n  if new.status <> 'available' then\n    return new;\n  end if;\n\n  if not new.published then\n    raise exception 'dsl % cannot be available: published is false', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.owner_id is null then\n    raise exception 'dsl % cannot be available: no owner is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.investor_split is null then\n    raise exception 'dsl % cannot be available: investor_split is null', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.wholesale_monthly_per_percent is null\n     or new.wholesale_monthly_per_percent <= 0 then\n    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.end_date is null or new.term_start is null then\n    raise exception 'dsl % cannot be available: the term dates are not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model is null or new.close_style is null then\n    raise exception 'dsl % cannot be available: the payment model or close style is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.listed_stake is null or new.min_stake is null or new.step is null\n     or new.stake_remaining is null then\n    raise exception 'dsl % cannot be available: the stake shape is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.distribution_schedule is null\n     or btrim(new.distribution_schedule) = '' then\n    raise exception 'dsl % cannot be available: the distribution schedule is empty', new.id\n      using errcode = '23514';\n  end if;\n\n  select h.registered,\n         h.image_count,\n         h.about_horse,\n         h.racing_outlook_and_pedigree,\n         h.race_expectation,\n         t.bio\n    into horse_registered,\n         horse_image_count,\n         horse_about,\n         horse_outlook,\n         horse_expectation,\n         trainer_bio\n    from public.horses h\n    left join public.trainers t on t.id = h.trainer_id\n   where h.id = new.horse_id;\n\n  if horse_image_count is null then\n    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_registered is distinct from true then\n    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_image_count < 3 then\n    raise exception 'dsl % cannot be available: horse % has % image(s), three is the minimum',\n      new.id, new.horse_id, horse_image_count\n      using errcode = '23514';\n  end if;\n\n  if horse_about is null or btrim(horse_about) = ''\n     or horse_outlook is null or btrim(horse_outlook) = ''\n     or horse_expectation is null or btrim(horse_expectation) = '' then\n    raise exception 'dsl % cannot be available: horse % is missing one of the three soft-prose paragraphs',\n      new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if trainer_bio is null or btrim(trainer_bio) = '' then\n    raise exception 'dsl % cannot be available: the horse''s trainer has no bio', new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$"}	owner_moves_to_dsl
00016	{"-- 00016_checkout_sessions.sql\n-- B5: bind the quote to the delivered document.\n--\n-- One row per Checkout attempt, written before Stripe is called. It freezes\n-- everything the buyer was shown — the price, the stake, the executed date,\n-- and both compiled documents with their hashes — so the webhook reads a\n-- record instead of re-deriving one from live DSL state.\n--\n-- The row is also the handle the reservation in 00017 uses, and the amount\n-- reconciliation in B4 compares Stripe's `amount_total` against\n-- `amount_nzd` here.\n\ncreate table public.checkout_sessions (\n  id uuid primary key default gen_random_uuid(),\n  stripe_session_id text unique,\n  dsl_id uuid not null references public.dsls (id),\n  account_id uuid not null references public.accounts (id),\n  printed_name text not null,\n  email text not null,\n  horse_legal_name text not null,\n  stake numeric(5, 2) not null check (stake > 0),\n  amount_nzd numeric(10, 2) not null check (amount_nzd > 0),\n  executed_date date not null,\n  pds_markdown text not null,\n  sa_markdown text not null,\n  pds_hash text not null,\n  sa_hash text not null,\n  -- open       : created, Stripe may or may not exist yet\n  -- completed  : the webhook wrote the sale from this row\n  -- expired    : the hold lapsed; stock returned\n  -- released   : Checkout failed before Stripe returned a session\n  -- paid_unfulfilled : Stripe took the money but the sale was refused; a human must act\n  status text not null default 'open'\n    check (status in ('open', 'completed', 'expired', 'released', 'paid_unfulfilled')),\n  expires_at timestamptz not null,\n  created_at timestamptz not null default now(),\n  closed_at timestamptz\n)","create index checkout_sessions_open_by_dsl\n  on public.checkout_sessions (dsl_id)\n  where status = 'open'","create index checkout_sessions_open_by_expiry\n  on public.checkout_sessions (expires_at)\n  where status = 'open'","alter table public.checkout_sessions enable row level security","-- The sale now points at the document that was delivered, and records what\n-- Stripe actually charged, not what we think it should have charged.\nalter table public.sales\n  add column checkout_session_id uuid references public.checkout_sessions (id),\n  add column stripe_amount_total numeric(10, 2),\n  add column stripe_currency text"}	checkout_sessions
00017	{"-- 00017_checkout_reservations.sql\n-- B6: no oversell.\n--\n-- The stake is taken out of `dsls.stake_remaining` when Checkout opens, not\n-- when the webhook lands. That makes two concurrent buyers unable to buy the\n-- same last percent: the second conditional UPDATE finds no row.\n--\n-- The hold lapses after the TTL in `checkout_sessions.expires_at`. Expiry\n-- returns the stake, and runs from a cron and lazily on the next Checkout.\n-- The webhook's own decrement survives only as a backstop for a hold that\n-- expired while the buyer was on Stripe's page.\n\n-- 1. Reserve. One transaction: decrement, then insert the binding row that\n--    everything else addresses.\ncreate or replace function public.reserve_checkout_stake(\n  p_dsl_id uuid,\n  p_account_id uuid,\n  p_printed_name text,\n  p_email text,\n  p_horse_legal_name text,\n  p_stake numeric,\n  p_amount_nzd numeric,\n  p_executed_date date,\n  p_pds_markdown text,\n  p_sa_markdown text,\n  p_pds_hash text,\n  p_sa_hash text,\n  p_ttl_seconds integer default 300\n) returns public.checkout_sessions\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_remaining numeric(5, 2);\n  v_row public.checkout_sessions;\nbegin\n  update public.dsls\n     set stake_remaining = stake_remaining - p_stake\n   where id = p_dsl_id\n     and status = 'available'\n     and published\n     and stake_remaining >= p_stake\n  returning stake_remaining into v_remaining;\n\n  if not found then\n    raise exception 'no stake available on dsl %', p_dsl_id using errcode = '23514';\n  end if;\n\n  insert into public.checkout_sessions\n    (dsl_id, account_id, printed_name, email, horse_legal_name, stake, amount_nzd,\n     executed_date, pds_markdown, sa_markdown, pds_hash, sa_hash, expires_at)\n  values\n    (p_dsl_id, p_account_id, p_printed_name, p_email, p_horse_legal_name, p_stake,\n     p_amount_nzd, p_executed_date, p_pds_markdown, p_sa_markdown, p_pds_hash,\n     p_sa_hash, now() + make_interval(secs => greatest(p_ttl_seconds, 1)))\n  returning * into v_row;\n\n  return v_row;\nend;\n$$","-- 2. Release one hold. Returns 1 when this call released it, 0 when the row\n--    was already completed or expired — so a late call cannot double-credit.\ncreate or replace function public.release_checkout_stake(\n  p_checkout_id uuid,\n  p_terminal text default 'released'\n) returns integer\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_row public.checkout_sessions;\nbegin\n  if p_terminal not in ('released', 'expired') then\n    raise exception 'release_checkout_stake: % is not a releasing status', p_terminal\n      using errcode = '23514';\n  end if;\n\n  update public.checkout_sessions\n     set status = p_terminal, closed_at = now()\n   where id = p_checkout_id\n     and status = 'open'\n  returning * into v_row;\n\n  if v_row.id is null then\n    return 0;\n  end if;\n\n  update public.dsls\n     set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n   where id = v_row.dsl_id;\n\n  return 1;\nend;\n$$","-- 3. Expire every overdue hold. The cron and the lazy Checkout call both use\n--    this; both are safe to run concurrently because the UPDATE takes the\n--    row and the status check makes each hold releasable exactly once.\ncreate or replace function public.expire_checkout_stakes()\nreturns integer\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_row public.checkout_sessions;\n  v_count integer := 0;\nbegin\n  for v_row in\n    update public.checkout_sessions\n       set status = 'expired', closed_at = now()\n     where status = 'open'\n       and expires_at <= now()\n    returning *\n  loop\n    update public.dsls\n       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n     where id = v_row.dsl_id;\n    v_count := v_count + 1;\n  end loop;\n\n  return v_count;\nend;\n$$","-- 4. The webhook backstop: a conditional decrement for a hold that lapsed\n--    while the money still arrived. Returns the new `stake_remaining`, and\n--    raises when there is not enough left — never overdraws.\ncreate or replace function public.sell_stake_atomically(\n  p_dsl_id uuid,\n  p_stake numeric\n) returns numeric\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_remaining numeric(5, 2);\nbegin\n  update public.dsls\n     set stake_remaining = stake_remaining - p_stake,\n         status = case\n                    when stake_remaining - p_stake = 0 then 'fully_allocated'::public.status\n                    else status\n                  end\n   where id = p_dsl_id\n     and status = 'available'\n     and stake_remaining >= p_stake\n  returning stake_remaining into v_remaining;\n\n  if not found then\n    raise exception 'no stake available on dsl %', p_dsl_id using errcode = '23514';\n  end if;\n\n  return v_remaining;\nend;\n$$","-- Only the engine's service role runs these. They are SECURITY DEFINER, so\n-- the grant is the fence.\nrevoke execute on function public.reserve_checkout_stake(\n  uuid, uuid, text, text, text, numeric, numeric, date, text, text, text, text, integer\n) from public, anon, authenticated","revoke execute on function public.release_checkout_stake(uuid, text) from public, anon, authenticated","revoke execute on function public.expire_checkout_stakes() from public, anon, authenticated","revoke execute on function public.sell_stake_atomically(uuid, numeric) from public, anon, authenticated","grant execute on function public.reserve_checkout_stake(\n  uuid, uuid, text, text, text, numeric, numeric, date, text, text, text, text, integer\n) to service_role","grant execute on function public.release_checkout_stake(uuid, text) to service_role","grant execute on function public.expire_checkout_stakes() to service_role","grant execute on function public.sell_stake_atomically(uuid, numeric) to service_role"}	checkout_reservations
00018	{"-- 00018_checkout_hold_ten_minutes.sql\n-- The hold is ten minutes, not five (founder ruling, 2026-11-07).\n--\n-- Stripe Identity is a document photo plus liveness, and it is the step that\n-- does not fit in five minutes. A hold that lapses mid-verification is still\n-- recoverable — the webhook's backstop decrements atomically — but it takes a\n-- path nobody wants a real buyer on.\n--\n-- The default is removed rather than retuned: two sources for the hold is the\n-- same drift as two definitions of \\"ready\\". `openCheckoutSession` computes the\n-- TTL from `CHECKOUT_HOLD_SECONDS` and passes it in, so the caller must state\n-- the hold and cannot silently inherit a stale number.\n\n-- A default cannot be removed with `create or replace` (42P13), so the\n-- function is dropped and recreated. That drops its grants too; they are\n-- restored at the bottom of this file.\ndrop function public.reserve_checkout_stake(\n  uuid, uuid, text, text, text, numeric, numeric, date, text, text, text, text, integer\n)","create function public.reserve_checkout_stake(\n  p_dsl_id uuid,\n  p_account_id uuid,\n  p_printed_name text,\n  p_email text,\n  p_horse_legal_name text,\n  p_stake numeric,\n  p_amount_nzd numeric,\n  p_executed_date date,\n  p_pds_markdown text,\n  p_sa_markdown text,\n  p_pds_hash text,\n  p_sa_hash text,\n  p_ttl_seconds integer\n) returns public.checkout_sessions\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_remaining numeric(5, 2);\n  v_row public.checkout_sessions;\nbegin\n  if p_ttl_seconds is null or p_ttl_seconds <= 0 then\n    raise exception 'reserve_checkout_stake: p_ttl_seconds must be positive'\n      using errcode = '23514';\n  end if;\n\n  update public.dsls\n     set stake_remaining = stake_remaining - p_stake\n   where id = p_dsl_id\n     and status = 'available'\n     and published\n     and stake_remaining >= p_stake\n  returning stake_remaining into v_remaining;\n\n  if not found then\n    raise exception 'no stake available on dsl %', p_dsl_id using errcode = '23514';\n  end if;\n\n  insert into public.checkout_sessions\n    (dsl_id, account_id, printed_name, email, horse_legal_name, stake, amount_nzd,\n     executed_date, pds_markdown, sa_markdown, pds_hash, sa_hash, expires_at)\n  values\n    (p_dsl_id, p_account_id, p_printed_name, p_email, p_horse_legal_name, p_stake,\n     p_amount_nzd, p_executed_date, p_pds_markdown, p_sa_markdown, p_pds_hash,\n     p_sa_hash, now() + make_interval(secs => p_ttl_seconds))\n  returning * into v_row;\n\n  return v_row;\nend;\n$$","revoke execute on function public.reserve_checkout_stake(\n  uuid, uuid, text, text, text, numeric, numeric, date, text, text, text, text, integer\n) from public, anon, authenticated","grant execute on function public.reserve_checkout_stake(\n  uuid, uuid, text, text, text, numeric, numeric, date, text, text, text, text, integer\n) to service_role"}	checkout_hold_ten_minutes
00019	{"-- 00019_trainer_owner_profiles.sql\n-- DSL side quest U3 (2026-11-09). Confirmed ruling: trainer/owner gain three\n-- sections plus socials plus links. Fixed display order:\n--   Profile → Achievements → Other → Social → Links.\n--\n-- Optional everywhere: readiness and the legal templates are untouched. This\n-- is an admin-only private store; nothing here is projected to the public site.\n--\n-- `links` is a jsonb array of { \\"label\\": text, \\"url\\": text }.\n\nalter table public.trainers\n  add column achievements text,\n  add column other text,\n  add column x_url text,\n  add column facebook_url text,\n  add column instagram_url text,\n  add column links jsonb not null default '[]'::jsonb","alter table public.owners\n  add column achievements text,\n  add column other text,\n  add column x_url text,\n  add column facebook_url text,\n  add column instagram_url text,\n  add column links jsonb not null default '[]'::jsonb","comment on column public.trainers.achievements is 'Trainer achievements, plain text (U3).'","comment on column public.trainers.other is 'Trainer other profile notes, plain text (U3).'","comment on column public.trainers.links is 'Extra links as a jsonb array of {label,url} (U3).'","comment on column public.owners.achievements is 'Owner achievements, plain text (U3).'","comment on column public.owners.other is 'Owner other profile notes, plain text (U3).'","comment on column public.owners.links is 'Extra links as a jsonb array of {label,url} (U3).'"}	trainer_owner_profiles
00020	{"-- 00020_barn_name.sql\n-- The barn name: the horse's unofficial stable nickname (Nellie, Mulan, Coco).\n--\n-- Law: engine/SSOT/doc/HORSE-IDENTITY-NAMING-LAW.md §1–§4, locked 2026-09-16.\n-- It is a display name only: never a folder, never a slug, never an asset path,\n-- never a join key. It is null when the horse has no real nickname, and it is\n-- never derived from the official name or set equal to it.\n--\n-- Nothing else changes: no index, no uniqueness, no backfill. Optional by\n-- design, so readiness and the legal templates are untouched.\n\nalter table public.horses\n  add column barn_name text","comment on column public.horses.barn_name is\n  'Unofficial stable nickname (law §4). Display only; null when there is none. Never a slug or key.'"}	barn_name
00021	{"-- 00021_parties_and_hardening.sql\n-- Chunk 2 (2026-11-10). One profile with roles, and the engine rules in SQL.\n--\n-- Ruling 10: a real-world person or company is one `parties` row. Roles are\n-- relationships on `party_roles`, never permissions (ruling 22). The DSL is\n-- the only place a deal links a horse, a trainer and an owner.\n--\n-- Ruling 11: Records author entities; the DSL attaches ids and writes `dsls`\n-- only. This migration copies every trainer and owner into `parties` with the\n-- matching role, re-points the DSL foreign keys, and drops the old tables.\n\ncreate table public.parties (\n  id uuid primary key default gen_random_uuid(),\n  display_name text not null,\n  company text,\n  contact text,\n  location text,\n  website text,\n  bio text,\n  achievements text,\n  other text,\n  x_url text,\n  facebook_url text,\n  instagram_url text,\n  links jsonb not null default '[]'::jsonb\n)","create table public.party_roles (\n  party_id uuid not null references public.parties (id) on delete restrict,\n  role text not null,\n  primary key (party_id, role)\n)","alter table public.parties enable row level security","alter table public.party_roles enable row level security","grant select, insert, update, delete on public.parties to service_role","grant select, insert, update, delete on public.party_roles to service_role","comment on table public.parties is 'One profile per real-world person or company (ruling 10).'","comment on table public.party_roles is 'Relationships, not permissions (ruling 22).'","comment on column public.parties.bio is 'Trainer bio / owner profile — one shared prose field.'","-- Map the old ids to fresh party ids so a collision across the two old tables\n-- cannot merge two people.\ncreate temporary table trainer_map as\n  select id as old_id, gen_random_uuid() as new_id from public.trainers","create temporary table owner_map as\n  select id as old_id, gen_random_uuid() as new_id from public.owners","insert into public.parties\n  (id, display_name, company, location, website, bio, achievements, other,\n   x_url, facebook_url, instagram_url, links)\nselect m.new_id, t.name, t.stable, t.location, t.website, t.bio,\n       t.achievements, t.other, t.x_url, t.facebook_url, t.instagram_url, t.links\n  from public.trainers t\n  join trainer_map m on m.old_id = t.id","insert into public.party_roles (party_id, role)\nselect new_id, 'trainer' from trainer_map","insert into public.parties\n  (id, display_name, contact, website, bio, achievements, other,\n   x_url, facebook_url, instagram_url, links)\nselect m.new_id, o.entity, o.contact, o.website, o.profile,\n       o.achievements, o.other, o.x_url, o.facebook_url, o.instagram_url, o.links\n  from public.owners o\n  join owner_map m on m.old_id = o.id","insert into public.party_roles (party_id, role)\nselect new_id, 'owner' from owner_map","-- The DSL carries the trainer too; a horse no longer stores one.\nalter table public.dsls add column trainer_id uuid references public.parties (id)","update public.dsls d\n   set trainer_id = m.new_id\n  from public.horses h\n  join trainer_map m on m.old_id = h.trainer_id\n where h.id = d.horse_id","-- The owner FK still points at `owners`; drop it before re-pointing the ids.\nalter table public.dsls drop constraint dsls_owner_id_fkey","update public.dsls d\n   set owner_id = m.new_id\n  from owner_map m\n where m.old_id = d.owner_id","alter table public.dsls\n  add constraint dsls_owner_id_fkey foreign key (owner_id) references public.parties (id)","alter table public.horses drop column trainer_id","drop table public.trainers","drop table public.owners","drop table trainer_map","drop table owner_map","-- The three narrative approval columns. The sign-off is a record, not a lock\n-- (ruling 14); Available requires all four PDS soft slots approved.\nalter table public.dsls\n  add column narrative_signoff jsonb,\n  add column narrative_approved_at timestamptz,\n  add column narrative_approved_hash text","comment on column public.dsls.narrative_signoff is\n  'Four PDS soft slots, each approved: horse.about_horse, horse.racing_outlook_and_pedigree, horse.race_expectation, trainer.bio.'","-- ---------------------------------------------------------------------------\n-- H2: status is a machine. This trigger and `checkStatusTransition` in\n-- `engine/src/lib/dsl.ts` must agree, pair for pair.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.assert_dsl_status_transition()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\nbegin\n  if tg_op = 'INSERT' then\n    if new.status not in ('coming_soon', 'available') then\n      raise exception 'dsl % cannot start at %: the initial status is coming_soon or available',\n        new.id, new.status\n        using errcode = '23514';\n    end if;\n  elsif new.status <> old.status then\n    if not (\n      (old.status = 'coming_soon'    and new.status = 'available')\n      or (old.status = 'available'   and new.status = 'fully_allocated')\n      or (old.status = 'available'   and new.status = 'coming_soon')\n      or (old.status = 'fully_allocated' and new.status = 'completed')\n      or (old.status = 'available'   and new.status = 'completed')\n    ) then\n      raise exception 'dsl % cannot move from % to %', new.id, old.status, new.status\n        using errcode = '23514';\n    end if;\n  end if;\n\n  select h.registered into horse_registered\n    from public.horses h\n   where h.id = new.horse_id;\n\n  if horse_registered is distinct from true and new.status <> 'coming_soon' then\n    raise exception 'dsl % cannot sit at %: horse % is not registered', new.id, new.status, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create trigger dsls_status_transition\n  before insert or update of status on public.dsls\n  for each row\n  execute function public.assert_dsl_status_transition()","-- ---------------------------------------------------------------------------\n-- A DSL write is refused unless the party holds the role the column names.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.assert_dsl_party_roles()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  if new.owner_id is not null and not exists (\n    select 1 from public.party_roles r\n     where r.party_id = new.owner_id and r.role = 'owner'\n  ) then\n    raise exception 'dsl % cannot attach party %: it does not hold the owner role',\n      new.id, new.owner_id\n      using errcode = '23514';\n  end if;\n\n  if new.trainer_id is not null and not exists (\n    select 1 from public.party_roles r\n     where r.party_id = new.trainer_id and r.role = 'trainer'\n  ) then\n    raise exception 'dsl % cannot attach party %: it does not hold the trainer role',\n      new.id, new.trainer_id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create trigger dsls_party_roles\n  before insert or update of owner_id, trainer_id on public.dsls\n  for each row\n  execute function public.assert_dsl_party_roles()","-- ---------------------------------------------------------------------------\n-- H3: readiness cannot be cheated from any of the four referenced tables.\n-- Non-empty edits flow (ruling 16); only blanking a required field, or an\n-- untick a live DSL depends on, is refused.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.assert_party_editable()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  is_trainer boolean;\n  is_owner boolean;\nbegin\n  select exists (select 1 from public.party_roles r where r.party_id = new.id and r.role = 'trainer')\n    into is_trainer;\n  select exists (select 1 from public.party_roles r where r.party_id = new.id and r.role = 'owner')\n    into is_owner;\n\n  -- Ruling 16: non-empty edits flow; only *blanking* a required field is\n  -- refused. The comparison is against OLD, so a field that was already empty\n  -- does not block an unrelated edit.\n  if is_trainer and (\n       (btrim(coalesce(old.display_name, '')) <> '' and btrim(coalesce(new.display_name, '')) = '')\n       or (btrim(coalesce(old.company, '')) <> '' and btrim(coalesce(new.company, '')) = '')\n       or (btrim(coalesce(old.location, '')) <> '' and btrim(coalesce(new.location, '')) = '')\n       or (btrim(coalesce(old.bio, '')) <> '' and btrim(coalesce(new.bio, '')) = '')\n     ) and exists (\n       select 1 from public.dsls d\n        where d.trainer_id = new.id and d.status = 'available'\n     ) then\n    raise exception 'party % cannot blank a required trainer field while an Available DSL depends on it',\n      new.id\n      using errcode = '23514';\n  end if;\n\n  if is_owner and (\n       (btrim(coalesce(old.display_name, '')) <> '' and btrim(coalesce(new.display_name, '')) = '')\n       or (btrim(coalesce(old.contact, '')) <> '' and btrim(coalesce(new.contact, '')) = '')\n     ) and exists (\n       select 1 from public.dsls d\n        where d.owner_id = new.id and d.status = 'available'\n     ) then\n    raise exception 'party % cannot blank a required owner field while an Available DSL depends on it',\n      new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create trigger parties_readiness_guard\n  before update on public.parties\n  for each row\n  execute function public.assert_party_editable()","create or replace function public.assert_party_role_removal()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  if old.role = 'trainer' and exists (\n    select 1 from public.dsls d\n     where d.trainer_id = old.party_id and d.status <> 'completed'\n  ) then\n    raise exception 'role trainer cannot be removed from party %: a live DSL depends on it',\n      old.party_id\n      using errcode = '23514';\n  end if;\n\n  if old.role = 'owner' and exists (\n    select 1 from public.dsls d\n     where d.owner_id = old.party_id and d.status <> 'completed'\n  ) then\n    raise exception 'role owner cannot be removed from party %: a live DSL depends on it',\n      old.party_id\n      using errcode = '23514';\n  end if;\n\n  return old;\nend;\n$$","create trigger party_roles_removal_guard\n  before delete on public.party_roles\n  for each row\n  execute function public.assert_party_role_removal()","create or replace function public.assert_horse_editable()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  if (\n       new.registered is distinct from true\n       or new.image_count < 3\n       or btrim(coalesce(new.about_horse, '')) = ''\n       or btrim(coalesce(new.racing_outlook_and_pedigree, '')) = ''\n       or btrim(coalesce(new.race_expectation, '')) = ''\n     ) and exists (\n       select 1 from public.dsls d\n        where d.horse_id = new.id and d.status = 'available'\n     ) then\n    raise exception 'horse % cannot lose a required field while an Available DSL depends on it',\n      new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create trigger horses_readiness_guard\n  before update on public.horses\n  for each row\n  execute function public.assert_horse_editable()","-- ---------------------------------------------------------------------------\n-- The Available gate, re-based on parties and extended with the narrative\n-- sign-off. A trainer is now required exactly as an owner is.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.assert_dsl_available()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\n  horse_image_count integer;\n  horse_about text;\n  horse_outlook text;\n  horse_expectation text;\n  trainer_bio text;\nbegin\n  if new.status <> 'available' then\n    return new;\n  end if;\n\n  if not new.published then\n    raise exception 'dsl % cannot be available: published is false', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.owner_id is null then\n    raise exception 'dsl % cannot be available: no owner is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.trainer_id is null then\n    raise exception 'dsl % cannot be available: no trainer is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.investor_split is null then\n    raise exception 'dsl % cannot be available: investor_split is null', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.wholesale_monthly_per_percent is null\n     or new.wholesale_monthly_per_percent <= 0 then\n    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.end_date is null or new.term_start is null then\n    raise exception 'dsl % cannot be available: the term dates are not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model is null or new.close_style is null then\n    raise exception 'dsl % cannot be available: the payment model or close style is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.listed_stake is null or new.min_stake is null or new.step is null\n     or new.stake_remaining is null then\n    raise exception 'dsl % cannot be available: the stake shape is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.distribution_schedule is null\n     or btrim(new.distribution_schedule) = '' then\n    raise exception 'dsl % cannot be available: the distribution schedule is empty', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.narrative_signoff is null\n     or new.narrative_signoff -> 'horse.about_horse' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'horse.racing_outlook_and_pedigree' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'horse.race_expectation' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'trainer.bio' is distinct from 'true'::jsonb\n     or new.narrative_approved_at is null\n     or btrim(coalesce(new.narrative_approved_hash, '')) = '' then\n    raise exception 'dsl % cannot be available: the narrative is not fully approved', new.id\n      using errcode = '23514';\n  end if;\n\n  select h.registered,\n         h.image_count,\n         h.about_horse,\n         h.racing_outlook_and_pedigree,\n         h.race_expectation,\n         p.bio\n    into horse_registered,\n         horse_image_count,\n         horse_about,\n         horse_outlook,\n         horse_expectation,\n         trainer_bio\n    from public.horses h\n    left join public.parties p on p.id = new.trainer_id\n   where h.id = new.horse_id;\n\n  if horse_image_count is null then\n    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_registered is distinct from true then\n    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_image_count < 3 then\n    raise exception 'dsl % cannot be available: horse % has % image(s), three is the minimum',\n      new.id, new.horse_id, horse_image_count\n      using errcode = '23514';\n  end if;\n\n  if horse_about is null or btrim(horse_about) = ''\n     or horse_outlook is null or btrim(horse_outlook) = ''\n     or horse_expectation is null or btrim(horse_expectation) = '' then\n    raise exception 'dsl % cannot be available: horse % is missing one of the three soft-prose paragraphs',\n      new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if trainer_bio is null or btrim(trainer_bio) = '' then\n    raise exception 'dsl % cannot be available: the horse''s trainer has no bio', new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$"}	parties_and_hardening
00022	{"-- 00022_deal_assembly.sql\n-- Chunk 3 (2026-11-10). Deal-local soft content, the narrative fallback in SQL,\n-- the dateless-draft rule, and the Available gate re-based on resolved text.\n--\n-- Ruling 23: a horse may hold several dated terms. It may hold exactly one\n-- dateless draft, because a draft has no expiry and a second one would be the\n-- same deal entered twice. Dated terms stay unlimited.\n--\n-- U14: Records owns the base text. A deal may override the three horse slots;\n-- the trainer bio always resolves from the party. `public.resolve_narrative()`\n-- is the SQL twin of `resolveNarrative()` in `engine/src/lib/narrative.ts`;\n-- `just check:db` proves the two agree on one fixture set.\n\n-- ---------------------------------------------------------------------------\n-- The three nullable override columns and their warning metadata.\n-- ---------------------------------------------------------------------------\n\nalter table public.dsls\n  add column narrative_about_horse text,\n  add column narrative_racing_outlook text,\n  add column narrative_race_expectation text,\n  add column narrative_override_meta jsonb","comment on column public.dsls.narrative_about_horse is\n  'Deal-local override of horses.about_horse. Null/blank reads through from Records.'","comment on column public.dsls.narrative_racing_outlook is\n  'Deal-local override of horses.racing_outlook_and_pedigree. Null/blank reads through.'","comment on column public.dsls.narrative_race_expectation is\n  'Deal-local override of horses.race_expectation. Null/blank reads through.'","comment on column public.dsls.narrative_override_meta is\n  'Per horse slot: { sourceHash, dismissedHash }. Keys are a subset of the three override slots.'","-- Keys are a subset of the three override slots. jsonb `-` removes a key, so\n-- removing all three legal keys leaves the empty object only when no other key\n-- was present. A non-object fails the typeof test.\nalter table public.dsls\n  add constraint dsls_narrative_override_meta_shape check (\n    narrative_override_meta is null\n    or (\n      jsonb_typeof(narrative_override_meta) = 'object'\n      and narrative_override_meta\n            - 'horse.about_horse'\n            - 'horse.racing_outlook_and_pedigree'\n            - 'horse.race_expectation'\n          = '{}'::jsonb\n    )\n  )","-- ---------------------------------------------------------------------------\n-- Ruling 23: one dateless draft per horse. A dated term stays unlimited.\n-- ---------------------------------------------------------------------------\n\ncreate unique index dsls_one_dateless_draft_per_horse\n  on public.dsls (horse_id)\n  where end_date is null","-- ---------------------------------------------------------------------------\n-- A role is one of the two records roles.\n-- ---------------------------------------------------------------------------\n\nalter table public.party_roles\n  add constraint party_roles_role_check check (role in ('trainer', 'owner'))","-- ---------------------------------------------------------------------------\n-- The fallback, in SQL. Trim, then treat blank as absent.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.narrative_trim(value text)\nreturns text\nlanguage sql\nimmutable\nset search_path = ''\nas $$\n  select nullif(\n    regexp_replace(coalesce(value, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g'),\n    ''\n  );\n$$","comment on function public.narrative_trim(text) is\n  'Trim, then a blank string is null. The SQL twin of present() in narrative.ts.'","/**\n * Resolve the four soft slots for one deal. The return shape mirrors\n * `ResolvedNarrative` in TypeScript:\n *\n *   {\n *     \\"horse.about_horse\\":               { \\"text\\": ..., \\"overridden\\": false },\n *     \\"horse.racing_outlook_and_pedigree\\": { \\"text\\": ..., \\"overridden\\": false },\n *     \\"horse.race_expectation\\":          { \\"text\\": ..., \\"overridden\\": false },\n *     \\"trainer.bio\\":                     { \\"text\\": ..., \\"overridden\\": false }\n *   }\n *\n * The trainer bio is never overridden. A missing dsl or party is not an error:\n * it means the fallback is all there is.\n */\ncreate or replace function public.resolve_narrative(\n  p_horse_id uuid,\n  p_dsl_id uuid default null,\n  p_party_id uuid default null\n)\nreturns jsonb\nlanguage sql\nstable\nset search_path = ''\nas $$\n  select jsonb_build_object(\n    'horse.about_horse', jsonb_build_object(\n      'text', coalesce(\n        public.narrative_trim(\n          (select d.narrative_about_horse from public.dsls d where d.id = p_dsl_id)\n        ),\n        public.narrative_trim(\n          (select h.about_horse from public.horses h where h.id = p_horse_id)\n        )\n      ),\n      'overridden', public.narrative_trim(\n        (select d.narrative_about_horse from public.dsls d where d.id = p_dsl_id)\n      ) is not null\n    ),\n    'horse.racing_outlook_and_pedigree', jsonb_build_object(\n      'text', coalesce(\n        public.narrative_trim(\n          (select d.narrative_racing_outlook from public.dsls d where d.id = p_dsl_id)\n        ),\n        public.narrative_trim(\n          (select h.racing_outlook_and_pedigree from public.horses h where h.id = p_horse_id)\n        )\n      ),\n      'overridden', public.narrative_trim(\n        (select d.narrative_racing_outlook from public.dsls d where d.id = p_dsl_id)\n      ) is not null\n    ),\n    'horse.race_expectation', jsonb_build_object(\n      'text', coalesce(\n        public.narrative_trim(\n          (select d.narrative_race_expectation from public.dsls d where d.id = p_dsl_id)\n        ),\n        public.narrative_trim(\n          (select h.race_expectation from public.horses h where h.id = p_horse_id)\n        )\n      ),\n      'overridden', public.narrative_trim(\n        (select d.narrative_race_expectation from public.dsls d where d.id = p_dsl_id)\n      ) is not null\n    ),\n    'trainer.bio', jsonb_build_object(\n      'text', public.narrative_trim(\n        (select p.bio from public.parties p where p.id = p_party_id)\n      ),\n      'overridden', false\n    )\n  );\n$$","comment on function public.resolve_narrative(uuid, uuid, uuid) is\n  'The four soft slots, resolved with deal-local overrides. TS twin: resolveNarrative().'","-- ---------------------------------------------------------------------------\n-- The Available gate, re-based on the resolved text and requiring the expiry\n-- only. A start is stamped at sale time (chunk 4).\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.assert_dsl_available()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\n  horse_image_count integer;\n  resolved jsonb;\nbegin\n  if new.status <> 'available' then\n    return new;\n  end if;\n\n  if not new.published then\n    raise exception 'dsl % cannot be available: published is false', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.owner_id is null then\n    raise exception 'dsl % cannot be available: no owner is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.trainer_id is null then\n    raise exception 'dsl % cannot be available: no trainer is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.investor_split is null then\n    raise exception 'dsl % cannot be available: investor_split is null', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.wholesale_monthly_per_percent is null\n     or new.wholesale_monthly_per_percent <= 0 then\n    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id\n      using errcode = '23514';\n  end if;\n\n  -- Chunk 3: the expiry is required; the start is stamped at the sale.\n  if new.end_date is null then\n    raise exception 'dsl % cannot be available: the expiry is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model is null or new.close_style is null then\n    raise exception 'dsl % cannot be available: the payment model or close style is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.listed_stake is null or new.min_stake is null or new.step is null\n     or new.stake_remaining is null then\n    raise exception 'dsl % cannot be available: the stake shape is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.distribution_schedule is null\n     or btrim(new.distribution_schedule) = '' then\n    raise exception 'dsl % cannot be available: the distribution schedule is empty', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.narrative_signoff is null\n     or new.narrative_signoff -> 'horse.about_horse' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'horse.racing_outlook_and_pedigree' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'horse.race_expectation' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'trainer.bio' is distinct from 'true'::jsonb\n     or new.narrative_approved_at is null\n     or btrim(coalesce(new.narrative_approved_hash, '')) = '' then\n    raise exception 'dsl % cannot be available: the narrative is not fully approved', new.id\n      using errcode = '23514';\n  end if;\n\n  select h.registered, h.image_count\n    into horse_registered, horse_image_count\n    from public.horses h\n   where h.id = new.horse_id;\n\n  if horse_image_count is null then\n    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_registered is distinct from true then\n    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_image_count < 3 then\n    raise exception 'dsl % cannot be available: horse % has % image(s), three is the minimum',\n      new.id, new.horse_id, horse_image_count\n      using errcode = '23514';\n  end if;\n\n  -- The four soft slots are judged on what the deal will print: a deal-local\n  -- override counts, and an untouched slot reads through from Records.\n  resolved := public.resolve_narrative(new.horse_id, new.id, new.trainer_id);\n\n  if resolved -> 'horse.about_horse' ->> 'text' is null\n     or resolved -> 'horse.racing_outlook_and_pedigree' ->> 'text' is null\n     or resolved -> 'horse.race_expectation' ->> 'text' is null then\n    raise exception 'dsl % cannot be available: the horse narrative is missing one of the three resolved paragraphs',\n      new.id\n      using errcode = '23514';\n  end if;\n\n  if resolved -> 'trainer.bio' ->> 'text' is null then\n    raise exception 'dsl % cannot be available: the horse''s trainer has no bio', new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$"}	deal_assembly
00023	{"-- 00023_images_never_block.sql\n-- Ruling 26 (2026-11-10): images never block a listing.\n--\n-- An image is marketing, not a legal precondition: the PDS and SA carry no\n-- image. The public site shows a templated \\"images coming soon\\" when the\n-- folder is empty, and real images flow through as they are added on Records.\n--\n-- Both gates lose their image clause; nothing else about them changes.\n-- H6 (sales append-only) moves to 00024.\n\ncreate or replace function public.assert_dsl_available()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\ndeclare\n  horse_registered boolean;\n  resolved jsonb;\nbegin\n  if new.status <> 'available' then\n    return new;\n  end if;\n\n  if not new.published then\n    raise exception 'dsl % cannot be available: published is false', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.owner_id is null then\n    raise exception 'dsl % cannot be available: no owner is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.trainer_id is null then\n    raise exception 'dsl % cannot be available: no trainer is attached to the term sheet', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.investor_split is null then\n    raise exception 'dsl % cannot be available: investor_split is null', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.wholesale_monthly_per_percent is null\n     or new.wholesale_monthly_per_percent <= 0 then\n    raise exception 'dsl % cannot be available: wholesale_monthly_per_percent is not above zero', new.id\n      using errcode = '23514';\n  end if;\n\n  -- Chunk 3: the expiry is required; the start is stamped at the sale.\n  if new.end_date is null then\n    raise exception 'dsl % cannot be available: the expiry is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.payment_model is null or new.close_style is null then\n    raise exception 'dsl % cannot be available: the payment model or close style is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.listed_stake is null or new.min_stake is null or new.step is null\n     or new.stake_remaining is null then\n    raise exception 'dsl % cannot be available: the stake shape is not set', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.distribution_schedule is null\n     or btrim(new.distribution_schedule) = '' then\n    raise exception 'dsl % cannot be available: the distribution schedule is empty', new.id\n      using errcode = '23514';\n  end if;\n\n  if new.narrative_signoff is null\n     or new.narrative_signoff -> 'horse.about_horse' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'horse.racing_outlook_and_pedigree' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'horse.race_expectation' is distinct from 'true'::jsonb\n     or new.narrative_signoff -> 'trainer.bio' is distinct from 'true'::jsonb\n     or new.narrative_approved_at is null\n     or btrim(coalesce(new.narrative_approved_hash, '')) = '' then\n    raise exception 'dsl % cannot be available: the narrative is not fully approved', new.id\n      using errcode = '23514';\n  end if;\n\n  select h.registered\n    into horse_registered\n    from public.horses h\n   where h.id = new.horse_id;\n\n  if horse_registered is null then\n    raise exception 'dsl % cannot be available: horse % does not exist', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  if horse_registered is distinct from true then\n    raise exception 'dsl % cannot be available: horse % is not registered', new.id, new.horse_id\n      using errcode = '23514';\n  end if;\n\n  -- The four soft slots are judged on what the deal will print: a deal-local\n  -- override counts, and an untouched slot reads through from Records.\n  resolved := public.resolve_narrative(new.horse_id, new.id, new.trainer_id);\n\n  if resolved -> 'horse.about_horse' ->> 'text' is null\n     or resolved -> 'horse.racing_outlook_and_pedigree' ->> 'text' is null\n     or resolved -> 'horse.race_expectation' ->> 'text' is null then\n    raise exception 'dsl % cannot be available: the horse narrative is missing one of the three resolved paragraphs',\n      new.id\n      using errcode = '23514';\n  end if;\n\n  if resolved -> 'trainer.bio' ->> 'text' is null then\n    raise exception 'dsl % cannot be available: the horse''s trainer has no bio', new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create or replace function public.assert_horse_editable()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  if (\n       new.registered is distinct from true\n       or btrim(coalesce(new.about_horse, '')) = ''\n       or btrim(coalesce(new.racing_outlook_and_pedigree, '')) = ''\n       or btrim(coalesce(new.race_expectation, '')) = ''\n     ) and exists (\n       select 1 from public.dsls d\n        where d.horse_id = new.id and d.status = 'available'\n     ) then\n    raise exception 'horse % cannot lose a required field while an Available DSL depends on it',\n      new.id\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$"}	images_never_block
00024	{"-- 00024_ledger.sql\n-- Rules: R-SALE-01..06, R-ALLOC-01, R-ALLOC-03, R-TERM-01, R-TERM-02, R-UNIT-01.\n--\n-- Chunk 4, Phase A. The ledger reads a frozen snapshot; the sale is written\n-- once, atomically, and can never be edited or removed.\n--\n-- Four things land here:\n--\n--   U18  `sales` stores the executed terms. A later edit to the DSL cannot\n--        change what an investor bought.\n--   U19  `dsls` gains the manual close columns.\n--   U20  `checkout_sessions.stake_returned_at` says whether a hold's stake is\n--        still out of the listing. Null means still held; set means release\n--        or expiry put it back.\n--   H6   `record_sale_atomically` writes the sale and claims the hold in one\n--        transaction, and `sales` refuses UPDATE, DELETE and TRUNCATE.\n--\n-- U21 (sale-time start and remaining-month pricing) is implemented in\n-- `engine/src/lib/purchase.ts`; the function below derives the same start,\n-- month count and effective model from the stored facts, because the\n-- snapshot must not depend on a caller's arithmetic.\n\n-- ---------------------------------------------------------------------------\n-- U18: the sale snapshot.\n--\n-- The columns are nullable because Phase A ships before the webhook calls\n-- `record_sale_atomically`. The all-or-nothing check refuses a half-written\n-- snapshot, and a legacy row (every column null) still passes. Phase B's\n-- writer always fills all fifteen.\n-- ---------------------------------------------------------------------------\n\nalter table public.sales\n  add column wholesale_monthly_per_percent numeric(10, 2),\n  add column retail_monthly_per_percent numeric(10, 2),\n  add column investor_split numeric(5, 2),\n  add column listed_stake numeric(5, 2),\n  add column min_stake numeric(5, 2),\n  add column step numeric(5, 2),\n  add column end_date date,\n  add column payment_model_at_sale public.payment_model,\n  add column close_style public.close_style,\n  add column distribution_schedule text,\n  add column term_start date,\n  add column term_end date,\n  add column term_months integer,\n  add column trainer_id uuid references public.parties (id),\n  add column owner_id uuid references public.parties (id)","alter table public.sales\n  add constraint sales_snapshot_all_or_nothing check (\n    num_nonnulls(\n      wholesale_monthly_per_percent, retail_monthly_per_percent, investor_split,\n      listed_stake, min_stake, step, end_date, payment_model_at_sale,\n      close_style, distribution_schedule, term_start, term_end, term_months,\n      trainer_id, owner_id\n    ) in (0, 15)\n  )","alter table public.sales\n  add constraint sales_term_shape check (\n    term_start is null\n    or (term_start = date_trunc('month', term_start)::date\n        and term_end is not null\n        and term_months >= 1)\n  )","comment on column public.sales.payment_model_at_sale is\n  'The model actually charged: upfront when the listing is upfront or 5 months or less remained at sale (ruling 25).'","comment on column public.sales.term_start is\n  'First day of the calendar month the investor bought in. The listing itself carries no start.'","comment on column public.sales.term_months is\n  'Remaining full calendar months from term_start to term_end, inclusive.'","create index sales_by_dsl on public.sales (dsl_id)","create index sales_by_term_end on public.sales (term_end)","-- ---------------------------------------------------------------------------\n-- U19: the manual close.\n-- ---------------------------------------------------------------------------\n\nalter table public.dsls\n  add column closed_at timestamptz,\n  add column closed_reason text,\n  add column closed_by text","comment on column public.dsls.closed_at is\n  'Set by the manual close. A closed listing is sold no further.'","-- ---------------------------------------------------------------------------\n-- U20: was the hold's stake returned?\n--\n-- Null = the stake is still out of the listing (an open hold, or a\n-- `paid_unfulfilled` row whose money is held). Set = release or expiry put it\n-- back, so it contributes nothing to open capacity.\n-- The cap-table identity, in horse points:\n--   listed = sold + open holds + held paid_unfulfilled + remaining.\n-- ---------------------------------------------------------------------------\n\nalter table public.checkout_sessions\n  add column stake_returned_at timestamptz","comment on column public.checkout_sessions.stake_returned_at is\n  'Null while the stake is still held; set when release or expiry returned it (U20).'","create index checkout_sessions_held_by_dsl\n  on public.checkout_sessions (dsl_id)\n  where status in ('open', 'paid_unfulfilled') and stake_returned_at is null","-- ---------------------------------------------------------------------------\n-- The two returning functions now record that the stake went back.\n-- `create or replace` keeps their existing grants.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.release_checkout_stake(\n  p_checkout_id uuid,\n  p_terminal text default 'released'\n) returns integer\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_row public.checkout_sessions;\nbegin\n  if p_terminal not in ('released', 'expired') then\n    raise exception 'release_checkout_stake: % is not a releasing status', p_terminal\n      using errcode = '23514';\n  end if;\n\n  update public.checkout_sessions\n     set status = p_terminal, closed_at = now(), stake_returned_at = now()\n   where id = p_checkout_id\n     and status = 'open'\n  returning * into v_row;\n\n  if v_row.id is null then\n    return 0;\n  end if;\n\n  update public.dsls\n     set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n   where id = v_row.dsl_id;\n\n  return 1;\nend;\n$$","create or replace function public.expire_checkout_stakes()\nreturns integer\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_row public.checkout_sessions;\n  v_count integer := 0;\nbegin\n  for v_row in\n    update public.checkout_sessions\n       set status = 'expired', closed_at = now(), stake_returned_at = now()\n     where status = 'open'\n       and expires_at <= now()\n    returning *\n  loop\n    update public.dsls\n       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n     where id = v_row.dsl_id;\n    v_count := v_count + 1;\n  end loop;\n\n  return v_count;\nend;\n$$","-- ---------------------------------------------------------------------------\n-- H6: one transaction writes the sale and claims the hold.\n--\n-- Contract:\n--   * idempotent by `sales.stripe_session_id` — a replay returns the sale;\n--   * the checkout row and the DSL row are locked, in that order, so two\n--     webhooks and the close action serialise;\n--   * amount, currency and hold status are validated here, not trusted from\n--     the caller;\n--   * only an `open` hold may become a sale. A released or expired hold means\n--     the money arrived after the stock went back: no sale, the checkout is\n--     marked `paid_unfulfilled`, and the caller alerts the founder;\n--   * the snapshot comes from the DSL and the checkout row, never from the\n--     caller, so a caller cannot inflate a rate or a term.\n--\n-- Returns one row: `outcome` is 'sale_written', 'idempotent_replay' or\n-- 'paid_unfulfilled'; `sale` is the written row (null when refused); `reason`\n-- carries the refusal text for the founder alert.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.record_sale_atomically(\n  p_checkout_id uuid,\n  p_stripe_session_id text,\n  p_stripe_amount_total_cents integer,\n  p_stripe_currency text,\n  p_stripe_identity_id text default null\n)\nreturns table (outcome text, sale public.sales, reason text)\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_checkout public.checkout_sessions;\n  v_dsl public.dsls;\n  v_existing public.sales;\n  v_sale public.sales;\n  v_term_start date;\n  v_term_months integer;\n  v_model public.payment_model;\n  v_expected_cents numeric;\n  v_expected_amount numeric(10, 2);\n  v_sold numeric(5, 2);\n  v_reason text;\nbegin\n  if p_stripe_session_id is null or btrim(p_stripe_session_id) = '' then\n    raise exception 'record_sale_atomically: a Stripe session id is required'\n      using errcode = '23514';\n  end if;\n\n  -- 1. Resolve and lock the checkout row. The lock is the serialisation\n  --    point for a replayed webhook and for a concurrent claim.\n  if p_checkout_id is not null then\n    select c.* into v_checkout\n      from public.checkout_sessions c\n     where c.id = p_checkout_id\n       for update;\n  end if;\n\n  if v_checkout.id is null then\n    select c.* into v_checkout\n      from public.checkout_sessions c\n     where c.stripe_session_id = p_stripe_session_id\n       for update;\n  end if;\n\n  -- 2. Idempotency, read after the lock so a replay sees the committed sale.\n  select s.* into v_existing\n    from public.sales s\n   where s.stripe_session_id = p_stripe_session_id;\n\n  if v_existing.id is not null then\n    return query select 'idempotent_replay'::text, v_existing, null::text;\n    return;\n  end if;\n\n  -- 3. Nothing bound: the money is real, but no contract can be written.\n  if v_checkout.id is null then\n    return query select\n      'paid_unfulfilled'::text,\n      null::public.sales,\n      'no checkout session is bound to this Stripe session; no sale was written'::text;\n    return;\n  end if;\n\n  if v_checkout.status = 'completed' then\n    return query select\n      'paid_unfulfilled'::text,\n      null::public.sales,\n      format('checkout %s is already completed but no sale records this Stripe session', v_checkout.id);\n    return;\n  end if;\n\n  if v_checkout.status = 'paid_unfulfilled' then\n    return query select\n      'paid_unfulfilled'::text,\n      null::public.sales,\n      format('checkout %s is already marked paid_unfulfilled', v_checkout.id);\n    return;\n  end if;\n\n  -- 4. Money checks. A wrong currency or amount is never a sale.\n  v_reason := null;\n\n  if p_stripe_currency is null or lower(btrim(p_stripe_currency)) <> 'nzd' then\n    v_reason := format(\n      'checkout %s was charged in %s, not nzd; no sale was written',\n      v_checkout.id, coalesce(p_stripe_currency, 'no currency')\n    );\n  elsif p_stripe_amount_total_cents is null\n        or p_stripe_amount_total_cents <> round(v_checkout.amount_nzd * 100)::integer then\n    v_reason := format(\n      'checkout %s: Stripe reports %s cents but the bound quote is %s cents; no sale was written',\n      v_checkout.id,\n      coalesce(p_stripe_amount_total_cents::text, 'no amount'),\n      round(v_checkout.amount_nzd * 100)::integer\n    );\n  end if;\n\n  if v_reason is not null then\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id\n       and status in ('open', 'expired', 'released');\n\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  -- 5. Only an open hold may become a sale. A released or expired hold has\n  --    already returned its stake; the money arrived too late.\n  if v_checkout.status <> 'open' then\n    v_reason := format(\n      'checkout %s is %s: its stake was returned before the money arrived; no sale was written',\n      v_checkout.id, v_checkout.status\n    );\n\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id\n       and status in ('expired', 'released');\n\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  -- 6. Lock the DSL and read the terms the sale freezes.\n  select d.* into v_dsl\n    from public.dsls d\n   where d.id = v_checkout.dsl_id\n     for update;\n\n  if v_dsl.id is null then\n    v_reason := format('dsl %s does not exist; no sale was written', v_checkout.dsl_id);\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id and status = 'open';\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  if v_dsl.closed_at is not null then\n    v_reason := format('dsl %s is closed; no sale was written', v_dsl.id);\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id and status = 'open';\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  if v_dsl.status not in ('available', 'fully_allocated') then\n    v_reason := format(\n      'dsl %s is %s and cannot be sold; no sale was written', v_dsl.id, v_dsl.status\n    );\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id and status = 'open';\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  -- 7. The stake. The hold already took it out of the listing, but a sale\n  --    that would take the listing past its own total is still refused.\n  select coalesce(sum(s.stake), 0) into v_sold\n    from public.sales s\n   where s.dsl_id = v_dsl.id;\n\n  if v_sold + v_checkout.stake > v_dsl.listed_stake then\n    v_reason := format(\n      'dsl %s has %s%% already sold and no stake remains for this %s%% sale; no sale was written',\n      v_dsl.id, v_sold, v_checkout.stake\n    );\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id and status = 'open';\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  -- 8. U21: the sale-time start and the remaining whole months.\n  v_term_start := date_trunc('month', v_checkout.executed_date)::date;\n  v_term_months := public.dsl_term_months(v_term_start, v_dsl.end_date);\n\n  if v_term_months is null or v_term_months < 1 then\n    v_reason := format(\n      'dsl %s ends %s, before the sale month %s; no sale was written',\n      v_dsl.id, v_dsl.end_date, to_char(v_term_start, 'YYYY-MM')\n    );\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id and status = 'open';\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  -- Ruling 25: the model actually charged is upfront when the listing is\n  -- upfront or when five months or less remain.\n  v_model := case\n    when v_dsl.payment_model = 'upfront' or v_term_months <= 5 then 'upfront'::public.payment_model\n    else 'subscription_float'::public.payment_model\n  end;\n\n  -- The bound quote must be the initial payment the executed terms imply.\n  v_expected_cents := round(\n    v_dsl.retail_monthly_per_percent\n    * v_checkout.stake\n    * case when v_model = 'upfront' then v_term_months else 5 end\n    * 100\n  );\n  v_expected_amount := round(v_expected_cents / 100, 2);\n\n  if round(v_checkout.amount_nzd * 100) <> v_expected_cents then\n    v_reason := format(\n      'checkout %s binds $%s but the executed terms price $%s; no sale was written',\n      v_checkout.id, v_checkout.amount_nzd, v_expected_amount\n    );\n    update public.checkout_sessions\n       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())\n     where id = v_checkout.id and status = 'open';\n    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;\n    return;\n  end if;\n\n  -- 9. The sale itself. Every stored term is copied from the DSL row or the\n  --    bound checkout row; none of it comes from the caller.\n  insert into public.sales (\n    dsl_id, user_id, printed_name, email, stake, amount,\n    stripe_session_id, stripe_identity_id, checkout_session_id,\n    stripe_amount_total, stripe_currency,\n    pds_markdown, sa_markdown, pds_hash, sa_hash,\n    wholesale_monthly_per_percent, retail_monthly_per_percent, investor_split,\n    listed_stake, min_stake, step, end_date,\n    payment_model_at_sale, close_style, distribution_schedule,\n    term_start, term_end, term_months, trainer_id, owner_id\n  ) values (\n    v_dsl.id, v_checkout.account_id, v_checkout.printed_name, v_checkout.email,\n    v_checkout.stake, v_checkout.amount_nzd,\n    p_stripe_session_id, p_stripe_identity_id, v_checkout.id,\n    v_expected_cents / 100, lower(btrim(p_stripe_currency)),\n    v_checkout.pds_markdown, v_checkout.sa_markdown, v_checkout.pds_hash, v_checkout.sa_hash,\n    v_dsl.wholesale_monthly_per_percent, v_dsl.retail_monthly_per_percent, v_dsl.investor_split,\n    v_dsl.listed_stake, v_dsl.min_stake, v_dsl.step, v_dsl.end_date,\n    v_model, v_dsl.close_style, v_dsl.distribution_schedule,\n    v_term_start, v_dsl.end_date, v_term_months, v_dsl.trainer_id, v_dsl.owner_id\n  )\n  returning * into v_sale;\n\n  -- 10. Claim the hold and complete the checkout.\n  update public.checkout_sessions\n     set status = 'completed', closed_at = now()\n   where id = v_checkout.id\n     and status = 'open';\n\n  if not found then\n    raise exception 'checkout % was claimed concurrently', v_checkout.id\n      using errcode = '40001';\n  end if;\n\n  -- 11. The listing's terminal state follows its remaining stake, not the\n  --     caller's claim about it.\n  update public.dsls\n     set status = case\n                    when stake_remaining = 0 and status = 'available'\n                      then 'fully_allocated'::public.status\n                    else status\n                  end\n   where id = v_dsl.id;\n\n  return query select 'sale_written'::text, v_sale, null::text;\nend;\n$$","comment on function public.record_sale_atomically(uuid, text, integer, text, text) is\n  'Writes the sale snapshot and claims the hold in one transaction (H6). service_role only.'","-- ---------------------------------------------------------------------------\n-- The manual close.\n--\n-- Sweeps this listing's stale holds first, then refuses while any open or\n-- paid_unfulfilled checkout exists. A paid_unfulfilled row blocks whether its\n-- stake is held or was returned: money was taken without a sale either way.\n-- ---------------------------------------------------------------------------\n\ncreate or replace function public.close_dsl(\n  p_dsl_id uuid,\n  p_reason text,\n  p_closed_by text\n) returns public.dsls\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_dsl public.dsls;\n  v_row public.checkout_sessions;\n  v_held integer;\n  v_returned integer;\nbegin\n  if p_reason is null or btrim(p_reason) = '' then\n    raise exception 'close_dsl: a reason is required' using errcode = '23514';\n  end if;\n  if p_closed_by is null or btrim(p_closed_by) = '' then\n    raise exception 'close_dsl: a closer is required' using errcode = '23514';\n  end if;\n\n  select d.* into v_dsl\n    from public.dsls d\n   where d.id = p_dsl_id\n     for update;\n\n  if v_dsl.id is null then\n    raise exception 'dsl % does not exist', p_dsl_id using errcode = '23503';\n  end if;\n\n  if v_dsl.closed_at is not null then\n    raise exception 'dsl % is already closed', p_dsl_id using errcode = '23514';\n  end if;\n\n  if v_dsl.status not in ('available', 'fully_allocated') then\n    raise exception 'dsl % is % and cannot be closed; only an available or fully allocated listing closes',\n      p_dsl_id, v_dsl.status using errcode = '23514';\n  end if;\n\n  -- Sweep the stale holds for this listing only: expiry returns the stake.\n  for v_row in\n    update public.checkout_sessions\n       set status = 'expired', closed_at = now(), stake_returned_at = now()\n     where dsl_id = p_dsl_id\n       and status = 'open'\n       and expires_at <= now()\n    returning *\n  loop\n    update public.dsls\n       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n     where id = v_row.dsl_id;\n  end loop;\n\n  select count(*) filter (where c.stake_returned_at is null),\n         count(*) filter (where c.stake_returned_at is not null)\n    into v_held, v_returned\n    from public.checkout_sessions c\n   where c.dsl_id = p_dsl_id\n     and c.status in ('open', 'paid_unfulfilled');\n\n  if v_held + v_returned > 0 then\n    raise exception\n      'dsl % cannot be closed: % held and % returned open or paid_unfulfilled checkout(s) exist',\n      p_dsl_id, v_held, v_returned\n      using errcode = '23514';\n  end if;\n\n  update public.dsls\n     set status = 'completed',\n         closed_at = now(),\n         closed_reason = p_reason,\n         closed_by = p_closed_by\n   where id = p_dsl_id\n  returning * into v_dsl;\n\n  return v_dsl;\nend;\n$$","-- ---------------------------------------------------------------------------\n-- H6: append-only in fact.\n--\n-- The trigger fires for every role, including the owner; the revokes remove\n-- the privileges from every API role. INSERT and SELECT stay.\n-- ---------------------------------------------------------------------------\n\ncomment on table public.sales is 'Append-only sale record (H6).'","create or replace function public.refuse_sales_mutation()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  raise exception 'sales is append-only: % is refused', tg_op\n    using errcode = '55000';\n  return null;\nend;\n$$","drop trigger if exists sales_refuse_mutation on public.sales","create trigger sales_refuse_mutation\n  before update or delete on public.sales\n  for each row\n  execute function public.refuse_sales_mutation()","drop trigger if exists sales_refuse_truncate on public.sales","create trigger sales_refuse_truncate\n  before truncate on public.sales\n  for each statement\n  execute function public.refuse_sales_mutation()","revoke update, delete, truncate on public.sales\n  from public, anon, authenticated, service_role","-- ---------------------------------------------------------------------------\n-- Grants: the two SECURITY DEFINER functions are for the engine only.\n-- ---------------------------------------------------------------------------\n\nrevoke execute on function public.record_sale_atomically(uuid, text, integer, text, text)\n  from public, anon, authenticated","revoke execute on function public.close_dsl(uuid, text, text)\n  from public, anon, authenticated","grant execute on function public.record_sale_atomically(uuid, text, integer, text, text)\n  to service_role","grant execute on function public.close_dsl(uuid, text, text)\n  to service_role"}	ledger
00025	{"-- 00025_checkout_grants.sql\n-- Rules: R-SALE-02 (one atomic write), R-SALE-05 (close guard), R-ALLOC-02 (no oversell).\n--\n-- Chunk 4, Phase B. One pre-existing grant gap, found by driving the real\n-- purchase path against the local stack.\n--\n-- `00013_service_role_grants.sql` granted `service_role` on the tables that\n-- existed then. `00016_checkout_sessions.sql` created a new table afterwards\n-- and granted nothing, so the engine's service-role client could call the\n-- SECURITY DEFINER functions but could not SELECT or UPDATE the row they read\n-- and write. A SECURITY DEFINER function needs no grant on its body's tables;\n-- the webhook's `findCheckoutSessionByStripeSessionId` and\n-- `attachStripeSession` talk to the table directly and do.\n--\n-- The privileges are SELECT, INSERT and UPDATE only. Nothing deletes a\n-- checkout row: a hold is released or expired, never removed.\n\ngrant select, insert, update on public.checkout_sessions to service_role","comment on table public.checkout_sessions is\n  'One Checkout attempt. service_role reads and writes it; no DELETE is granted.'"}	checkout_grants
00026	{"-- 00026_checkout_resolution.sql\n-- Chunk 4 follow-up, P0: a paid_unfulfilled checkout blocked the close forever.\n--\n-- Rules: R-SALE-05 (close guard), R-SALE-06 (paid_unfulfilled is a financial\n-- exception, not a sale), R-ALLOC-01 (cap-table identity), R-ALLOC-03\n-- (stake_returned_at is the held/returned signal).\n--\n-- Resolution is a recorded operator act: who, when, why. A resolved row no\n-- longer blocks the close and no longer holds capacity. The status stays\n-- `paid_unfulfilled`; it is a historical fact, not a toggle.\n\nalter table public.checkout_sessions\n  add column resolved_at timestamptz,\n  add column resolved_by text,\n  add column resolution text","create or replace function public.resolve_paid_unfulfilled(\n  p_checkout_id uuid,\n  p_resolved_by text,\n  p_resolution text\n) returns public.checkout_sessions\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_row public.checkout_sessions;\nbegin\n  if p_resolved_by is null or btrim(p_resolved_by) = '' then\n    raise exception 'resolve_paid_unfulfilled: a resolver is required'\n      using errcode = '23514';\n  end if;\n  if p_resolution is null or btrim(p_resolution) = '' then\n    raise exception 'resolve_paid_unfulfilled: a resolution is required'\n      using errcode = '23514';\n  end if;\n\n  select c.* into v_row\n    from public.checkout_sessions c\n   where c.id = p_checkout_id\n     for update;\n\n  if v_row.id is null then\n    raise exception 'checkout % does not exist', p_checkout_id\n      using errcode = '23503';\n  end if;\n  if v_row.status <> 'paid_unfulfilled' then\n    raise exception 'checkout % is %, not paid_unfulfilled', p_checkout_id, v_row.status\n      using errcode = '23514';\n  end if;\n  if v_row.resolved_at is not null then\n    raise exception 'checkout % is already resolved', p_checkout_id\n      using errcode = '23514';\n  end if;\n\n  -- No sale exists, so a stake still held goes back to the listing.\n  if v_row.stake_returned_at is null then\n    update public.dsls\n       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n     where id = v_row.dsl_id;\n  end if;\n\n  update public.checkout_sessions\n     set resolved_at = now(),\n         resolved_by = btrim(p_resolved_by),\n         resolution = btrim(p_resolution),\n         stake_returned_at = coalesce(stake_returned_at, now())\n   where id = p_checkout_id\n  returning * into v_row;\n\n  return v_row;\nend;\n$$","revoke execute on function public.resolve_paid_unfulfilled(uuid, text, text)\n  from public, anon, authenticated","grant execute on function public.resolve_paid_unfulfilled(uuid, text, text)\n  to service_role","-- R-SALE-05: close sweeps stale holds, then blocks on an open hold or an\n-- UNRESOLVED paid_unfulfilled row. A resolved exception no longer blocks.\ncreate or replace function public.close_dsl(\n  p_dsl_id uuid,\n  p_reason text,\n  p_closed_by text\n) returns public.dsls\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_dsl public.dsls;\n  v_row public.checkout_sessions;\n  v_held integer;\n  v_returned integer;\nbegin\n  if p_reason is null or btrim(p_reason) = '' then\n    raise exception 'close_dsl: a reason is required' using errcode = '23514';\n  end if;\n  if p_closed_by is null or btrim(p_closed_by) = '' then\n    raise exception 'close_dsl: a closer is required' using errcode = '23514';\n  end if;\n\n  select d.* into v_dsl\n    from public.dsls d\n   where d.id = p_dsl_id\n     for update;\n\n  if v_dsl.id is null then\n    raise exception 'dsl % does not exist', p_dsl_id using errcode = '23503';\n  end if;\n\n  if v_dsl.closed_at is not null then\n    raise exception 'dsl % is already closed', p_dsl_id using errcode = '23514';\n  end if;\n\n  if v_dsl.status not in ('available', 'fully_allocated') then\n    raise exception 'dsl % is % and cannot be closed; only an available or fully allocated listing closes',\n      p_dsl_id, v_dsl.status using errcode = '23514';\n  end if;\n\n  -- Sweep the stale holds for this listing only: expiry returns the stake.\n  for v_row in\n    update public.checkout_sessions\n       set status = 'expired', closed_at = now(), stake_returned_at = now()\n     where dsl_id = p_dsl_id\n       and status = 'open'\n       and expires_at <= now()\n    returning *\n  loop\n    update public.dsls\n       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n     where id = v_row.dsl_id;\n  end loop;\n\n  select count(*) filter (where c.stake_returned_at is null),\n         count(*) filter (where c.stake_returned_at is not null)\n    into v_held, v_returned\n    from public.checkout_sessions c\n   where c.dsl_id = p_dsl_id\n     and (\n       c.status = 'open'\n       or (c.status = 'paid_unfulfilled' and c.resolved_at is null)\n     );\n\n  if v_held + v_returned > 0 then\n    raise exception\n      'dsl % cannot be closed: % held and % returned unresolved checkout(s) exist',\n      p_dsl_id, v_held, v_returned\n      using errcode = '23514';\n  end if;\n\n  update public.dsls\n     set status = 'completed',\n         closed_at = now(),\n         closed_reason = p_reason,\n         closed_by = p_closed_by\n   where id = p_dsl_id\n  returning * into v_dsl;\n\n  return v_dsl;\nend;\n$$"}	checkout_resolution
00027	{"-- 00027_close_draft.sql\n-- Rules: R-SALE-05 (close guard).\n--\n-- An abandoned coming_soon draft had no exit: close_dsl permitted only\n-- available or fully_allocated. A draft that never listed now closes in place:\n-- closed_at, closed_reason and closed_by are stamped and the status stays\n-- coming_soon. The ledger labels a closed zero-sale draft \\"archived\\". No new\n-- status, no enum migration, and an unregistered horse's draft closes too.\n\ncreate or replace function public.close_dsl(\n  p_dsl_id uuid,\n  p_reason text,\n  p_closed_by text\n) returns public.dsls\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_dsl public.dsls;\n  v_row public.checkout_sessions;\n  v_held integer;\n  v_returned integer;\nbegin\n  if p_reason is null or btrim(p_reason) = '' then\n    raise exception 'close_dsl: a reason is required' using errcode = '23514';\n  end if;\n  if p_closed_by is null or btrim(p_closed_by) = '' then\n    raise exception 'close_dsl: a closer is required' using errcode = '23514';\n  end if;\n\n  select d.* into v_dsl\n    from public.dsls d\n   where d.id = p_dsl_id\n     for update;\n\n  if v_dsl.id is null then\n    raise exception 'dsl % does not exist', p_dsl_id using errcode = '23503';\n  end if;\n\n  if v_dsl.closed_at is not null then\n    raise exception 'dsl % is already closed', p_dsl_id using errcode = '23514';\n  end if;\n\n  if v_dsl.status not in ('coming_soon', 'available', 'fully_allocated') then\n    raise exception 'dsl % is % and cannot be closed; a draft, available or fully allocated listing closes',\n      p_dsl_id, v_dsl.status using errcode = '23514';\n  end if;\n\n  -- Sweep the stale holds for this listing only: expiry returns the stake.\n  for v_row in\n    update public.checkout_sessions\n       set status = 'expired', closed_at = now(), stake_returned_at = now()\n     where dsl_id = p_dsl_id\n       and status = 'open'\n       and expires_at <= now()\n    returning *\n  loop\n    update public.dsls\n       set stake_remaining = least(listed_stake, stake_remaining + v_row.stake)\n     where id = v_row.dsl_id;\n  end loop;\n\n  select count(*) filter (where c.stake_returned_at is null),\n         count(*) filter (where c.stake_returned_at is not null)\n    into v_held, v_returned\n    from public.checkout_sessions c\n   where c.dsl_id = p_dsl_id\n     and (\n       c.status = 'open'\n       or (c.status = 'paid_unfulfilled' and c.resolved_at is null)\n     );\n\n  if v_held + v_returned > 0 then\n    raise exception\n      'dsl % cannot be closed: % held and % returned unresolved checkout(s) exist',\n      p_dsl_id, v_held, v_returned\n      using errcode = '23514';\n  end if;\n\n  -- A draft closes in place: it never listed, so it gains no terminal status.\n  -- This also keeps an unregistered horse's draft closable, which the status\n  -- machine would refuse.\n  if v_dsl.status = 'coming_soon' then\n    update public.dsls\n       set closed_at = now(),\n           closed_reason = p_reason,\n           closed_by = p_closed_by\n     where id = p_dsl_id\n    returning * into v_dsl;\n    return v_dsl;\n  end if;\n\n  update public.dsls\n     set status = 'completed',\n         closed_at = now(),\n         closed_reason = p_reason,\n         closed_by = p_closed_by\n   where id = p_dsl_id\n  returning * into v_dsl;\n\n  return v_dsl;\nend;\n$$"}	close_draft
00028	{"-- 00028_dateless_draft_index.sql\n-- Rules: R-DSL-01 (one dateless draft per horse), R-DSL-04 (closed rows are\n-- inactive regardless of status).\n--\n-- A draft now closes in place: closed_at is stamped and end_date stays null\n-- (00027). The old partial index matched on end_date is null alone, so an\n-- archived draft blocked every future dateless draft for that horse. The\n-- index now excludes closed rows.\n\ndrop index if exists public.dsls_one_dateless_draft_per_horse","create unique index dsls_one_dateless_draft_per_horse\n  on public.dsls (horse_id)\n  where end_date is null and closed_at is null"}	dateless_draft_index
00029	{"-- 00029_closed_row_immutable.sql\n-- Rules: R-DSL-05 (a closed row is immutable), R-DSL-04 (closed means inactive).\n--\n-- Closing a draft used to be reversible: updateDsl never consulted closed_at,\n-- and the status machine permits coming_soon -> available. One rule closes\n-- every hole at once: a row with closed_at set cannot be updated. That blocks\n-- edits, un-closing and status resurrection, including new columns later.\n\ncreate or replace function public.assert_dsl_not_closed()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  if old.closed_at is not null then\n    raise exception 'dsl % is closed and cannot be edited', old.id\n      using errcode = '23514';\n  end if;\n  return new;\nend;\n$$","drop trigger if exists dsls_closed_immutable on public.dsls","create trigger dsls_closed_immutable\n  before update on public.dsls\n  for each row\n  execute function public.assert_dsl_not_closed()"}	closed_row_immutable
00030	{"-- Additive expense pricing: every expense rate is measured against wholesale.\n-- The 5% Evolution margin and 3% platform fee therefore apply a 1.08 uplift;\n-- they are not compounded into 1.05 * 1.03.\n\nalter table public.dsls\n  drop column retail_monthly_per_percent","alter table public.dsls\n  add column retail_monthly_per_percent numeric(10, 2)\n    generated always as (ceil(wholesale_monthly_per_percent * 1.08)) stored","comment on column public.dsls.retail_monthly_per_percent is\n  'Retail per 1% per month: ceil(wholesale * (1 + summed expense rates)), currently wholesale * 1.08.'"}	additive_retail_pricing
00031	{"-- 00031_checkout_acceptance.sql\n-- F1: bind the signed Investor Pack acceptance to the frozen checkout.\n--\n-- The Stripe-bound checkout is the legal handoff. It may not exist without a\n-- complete acceptance record, and the record may not change after it is\n-- written. PDS and SA markdown hashes are already frozen on this row.\n\nalter table public.checkout_sessions\n  add column pds_accepted_at timestamptz,\n  add column sa_accepted_at timestamptz,\n  add column declarations_accepted jsonb,\n  add column typed_signature text,\n  add column acceptance_recorded_at timestamptz","alter table public.checkout_sessions\n  add constraint checkout_acceptance_all_or_nothing check (\n    num_nonnulls(\n      pds_accepted_at,\n      sa_accepted_at,\n      declarations_accepted,\n      typed_signature,\n      acceptance_recorded_at\n    ) in (0, 5)\n  ),\n  add constraint checkout_signature_matches_printed_name check (\n    typed_signature is null or typed_signature = printed_name\n  ),\n  add constraint checkout_declarations_is_array check (\n    declarations_accepted is null\n    or (jsonb_typeof(declarations_accepted) = 'array'\n        and jsonb_array_length(declarations_accepted) > 0)\n  )","comment on column public.checkout_sessions.declarations_accepted is\n  'Immutable canonical declaration snapshot accepted with the SA.'","comment on column public.checkout_sessions.typed_signature is\n  'Typed full legal name; must match printed_name.'","create function public.record_checkout_acceptance(\n  p_checkout_id uuid,\n  p_declarations jsonb,\n  p_typed_signature text\n) returns public.checkout_sessions\nlanguage plpgsql\nsecurity definer\nset search_path = ''\nas $$\ndeclare\n  v_row public.checkout_sessions;\nbegin\n  if p_checkout_id is null then\n    raise exception 'record_checkout_acceptance: checkout id is required'\n      using errcode = '23514';\n  end if;\n  if p_declarations is null\n     or jsonb_typeof(p_declarations) <> 'array'\n     or jsonb_array_length(p_declarations) = 0 then\n    raise exception 'record_checkout_acceptance: declarations must be a non-empty array'\n      using errcode = '23514';\n  end if;\n  if p_typed_signature is null or btrim(p_typed_signature) = '' then\n    raise exception 'record_checkout_acceptance: typed signature is required'\n      using errcode = '23514';\n  end if;\n\n  update public.checkout_sessions\n     set pds_accepted_at = now(),\n         sa_accepted_at = now(),\n         declarations_accepted = p_declarations,\n         typed_signature = btrim(p_typed_signature),\n         acceptance_recorded_at = now()\n   where id = p_checkout_id\n     and status = 'open'\n     and stripe_session_id is null\n     and acceptance_recorded_at is null\n  returning * into v_row;\n\n  if v_row.id is null then\n    raise exception 'record_checkout_acceptance: checkout % is missing, already bound or already accepted', p_checkout_id\n      using errcode = '23514';\n  end if;\n\n  return v_row;\nend;\n$$","create function public.assert_checkout_acceptance_transition()\nreturns trigger\nlanguage plpgsql\nset search_path = ''\nas $$\nbegin\n  if new.stripe_session_id is not null\n     and new.stripe_session_id is distinct from old.stripe_session_id\n     and new.acceptance_recorded_at is null then\n    raise exception 'checkout acceptance must be recorded before Stripe binds the checkout'\n      using errcode = '23514';\n  end if;\n\n  if old.acceptance_recorded_at is not null and (\n    new.pds_accepted_at is distinct from old.pds_accepted_at\n    or new.sa_accepted_at is distinct from old.sa_accepted_at\n    or new.declarations_accepted is distinct from old.declarations_accepted\n    or new.typed_signature is distinct from old.typed_signature\n    or new.acceptance_recorded_at is distinct from old.acceptance_recorded_at\n  ) then\n    raise exception 'checkout acceptance evidence is immutable'\n      using errcode = '23514';\n  end if;\n\n  return new;\nend;\n$$","create trigger checkout_acceptance_transition\nbefore update on public.checkout_sessions\nfor each row execute function public.assert_checkout_acceptance_transition()","revoke execute on function public.record_checkout_acceptance(uuid, jsonb, text)\n  from public, anon, authenticated","grant execute on function public.record_checkout_acceptance(uuid, jsonb, text)\n  to service_role"}	checkout_acceptance
00032	{"-- The horse record owns its four-generation pedigree snapshot.\n-- A horse loaded from a Loveracing Stud Book URL stores exactly 15 nodes:\n-- the horse, 2 parents, 4 grandparents and 8 great-grandparents.\nalter table public.horses add column pedigree jsonb","comment on column public.horses.pedigree is\n  'Versioned Loveracing four-generation snapshot: 1 horse, 2 parents, 4 grandparents, 8 great-grandparents, with source HorseIDs and URLs.'"}	horse_pedigree
00033	{"-- R2 keys remain the upload sequence (`01..NN`). This vector stores the\n-- operator-selected display sequence, with its first entry acting as the cover.\n-- Keeping the sequence as data avoids copying or renaming public objects when\n-- an operator changes the cover or gallery order.\nalter table public.horses\n  add column image_order smallint[] not null default '{}'::smallint[]","alter table public.horses\n  add constraint horses_image_order_shape check (\n    cardinality(image_order) <= 100\n    and array_position(image_order, null) is null\n    and 0 < all(image_order)\n  )","comment on column public.horses.image_order is\n  'Image numbers in display order; position 1 is the cover. The bucket key remains image_number under the horse slug.'"}	horse_image_order
\.


--
-- Data for Name: secrets; Type: TABLE DATA; Schema: vault; Owner: supabase_admin
--

COPY vault.secrets (id, name, description, secret, key_id, nonce, created_at, updated_at) FROM stdin;
\.


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('auth.refresh_tokens_id_seq', 1, false);


--
-- Name: subscription_id_seq; Type: SEQUENCE SET; Schema: realtime; Owner: supabase_realtime_admin
--

SELECT pg_catalog.setval('realtime.subscription_id_seq', 1, false);


--
-- Name: hooks_id_seq; Type: SEQUENCE SET; Schema: supabase_functions; Owner: supabase_functions_admin
--

SELECT pg_catalog.setval('supabase_functions.hooks_id_seq', 1, false);


--
-- Name: extensions extensions_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE ONLY _realtime.extensions
    ADD CONSTRAINT extensions_pkey PRIMARY KEY (id);


--
-- Name: feature_flags feature_flags_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE ONLY _realtime.feature_flags
    ADD CONSTRAINT feature_flags_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE ONLY _realtime.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE ONLY _realtime.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: mfa_amr_claims amr_id_pk; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT amr_id_pk PRIMARY KEY (id);


--
-- Name: audit_log_entries audit_log_entries_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.audit_log_entries
    ADD CONSTRAINT audit_log_entries_pkey PRIMARY KEY (id);


--
-- Name: custom_oauth_providers custom_oauth_providers_identifier_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.custom_oauth_providers
    ADD CONSTRAINT custom_oauth_providers_identifier_key UNIQUE (identifier);


--
-- Name: custom_oauth_providers custom_oauth_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.custom_oauth_providers
    ADD CONSTRAINT custom_oauth_providers_pkey PRIMARY KEY (id);


--
-- Name: flow_state flow_state_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.flow_state
    ADD CONSTRAINT flow_state_pkey PRIMARY KEY (id);


--
-- Name: identities identities_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_pkey PRIMARY KEY (id);


--
-- Name: identities identities_provider_id_provider_unique; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_provider_id_provider_unique UNIQUE (provider_id, provider);


--
-- Name: instances instances_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.instances
    ADD CONSTRAINT instances_pkey PRIMARY KEY (id);


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_authentication_method_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_authentication_method_pkey UNIQUE (session_id, authentication_method);


--
-- Name: mfa_challenges mfa_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_pkey PRIMARY KEY (id);


--
-- Name: mfa_factors mfa_factors_last_challenged_at_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_last_challenged_at_key UNIQUE (last_challenged_at);


--
-- Name: mfa_factors mfa_factors_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_pkey PRIMARY KEY (id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_mfa_factor_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_mfa_factor_id_key UNIQUE (mfa_factor_id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_pkey PRIMARY KEY (id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_user_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_user_id_key UNIQUE (user_id);


--
-- Name: mfa_recovery_codes mfa_recovery_codes_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_codes
    ADD CONSTRAINT mfa_recovery_codes_pkey PRIMARY KEY (id);


--
-- Name: oauth_authorizations oauth_authorizations_authorization_code_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_authorization_code_key UNIQUE (authorization_code);


--
-- Name: oauth_authorizations oauth_authorizations_authorization_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_authorization_id_key UNIQUE (authorization_id);


--
-- Name: oauth_authorizations oauth_authorizations_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_pkey PRIMARY KEY (id);


--
-- Name: oauth_client_states oauth_client_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_client_states
    ADD CONSTRAINT oauth_client_states_pkey PRIMARY KEY (id);


--
-- Name: oauth_clients oauth_clients_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_clients
    ADD CONSTRAINT oauth_clients_pkey PRIMARY KEY (id);


--
-- Name: oauth_consents oauth_consents_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_pkey PRIMARY KEY (id);


--
-- Name: oauth_consents oauth_consents_user_client_unique; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_user_client_unique UNIQUE (user_id, client_id);


--
-- Name: one_time_tokens one_time_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_unique; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_unique UNIQUE (token);


--
-- Name: saml_providers saml_providers_entity_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_entity_id_key UNIQUE (entity_id);


--
-- Name: saml_providers saml_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_pkey PRIMARY KEY (id);


--
-- Name: saml_relay_states saml_relay_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: scim_tokens scim_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_tokens
    ADD CONSTRAINT scim_tokens_pkey PRIMARY KEY (id);


--
-- Name: scim_users scim_users_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: sso_domains sso_domains_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_pkey PRIMARY KEY (id);


--
-- Name: sso_providers sso_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sso_providers
    ADD CONSTRAINT sso_providers_pkey PRIMARY KEY (id);


--
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: webauthn_challenges webauthn_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_pkey PRIMARY KEY (id);


--
-- Name: webauthn_credentials webauthn_credentials_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_credentials
    ADD CONSTRAINT webauthn_credentials_pkey PRIMARY KEY (id);


--
-- Name: accounts accounts_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_email_key UNIQUE (email);


--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: checkout_sessions checkout_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_sessions
    ADD CONSTRAINT checkout_sessions_pkey PRIMARY KEY (id);


--
-- Name: checkout_sessions checkout_sessions_stripe_session_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_sessions
    ADD CONSTRAINT checkout_sessions_stripe_session_id_key UNIQUE (stripe_session_id);


--
-- Name: dsls dsls_horse_id_end_date_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dsls
    ADD CONSTRAINT dsls_horse_id_end_date_key UNIQUE (horse_id, end_date);


--
-- Name: dsls dsls_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dsls
    ADD CONSTRAINT dsls_pkey PRIMARY KEY (id);


--
-- Name: horses horses_microchip_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.horses
    ADD CONSTRAINT horses_microchip_key UNIQUE (microchip);


--
-- Name: horses horses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.horses
    ADD CONSTRAINT horses_pkey PRIMARY KEY (id);


--
-- Name: horses horses_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.horses
    ADD CONSTRAINT horses_slug_key UNIQUE (slug);


--
-- Name: parties parties_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parties
    ADD CONSTRAINT parties_pkey PRIMARY KEY (id);


--
-- Name: party_roles party_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.party_roles
    ADD CONSTRAINT party_roles_pkey PRIMARY KEY (party_id, role);


--
-- Name: sales sales_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_pkey PRIMARY KEY (id);


--
-- Name: sales sales_stripe_session_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_stripe_session_id_key UNIQUE (stripe_session_id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_21 messages_2026_11_21_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_21
    ADD CONSTRAINT messages_2026_11_21_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_22 messages_2026_11_22_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_22
    ADD CONSTRAINT messages_2026_11_22_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_23 messages_2026_11_23_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_23
    ADD CONSTRAINT messages_2026_11_23_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_24 messages_2026_11_24_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_24
    ADD CONSTRAINT messages_2026_11_24_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_25 messages_2026_11_25_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_25
    ADD CONSTRAINT messages_2026_11_25_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_26 messages_2026_11_26_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_26
    ADD CONSTRAINT messages_2026_11_26_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2026_11_27 messages_2026_11_27_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages_2026_11_27
    ADD CONSTRAINT messages_2026_11_27_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages messages_payload_exclusive; Type: CHECK CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE realtime.messages
    ADD CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL))) NOT VALID;


--
-- Name: subscription pk_subscription; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.subscription
    ADD CONSTRAINT pk_subscription PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE ONLY realtime.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: bucket_lifecycle_states bucket_lifecycle_states_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.bucket_lifecycle_states
    ADD CONSTRAINT bucket_lifecycle_states_pkey PRIMARY KEY (bucket_id);


--
-- Name: buckets_analytics buckets_analytics_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.buckets_analytics
    ADD CONSTRAINT buckets_analytics_pkey PRIMARY KEY (id);


--
-- Name: buckets buckets_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.buckets
    ADD CONSTRAINT buckets_pkey PRIMARY KEY (id);


--
-- Name: buckets_vectors buckets_vectors_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.buckets_vectors
    ADD CONSTRAINT buckets_vectors_pkey PRIMARY KEY (id);


--
-- Name: iceberg_namespaces iceberg_namespaces_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.iceberg_namespaces
    ADD CONSTRAINT iceberg_namespaces_pkey PRIMARY KEY (id);


--
-- Name: iceberg_tables iceberg_tables_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.iceberg_tables
    ADD CONSTRAINT iceberg_tables_pkey PRIMARY KEY (id);


--
-- Name: lifecycle_abandoned_artifacts lifecycle_abandoned_artifacts_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.lifecycle_abandoned_artifacts
    ADD CONSTRAINT lifecycle_abandoned_artifacts_pkey PRIMARY KEY (bucket_id, key);


--
-- Name: migrations migrations_name_key; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_name_key UNIQUE (name);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: objects objects_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT objects_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_pkey PRIMARY KEY (id);


--
-- Name: vector_indexes vector_indexes_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.vector_indexes
    ADD CONSTRAINT vector_indexes_pkey PRIMARY KEY (id);


--
-- Name: hooks hooks_pkey; Type: CONSTRAINT; Schema: supabase_functions; Owner: supabase_functions_admin
--

ALTER TABLE ONLY supabase_functions.hooks
    ADD CONSTRAINT hooks_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: supabase_functions; Owner: supabase_functions_admin
--

ALTER TABLE ONLY supabase_functions.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (version);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: supabase_migrations; Owner: postgres
--

ALTER TABLE ONLY supabase_migrations.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: extensions_tenant_external_id_index; Type: INDEX; Schema: _realtime; Owner: supabase_admin
--

CREATE INDEX extensions_tenant_external_id_index ON _realtime.extensions USING btree (tenant_external_id);


--
-- Name: extensions_tenant_external_id_type_index; Type: INDEX; Schema: _realtime; Owner: supabase_admin
--

CREATE UNIQUE INDEX extensions_tenant_external_id_type_index ON _realtime.extensions USING btree (tenant_external_id, type);


--
-- Name: feature_flags_name_index; Type: INDEX; Schema: _realtime; Owner: supabase_admin
--

CREATE UNIQUE INDEX feature_flags_name_index ON _realtime.feature_flags USING btree (name);


--
-- Name: tenants_external_id_index; Type: INDEX; Schema: _realtime; Owner: supabase_admin
--

CREATE UNIQUE INDEX tenants_external_id_index ON _realtime.tenants USING btree (external_id);


--
-- Name: audit_logs_instance_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX audit_logs_instance_id_idx ON auth.audit_log_entries USING btree (instance_id);


--
-- Name: confirmation_token_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX confirmation_token_idx ON auth.users USING btree (confirmation_token) WHERE ((confirmation_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: custom_oauth_providers_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_created_at_idx ON auth.custom_oauth_providers USING btree (created_at);


--
-- Name: custom_oauth_providers_enabled_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_enabled_idx ON auth.custom_oauth_providers USING btree (enabled);


--
-- Name: custom_oauth_providers_identifier_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_identifier_idx ON auth.custom_oauth_providers USING btree (identifier);


--
-- Name: custom_oauth_providers_provider_type_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_provider_type_idx ON auth.custom_oauth_providers USING btree (provider_type);


--
-- Name: email_change_token_current_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX email_change_token_current_idx ON auth.users USING btree (email_change_token_current) WHERE ((email_change_token_current)::text !~ '^[0-9 ]*$'::text);


--
-- Name: email_change_token_new_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX email_change_token_new_idx ON auth.users USING btree (email_change_token_new) WHERE ((email_change_token_new)::text !~ '^[0-9 ]*$'::text);


--
-- Name: factor_id_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX factor_id_created_at_idx ON auth.mfa_factors USING btree (user_id, created_at);


--
-- Name: flow_state_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX flow_state_created_at_idx ON auth.flow_state USING btree (created_at DESC);


--
-- Name: identities_email_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX identities_email_idx ON auth.identities USING btree (email text_pattern_ops);


--
-- Name: INDEX identities_email_idx; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON INDEX auth.identities_email_idx IS 'Auth: Ensures indexed queries on the email column';


--
-- Name: identities_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX identities_user_id_idx ON auth.identities USING btree (user_id);


--
-- Name: idx_auth_code; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_auth_code ON auth.flow_state USING btree (auth_code);


--
-- Name: idx_oauth_client_states_created_at; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_oauth_client_states_created_at ON auth.oauth_client_states USING btree (created_at);


--
-- Name: idx_user_id_auth_method; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_user_id_auth_method ON auth.flow_state USING btree (user_id, authentication_method);


--
-- Name: mfa_challenge_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX mfa_challenge_created_at_idx ON auth.mfa_challenges USING btree (created_at DESC);


--
-- Name: mfa_factors_user_friendly_name_unique; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX mfa_factors_user_friendly_name_unique ON auth.mfa_factors USING btree (friendly_name, user_id) WHERE (TRIM(BOTH FROM friendly_name) <> ''::text);


--
-- Name: mfa_factors_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX mfa_factors_user_id_idx ON auth.mfa_factors USING btree (user_id);


--
-- Name: mfa_recovery_codes_set_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX mfa_recovery_codes_set_id_idx ON auth.mfa_recovery_codes USING btree (mfa_recovery_code_set_id);


--
-- Name: oauth_auth_pending_exp_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_auth_pending_exp_idx ON auth.oauth_authorizations USING btree (expires_at) WHERE (status = 'pending'::auth.oauth_authorization_status);


--
-- Name: oauth_clients_deleted_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_clients_deleted_at_idx ON auth.oauth_clients USING btree (deleted_at);


--
-- Name: oauth_consents_active_client_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_consents_active_client_idx ON auth.oauth_consents USING btree (client_id) WHERE (revoked_at IS NULL);


--
-- Name: oauth_consents_active_user_client_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_consents_active_user_client_idx ON auth.oauth_consents USING btree (user_id, client_id) WHERE (revoked_at IS NULL);


--
-- Name: oauth_consents_user_order_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_consents_user_order_idx ON auth.oauth_consents USING btree (user_id, granted_at DESC);


--
-- Name: one_time_tokens_relates_to_hash_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX one_time_tokens_relates_to_hash_idx ON auth.one_time_tokens USING hash (relates_to);


--
-- Name: one_time_tokens_token_hash_hash_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX one_time_tokens_token_hash_hash_idx ON auth.one_time_tokens USING hash (token_hash);


--
-- Name: one_time_tokens_user_id_token_type_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX one_time_tokens_user_id_token_type_key ON auth.one_time_tokens USING btree (user_id, token_type);


--
-- Name: reauthentication_token_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX reauthentication_token_idx ON auth.users USING btree (reauthentication_token) WHERE ((reauthentication_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: recovery_token_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX recovery_token_idx ON auth.users USING btree (recovery_token) WHERE ((recovery_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: refresh_tokens_instance_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_instance_id_idx ON auth.refresh_tokens USING btree (instance_id);


--
-- Name: refresh_tokens_instance_id_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_instance_id_user_id_idx ON auth.refresh_tokens USING btree (instance_id, user_id);


--
-- Name: refresh_tokens_parent_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_parent_idx ON auth.refresh_tokens USING btree (parent);


--
-- Name: refresh_tokens_session_id_revoked_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_session_id_revoked_idx ON auth.refresh_tokens USING btree (session_id, revoked);


--
-- Name: refresh_tokens_updated_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_updated_at_idx ON auth.refresh_tokens USING btree (updated_at DESC);


--
-- Name: saml_providers_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_providers_sso_provider_id_idx ON auth.saml_providers USING btree (sso_provider_id);


--
-- Name: saml_relay_states_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_relay_states_created_at_idx ON auth.saml_relay_states USING btree (created_at DESC);


--
-- Name: saml_relay_states_for_email_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_relay_states_for_email_idx ON auth.saml_relay_states USING btree (for_email);


--
-- Name: saml_relay_states_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_relay_states_sso_provider_id_idx ON auth.saml_relay_states USING btree (sso_provider_id);


--
-- Name: scim_tokens_expires_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_tokens_expires_at_idx ON auth.scim_tokens USING btree (expires_at);


--
-- Name: scim_tokens_revoked_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_tokens_revoked_at_idx ON auth.scim_tokens USING btree (revoked_at);


--
-- Name: scim_tokens_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_tokens_sso_provider_id_idx ON auth.scim_tokens USING btree (sso_provider_id);


--
-- Name: scim_tokens_token_hash_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX scim_tokens_token_hash_key ON auth.scim_tokens USING btree (token_hash);


--
-- Name: scim_users_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_created_at_idx ON auth.scim_users USING btree (sso_provider_id, created_at, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_deleted_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_deleted_at_idx ON auth.scim_users USING btree (deleted_at);


--
-- Name: scim_users_external_id_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX scim_users_external_id_key ON auth.scim_users USING btree (sso_provider_id, external_id) WHERE ((external_id IS NOT NULL) AND (deleted_at IS NULL));


--
-- Name: scim_users_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_id_idx ON auth.scim_users USING btree (sso_provider_id, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_sso_provider_id_idx ON auth.scim_users USING btree (sso_provider_id);


--
-- Name: scim_users_updated_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_updated_at_idx ON auth.scim_users USING btree (sso_provider_id, updated_at, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_user_id_idx ON auth.scim_users USING btree (user_id);


--
-- Name: scim_users_user_name_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_user_name_idx ON auth.scim_users USING btree (sso_provider_id, user_name COLLATE "C", id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_user_name_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX scim_users_user_name_key ON auth.scim_users USING btree (sso_provider_id, user_name) WHERE (deleted_at IS NULL);


--
-- Name: sessions_not_after_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sessions_not_after_idx ON auth.sessions USING btree (not_after DESC);


--
-- Name: sessions_oauth_client_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sessions_oauth_client_id_idx ON auth.sessions USING btree (oauth_client_id);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sessions_user_id_idx ON auth.sessions USING btree (user_id);


--
-- Name: sso_domains_domain_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX sso_domains_domain_idx ON auth.sso_domains USING btree (lower(domain));


--
-- Name: sso_domains_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sso_domains_sso_provider_id_idx ON auth.sso_domains USING btree (sso_provider_id);


--
-- Name: sso_providers_resource_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX sso_providers_resource_id_idx ON auth.sso_providers USING btree (lower(resource_id));


--
-- Name: sso_providers_resource_id_pattern_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sso_providers_resource_id_pattern_idx ON auth.sso_providers USING btree (resource_id text_pattern_ops);


--
-- Name: unique_phone_factor_per_user; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX unique_phone_factor_per_user ON auth.mfa_factors USING btree (user_id, phone);


--
-- Name: user_id_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX user_id_created_at_idx ON auth.sessions USING btree (user_id, created_at);


--
-- Name: users_email_partial_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX users_email_partial_key ON auth.users USING btree (email) WHERE (is_sso_user = false);


--
-- Name: INDEX users_email_partial_key; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON INDEX auth.users_email_partial_key IS 'Auth: A partial unique index that applies only when is_sso_user is false';


--
-- Name: users_instance_id_email_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX users_instance_id_email_idx ON auth.users USING btree (instance_id, lower((email)::text));


--
-- Name: users_instance_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX users_instance_id_idx ON auth.users USING btree (instance_id);


--
-- Name: users_is_anonymous_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX users_is_anonymous_idx ON auth.users USING btree (is_anonymous);


--
-- Name: webauthn_challenges_expires_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX webauthn_challenges_expires_at_idx ON auth.webauthn_challenges USING btree (expires_at);


--
-- Name: webauthn_challenges_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX webauthn_challenges_user_id_idx ON auth.webauthn_challenges USING btree (user_id);


--
-- Name: webauthn_credentials_credential_id_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX webauthn_credentials_credential_id_key ON auth.webauthn_credentials USING btree (credential_id);


--
-- Name: webauthn_credentials_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX webauthn_credentials_user_id_idx ON auth.webauthn_credentials USING btree (user_id);


--
-- Name: checkout_sessions_held_by_dsl; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX checkout_sessions_held_by_dsl ON public.checkout_sessions USING btree (dsl_id) WHERE ((status = ANY (ARRAY['open'::text, 'paid_unfulfilled'::text])) AND (stake_returned_at IS NULL));


--
-- Name: checkout_sessions_open_by_dsl; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX checkout_sessions_open_by_dsl ON public.checkout_sessions USING btree (dsl_id) WHERE (status = 'open'::text);


--
-- Name: checkout_sessions_open_by_expiry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX checkout_sessions_open_by_expiry ON public.checkout_sessions USING btree (expires_at) WHERE (status = 'open'::text);


--
-- Name: dsls_one_dateless_draft_per_horse; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX dsls_one_dateless_draft_per_horse ON public.dsls USING btree (horse_id) WHERE ((end_date IS NULL) AND (closed_at IS NULL));


--
-- Name: sales_by_dsl; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX sales_by_dsl ON public.sales USING btree (dsl_id);


--
-- Name: sales_by_term_end; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX sales_by_term_end ON public.sales USING btree (term_end);


--
-- Name: ix_realtime_subscription_entity; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX ix_realtime_subscription_entity ON realtime.subscription USING btree (entity);


--
-- Name: messages_inserted_at_topic_index; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_inserted_at_topic_index ON ONLY realtime.messages USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_21_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_21_inserted_at_topic_idx ON realtime.messages_2026_11_21 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_22_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_22_inserted_at_topic_idx ON realtime.messages_2026_11_22 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_23_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_23_inserted_at_topic_idx ON realtime.messages_2026_11_23 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_24_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_24_inserted_at_topic_idx ON realtime.messages_2026_11_24 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_25_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_25_inserted_at_topic_idx ON realtime.messages_2026_11_25 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_26_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_26_inserted_at_topic_idx ON realtime.messages_2026_11_26 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: messages_2026_11_27_inserted_at_topic_idx; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_2026_11_27_inserted_at_topic_idx ON realtime.messages_2026_11_27 USING btree (inserted_at DESC, topic) WHERE ((extension = 'broadcast'::text) AND (private IS TRUE));


--
-- Name: subscription_subscription_id_entity_filters_action_filter_selec; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE UNIQUE INDEX subscription_subscription_id_entity_filters_action_filter_selec ON realtime.subscription USING btree (subscription_id, entity, filters, action_filter, COALESCE(selected_columns, '{}'::text[]));


--
-- Name: bname; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX bname ON storage.buckets USING btree (name);


--
-- Name: bucket_lifecycle_states_due_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX bucket_lifecycle_states_due_idx ON storage.bucket_lifecycle_states USING btree (next_run_at, bucket_id) WHERE (next_run_at IS NOT NULL);


--
-- Name: buckets_analytics_unique_name_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX buckets_analytics_unique_name_idx ON storage.buckets_analytics USING btree (name) WHERE (deleted_at IS NULL);


--
-- Name: idx_iceberg_namespaces_bucket_id; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_iceberg_namespaces_bucket_id ON storage.iceberg_namespaces USING btree (catalog_id, name);


--
-- Name: idx_iceberg_tables_location; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_iceberg_tables_location ON storage.iceberg_tables USING btree (location);


--
-- Name: idx_iceberg_tables_namespace_id; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_iceberg_tables_namespace_id ON storage.iceberg_tables USING btree (catalog_id, namespace_id, name);


--
-- Name: idx_multipart_uploads_list; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_multipart_uploads_list ON storage.s3_multipart_uploads USING btree (bucket_id, key, created_at);


--
-- Name: idx_objects_bucket_id_name; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_objects_bucket_id_name ON storage.objects USING btree (bucket_id, name COLLATE "C");


--
-- Name: idx_objects_bucket_id_name_lower; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_objects_bucket_id_name_lower ON storage.objects USING btree (bucket_id, lower(name) COLLATE "C");


--
-- Name: idx_objects_current_version; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_objects_current_version ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE (archived_at IS NULL);


--
-- Name: idx_objects_delete_markers; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_objects_delete_markers ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE is_delete_marker;


--
-- Name: idx_objects_null_version; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_objects_null_version ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE (NOT is_versioned);


--
-- Name: lifecycle_abandoned_artifacts_attempted_at_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX lifecycle_abandoned_artifacts_attempted_at_idx ON storage.lifecycle_abandoned_artifacts USING btree (attempted_at);


--
-- Name: name_prefix_search; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX name_prefix_search ON storage.objects USING btree (name text_pattern_ops);


--
-- Name: objects_archived_due_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX objects_archived_due_idx ON storage.objects USING btree (bucket_id, archived_at, name COLLATE "C") INCLUDE (id, version, is_delete_marker) WHERE (archived_at IS NOT NULL);


--
-- Name: objects_archived_order_uq; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX objects_archived_order_uq ON storage.objects USING btree (bucket_id, name COLLATE "C", archived_at) WHERE (archived_at IS NOT NULL);


--
-- Name: objects_bucket_id_name_version_key; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX objects_bucket_id_name_version_key ON storage.objects USING btree (bucket_id, name COLLATE "C", version) NULLS NOT DISTINCT;


--
-- Name: vector_indexes_name_bucket_id_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX vector_indexes_name_bucket_id_idx ON storage.vector_indexes USING btree (name, bucket_id);


--
-- Name: supabase_functions_hooks_h_table_id_h_name_idx; Type: INDEX; Schema: supabase_functions; Owner: supabase_functions_admin
--

CREATE INDEX supabase_functions_hooks_h_table_id_h_name_idx ON supabase_functions.hooks USING btree (hook_table_id, hook_name);


--
-- Name: supabase_functions_hooks_request_id_idx; Type: INDEX; Schema: supabase_functions; Owner: supabase_functions_admin
--

CREATE INDEX supabase_functions_hooks_request_id_idx ON supabase_functions.hooks USING btree (request_id);


--
-- Name: messages_2026_11_21_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_21_inserted_at_topic_idx;


--
-- Name: messages_2026_11_21_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_21_pkey;


--
-- Name: messages_2026_11_22_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_22_inserted_at_topic_idx;


--
-- Name: messages_2026_11_22_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_22_pkey;


--
-- Name: messages_2026_11_23_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_23_inserted_at_topic_idx;


--
-- Name: messages_2026_11_23_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_23_pkey;


--
-- Name: messages_2026_11_24_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_24_inserted_at_topic_idx;


--
-- Name: messages_2026_11_24_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_24_pkey;


--
-- Name: messages_2026_11_25_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_25_inserted_at_topic_idx;


--
-- Name: messages_2026_11_25_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_25_pkey;


--
-- Name: messages_2026_11_26_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_26_inserted_at_topic_idx;


--
-- Name: messages_2026_11_26_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_26_pkey;


--
-- Name: messages_2026_11_27_inserted_at_topic_idx; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_inserted_at_topic_index ATTACH PARTITION realtime.messages_2026_11_27_inserted_at_topic_idx;


--
-- Name: messages_2026_11_27_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2026_11_27_pkey;


--
-- Name: users on_auth_user_created; Type: TRIGGER; Schema: auth; Owner: supabase_auth_admin
--

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_created();


--
-- Name: checkout_sessions checkout_acceptance_transition; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER checkout_acceptance_transition BEFORE UPDATE ON public.checkout_sessions FOR EACH ROW EXECUTE FUNCTION public.assert_checkout_acceptance_transition();


--
-- Name: dsls dsls_available_invariants; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE CONSTRAINT TRIGGER dsls_available_invariants AFTER INSERT OR UPDATE ON public.dsls DEFERRABLE INITIALLY IMMEDIATE FOR EACH ROW EXECUTE FUNCTION public.assert_dsl_available();


--
-- Name: dsls dsls_closed_immutable; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER dsls_closed_immutable BEFORE UPDATE ON public.dsls FOR EACH ROW EXECUTE FUNCTION public.assert_dsl_not_closed();


--
-- Name: dsls dsls_party_roles; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER dsls_party_roles BEFORE INSERT OR UPDATE OF owner_id, trainer_id ON public.dsls FOR EACH ROW EXECUTE FUNCTION public.assert_dsl_party_roles();


--
-- Name: dsls dsls_payment_model_eligibility; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER dsls_payment_model_eligibility BEFORE INSERT OR UPDATE OF payment_model, term_start, end_date ON public.dsls FOR EACH ROW EXECUTE FUNCTION public.assert_payment_model_eligible();


--
-- Name: dsls dsls_status_transition; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER dsls_status_transition BEFORE INSERT OR UPDATE OF status ON public.dsls FOR EACH ROW EXECUTE FUNCTION public.assert_dsl_status_transition();


--
-- Name: horses horses_readiness_guard; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER horses_readiness_guard BEFORE UPDATE ON public.horses FOR EACH ROW EXECUTE FUNCTION public.assert_horse_editable();


--
-- Name: parties parties_readiness_guard; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER parties_readiness_guard BEFORE UPDATE ON public.parties FOR EACH ROW EXECUTE FUNCTION public.assert_party_editable();


--
-- Name: party_roles party_roles_removal_guard; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER party_roles_removal_guard BEFORE DELETE ON public.party_roles FOR EACH ROW EXECUTE FUNCTION public.assert_party_role_removal();


--
-- Name: sales sales_refuse_mutation; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER sales_refuse_mutation BEFORE DELETE OR UPDATE ON public.sales FOR EACH ROW EXECUTE FUNCTION public.refuse_sales_mutation();


--
-- Name: sales sales_refuse_truncate; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER sales_refuse_truncate BEFORE TRUNCATE ON public.sales FOR EACH STATEMENT EXECUTE FUNCTION public.refuse_sales_mutation();


--
-- Name: subscription tr_check_filters; Type: TRIGGER; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TRIGGER tr_check_filters BEFORE INSERT OR UPDATE ON realtime.subscription FOR EACH ROW EXECUTE FUNCTION realtime.subscription_check_filters();


--
-- Name: buckets enforce_bucket_name_length_trigger; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER enforce_bucket_name_length_trigger BEFORE INSERT OR UPDATE OF name ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_name_length();


--
-- Name: buckets enforce_versioning_status_transition; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER enforce_versioning_status_transition BEFORE UPDATE OF versioning_status ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_versioning_status_transition();


--
-- Name: buckets protect_active_lifecycle_states; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_active_lifecycle_states BEFORE DELETE ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_active_lifecycle_states();


--
-- Name: buckets protect_bucket_control_insert; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_bucket_control_insert BEFORE INSERT ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns('service_role');


--
-- Name: buckets protect_bucket_control_update; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_bucket_control_update BEFORE UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns();


--
-- Name: buckets protect_bucket_control_update_role; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_bucket_control_update_role AFTER UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_lifecycle_service_role('service_role');


--
-- Name: buckets protect_buckets_delete; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_buckets_delete BEFORE DELETE ON storage.buckets FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();


--
-- Name: objects protect_objects_delete; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_objects_delete BEFORE DELETE ON storage.objects FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();


--
-- Name: objects update_objects_updated_at; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();


--
-- Name: buckets wake_lifecycle_on_policy_write; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER wake_lifecycle_on_policy_write AFTER INSERT OR UPDATE OF lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.wake_lifecycle_state();


--
-- Name: buckets wake_lifecycle_on_versioning_enable; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER wake_lifecycle_on_versioning_enable AFTER UPDATE OF versioning_status ON storage.buckets FOR EACH ROW WHEN ((new.lifecycle_configuration IS NOT NULL)) EXECUTE FUNCTION storage.wake_lifecycle_state();


--
-- Name: extensions extensions_tenant_external_id_fkey; Type: FK CONSTRAINT; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE ONLY _realtime.extensions
    ADD CONSTRAINT extensions_tenant_external_id_fkey FOREIGN KEY (tenant_external_id) REFERENCES _realtime.tenants(external_id) ON DELETE CASCADE;


--
-- Name: identities identities_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: mfa_challenges mfa_challenges_auth_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_auth_factor_id_fkey FOREIGN KEY (factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_factors mfa_factors_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_mfa_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_mfa_factor_id_fkey FOREIGN KEY (mfa_factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_codes mfa_recovery_codes_mfa_recovery_code_set_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_codes
    ADD CONSTRAINT mfa_recovery_codes_mfa_recovery_code_set_id_fkey FOREIGN KEY (mfa_recovery_code_set_id) REFERENCES auth.mfa_recovery_code_sets(id) ON DELETE CASCADE;


--
-- Name: oauth_authorizations oauth_authorizations_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: oauth_authorizations oauth_authorizations_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: oauth_consents oauth_consents_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: oauth_consents oauth_consents_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: one_time_tokens one_time_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: refresh_tokens refresh_tokens_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: saml_providers saml_providers_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_flow_state_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_flow_state_id_fkey FOREIGN KEY (flow_state_id) REFERENCES auth.flow_state(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_tokens scim_tokens_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_tokens
    ADD CONSTRAINT scim_tokens_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_users scim_users_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_users scim_users_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: sessions sessions_oauth_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_oauth_client_id_fkey FOREIGN KEY (oauth_client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: sso_domains sso_domains_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: webauthn_challenges webauthn_challenges_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: webauthn_credentials webauthn_credentials_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_credentials
    ADD CONSTRAINT webauthn_credentials_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: accounts accounts_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id);


--
-- Name: checkout_sessions checkout_sessions_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_sessions
    ADD CONSTRAINT checkout_sessions_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id);


--
-- Name: checkout_sessions checkout_sessions_dsl_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_sessions
    ADD CONSTRAINT checkout_sessions_dsl_id_fkey FOREIGN KEY (dsl_id) REFERENCES public.dsls(id);


--
-- Name: dsls dsls_horse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dsls
    ADD CONSTRAINT dsls_horse_id_fkey FOREIGN KEY (horse_id) REFERENCES public.horses(id);


--
-- Name: dsls dsls_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dsls
    ADD CONSTRAINT dsls_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.parties(id);


--
-- Name: dsls dsls_trainer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dsls
    ADD CONSTRAINT dsls_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES public.parties(id);


--
-- Name: party_roles party_roles_party_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.party_roles
    ADD CONSTRAINT party_roles_party_id_fkey FOREIGN KEY (party_id) REFERENCES public.parties(id) ON DELETE RESTRICT;


--
-- Name: sales sales_checkout_session_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_checkout_session_id_fkey FOREIGN KEY (checkout_session_id) REFERENCES public.checkout_sessions(id);


--
-- Name: sales sales_dsl_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_dsl_id_fkey FOREIGN KEY (dsl_id) REFERENCES public.dsls(id);


--
-- Name: sales sales_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.parties(id);


--
-- Name: sales sales_trainer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES public.parties(id);


--
-- Name: sales sales_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.accounts(id);


--
-- Name: bucket_lifecycle_states bucket_lifecycle_states_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.bucket_lifecycle_states
    ADD CONSTRAINT bucket_lifecycle_states_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id) ON DELETE CASCADE;


--
-- Name: iceberg_namespaces iceberg_namespaces_catalog_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.iceberg_namespaces
    ADD CONSTRAINT iceberg_namespaces_catalog_id_fkey FOREIGN KEY (catalog_id) REFERENCES storage.buckets_analytics(id) ON DELETE CASCADE;


--
-- Name: iceberg_tables iceberg_tables_catalog_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.iceberg_tables
    ADD CONSTRAINT iceberg_tables_catalog_id_fkey FOREIGN KEY (catalog_id) REFERENCES storage.buckets_analytics(id) ON DELETE CASCADE;


--
-- Name: iceberg_tables iceberg_tables_namespace_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.iceberg_tables
    ADD CONSTRAINT iceberg_tables_namespace_id_fkey FOREIGN KEY (namespace_id) REFERENCES storage.iceberg_namespaces(id) ON DELETE CASCADE;


--
-- Name: objects objects_bucketId_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT "objects_bucketId_fkey" FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_upload_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES storage.s3_multipart_uploads(id) ON DELETE CASCADE;


--
-- Name: vector_indexes vector_indexes_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.vector_indexes
    ADD CONSTRAINT vector_indexes_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets_vectors(id);


--
-- Name: audit_log_entries; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.audit_log_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: flow_state; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.flow_state ENABLE ROW LEVEL SECURITY;

--
-- Name: identities; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.identities ENABLE ROW LEVEL SECURITY;

--
-- Name: instances; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.instances ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_amr_claims; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_amr_claims ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_challenges; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_challenges ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_factors; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_factors ENABLE ROW LEVEL SECURITY;

--
-- Name: one_time_tokens; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.one_time_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: refresh_tokens; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.refresh_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_providers; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.saml_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_relay_states; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.saml_relay_states ENABLE ROW LEVEL SECURITY;

--
-- Name: schema_migrations; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.schema_migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: sessions; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sessions ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_domains; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sso_domains ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_providers; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sso_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts accounts_read_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY accounts_read_own ON public.accounts FOR SELECT USING ((auth.uid() = id));


--
-- Name: checkout_sessions; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.checkout_sessions ENABLE ROW LEVEL SECURITY;

--
-- Name: dsls; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.dsls ENABLE ROW LEVEL SECURITY;

--
-- Name: dsls dsls_read_published; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY dsls_read_published ON public.dsls FOR SELECT USING ((published = true));


--
-- Name: horses; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.horses ENABLE ROW LEVEL SECURITY;

--
-- Name: horses horses_read_public; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY horses_read_public ON public.horses FOR SELECT USING (true);


--
-- Name: parties; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.parties ENABLE ROW LEVEL SECURITY;

--
-- Name: party_roles; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.party_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: sales; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

--
-- Name: sales sales_read_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY sales_read_own ON public.sales FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: messages; Type: ROW SECURITY; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

--
-- Name: bucket_lifecycle_states; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.bucket_lifecycle_states ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets_analytics; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets_analytics ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets_vectors; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets_vectors ENABLE ROW LEVEL SECURITY;

--
-- Name: iceberg_namespaces; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.iceberg_namespaces ENABLE ROW LEVEL SECURITY;

--
-- Name: iceberg_tables; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.iceberg_tables ENABLE ROW LEVEL SECURITY;

--
-- Name: lifecycle_abandoned_artifacts; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.lifecycle_abandoned_artifacts ENABLE ROW LEVEL SECURITY;

--
-- Name: migrations; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: objects; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.s3_multipart_uploads ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads_parts; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.s3_multipart_uploads_parts ENABLE ROW LEVEL SECURITY;

--
-- Name: vector_indexes; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.vector_indexes ENABLE ROW LEVEL SECURITY;

--
-- Name: supabase_realtime; Type: PUBLICATION; Schema: -; Owner: postgres
--

CREATE PUBLICATION supabase_realtime WITH (publish = 'insert, update, delete, truncate');


ALTER PUBLICATION supabase_realtime OWNER TO postgres;

--
-- Name: SCHEMA auth; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA auth TO anon;
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT USAGE ON SCHEMA auth TO service_role;
GRANT ALL ON SCHEMA auth TO supabase_auth_admin;
GRANT ALL ON SCHEMA auth TO dashboard_user;
GRANT USAGE ON SCHEMA auth TO postgres;


--
-- Name: SCHEMA extensions; Type: ACL; Schema: -; Owner: postgres
--

GRANT USAGE ON SCHEMA extensions TO anon;
GRANT USAGE ON SCHEMA extensions TO authenticated;
GRANT USAGE ON SCHEMA extensions TO service_role;
GRANT ALL ON SCHEMA extensions TO dashboard_user;


--
-- Name: SCHEMA net; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA net TO supabase_functions_admin;
GRANT USAGE ON SCHEMA net TO postgres;
GRANT USAGE ON SCHEMA net TO anon;
GRANT USAGE ON SCHEMA net TO authenticated;
GRANT USAGE ON SCHEMA net TO service_role;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: SCHEMA realtime; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA realtime TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA realtime TO anon;
GRANT USAGE ON SCHEMA realtime TO service_role;
GRANT ALL ON SCHEMA realtime TO supabase_realtime_admin WITH GRANT OPTION;
GRANT USAGE ON SCHEMA realtime TO authenticated;


--
-- Name: SCHEMA storage; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA storage TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA storage TO anon;
GRANT USAGE ON SCHEMA storage TO authenticated;
GRANT USAGE ON SCHEMA storage TO service_role;
GRANT ALL ON SCHEMA storage TO supabase_storage_admin WITH GRANT OPTION;
GRANT ALL ON SCHEMA storage TO dashboard_user;


--
-- Name: SCHEMA supabase_functions; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA supabase_functions TO postgres;
GRANT USAGE ON SCHEMA supabase_functions TO anon;
GRANT USAGE ON SCHEMA supabase_functions TO authenticated;
GRANT USAGE ON SCHEMA supabase_functions TO service_role;
GRANT ALL ON SCHEMA supabase_functions TO supabase_functions_admin;


--
-- Name: SCHEMA vault; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA vault TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA vault TO service_role;


--
-- Name: FUNCTION email(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.email() TO dashboard_user;


--
-- Name: FUNCTION jwt(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.jwt() TO postgres;
GRANT ALL ON FUNCTION auth.jwt() TO dashboard_user;


--
-- Name: FUNCTION role(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.role() TO dashboard_user;


--
-- Name: FUNCTION uid(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.uid() TO dashboard_user;


--
-- Name: FUNCTION armor(bytea); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.armor(bytea) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.armor(bytea) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION armor(bytea, text[], text[]); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.armor(bytea, text[], text[]) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.armor(bytea, text[], text[]) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION crypt(text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.crypt(text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.crypt(text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION dearmor(text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.dearmor(text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.dearmor(text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION decrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION decrypt_iv(bytea, bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION digest(bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.digest(bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.digest(bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION digest(text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.digest(text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.digest(text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION encrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION encrypt_iv(bytea, bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION gen_random_bytes(integer); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.gen_random_bytes(integer) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.gen_random_bytes(integer) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION gen_random_uuid(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.gen_random_uuid() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.gen_random_uuid() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION gen_salt(text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.gen_salt(text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.gen_salt(text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION gen_salt(text, integer); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.gen_salt(text, integer) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.gen_salt(text, integer) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION grant_pg_cron_access(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION extensions.grant_pg_cron_access() FROM supabase_admin;
GRANT ALL ON FUNCTION extensions.grant_pg_cron_access() TO supabase_admin WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.grant_pg_cron_access() TO dashboard_user;


--
-- Name: FUNCTION grant_pg_graphql_access(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.grant_pg_graphql_access() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION grant_pg_net_access(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION extensions.grant_pg_net_access() FROM supabase_admin;
GRANT ALL ON FUNCTION extensions.grant_pg_net_access() TO supabase_admin WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.grant_pg_net_access() TO dashboard_user;


--
-- Name: FUNCTION hmac(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.hmac(bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.hmac(bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION hmac(text, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.hmac(text, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.hmac(text, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_armor_headers(text, OUT key text, OUT value text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_key_id(bytea); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_key_id(bytea) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_key_id(bytea) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_encrypt(text, bytea); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_encrypt(text, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_encrypt_bytea(bytea, bytea); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_pub_encrypt_bytea(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_decrypt(bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_decrypt(bytea, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_decrypt_bytea(bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_decrypt_bytea(bytea, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_encrypt(text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_encrypt(text, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_encrypt_bytea(bytea, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgp_sym_encrypt_bytea(bytea, text, text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgrst_ddl_watch(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgrst_ddl_watch() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgrst_drop_watch(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgrst_drop_watch() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION set_graphql_placeholder(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.set_graphql_placeholder() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v1(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_generate_v1() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v1mc(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_generate_v1mc() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1mc() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v3(namespace uuid, name text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v4(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_generate_v4() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_generate_v4() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v5(namespace uuid, name text); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_nil(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_nil() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_nil() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_ns_dns(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_ns_dns() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_ns_dns() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_ns_oid(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_ns_oid() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_ns_oid() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_ns_url(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_ns_url() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_ns_url() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_ns_x500(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.uuid_ns_x500() TO dashboard_user;
GRANT ALL ON FUNCTION extensions.uuid_ns_x500() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION graphql("operationName" text, query text, variables jsonb, extensions jsonb); Type: ACL; Schema: graphql_public; Owner: supabase_admin
--

GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO postgres;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO anon;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO authenticated;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO service_role;


--
-- Name: FUNCTION http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer); Type: ACL; Schema: net; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
GRANT ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin;
GRANT ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO postgres;
GRANT ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO anon;
GRANT ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO authenticated;
GRANT ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO service_role;


--
-- Name: FUNCTION http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer); Type: ACL; Schema: net; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
GRANT ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin;
GRANT ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO postgres;
GRANT ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO anon;
GRANT ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO authenticated;
GRANT ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO service_role;


--
-- Name: FUNCTION pg_reload_conf(); Type: ACL; Schema: pg_catalog; Owner: supabase_admin
--

GRANT ALL ON FUNCTION pg_catalog.pg_reload_conf() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION get_auth(p_usename text); Type: ACL; Schema: pgbouncer; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION pgbouncer.get_auth(p_usename text) FROM PUBLIC;
GRANT ALL ON FUNCTION pgbouncer.get_auth(p_usename text) TO pgbouncer;


--
-- Name: TABLE dsls; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.dsls TO anon;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.dsls TO authenticated;
GRANT ALL ON TABLE public.dsls TO service_role;


--
-- Name: FUNCTION close_dsl(p_dsl_id uuid, p_reason text, p_closed_by text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.close_dsl(p_dsl_id uuid, p_reason text, p_closed_by text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.close_dsl(p_dsl_id uuid, p_reason text, p_closed_by text) TO service_role;


--
-- Name: FUNCTION expire_checkout_stakes(); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.expire_checkout_stakes() FROM PUBLIC;
GRANT ALL ON FUNCTION public.expire_checkout_stakes() TO service_role;


--
-- Name: TABLE checkout_sessions; Type: ACL; Schema: public; Owner: postgres
--

GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.checkout_sessions TO anon;
GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.checkout_sessions TO authenticated;
GRANT SELECT,INSERT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.checkout_sessions TO service_role;


--
-- Name: FUNCTION record_checkout_acceptance(p_checkout_id uuid, p_declarations jsonb, p_typed_signature text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.record_checkout_acceptance(p_checkout_id uuid, p_declarations jsonb, p_typed_signature text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.record_checkout_acceptance(p_checkout_id uuid, p_declarations jsonb, p_typed_signature text) TO service_role;


--
-- Name: TABLE sales; Type: ACL; Schema: public; Owner: postgres
--

GRANT REFERENCES,TRIGGER,MAINTAIN ON TABLE public.sales TO anon;
GRANT SELECT,REFERENCES,TRIGGER,MAINTAIN ON TABLE public.sales TO authenticated;
GRANT SELECT,INSERT,REFERENCES,TRIGGER,MAINTAIN ON TABLE public.sales TO service_role;


--
-- Name: FUNCTION record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.record_sale_atomically(p_checkout_id uuid, p_stripe_session_id text, p_stripe_amount_total_cents integer, p_stripe_currency text, p_stripe_identity_id text) TO service_role;


--
-- Name: FUNCTION release_checkout_stake(p_checkout_id uuid, p_terminal text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.release_checkout_stake(p_checkout_id uuid, p_terminal text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.release_checkout_stake(p_checkout_id uuid, p_terminal text) TO service_role;


--
-- Name: FUNCTION reserve_checkout_stake(p_dsl_id uuid, p_account_id uuid, p_printed_name text, p_email text, p_horse_legal_name text, p_stake numeric, p_amount_nzd numeric, p_executed_date date, p_pds_markdown text, p_sa_markdown text, p_pds_hash text, p_sa_hash text, p_ttl_seconds integer); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.reserve_checkout_stake(p_dsl_id uuid, p_account_id uuid, p_printed_name text, p_email text, p_horse_legal_name text, p_stake numeric, p_amount_nzd numeric, p_executed_date date, p_pds_markdown text, p_sa_markdown text, p_pds_hash text, p_sa_hash text, p_ttl_seconds integer) FROM PUBLIC;
GRANT ALL ON FUNCTION public.reserve_checkout_stake(p_dsl_id uuid, p_account_id uuid, p_printed_name text, p_email text, p_horse_legal_name text, p_stake numeric, p_amount_nzd numeric, p_executed_date date, p_pds_markdown text, p_sa_markdown text, p_pds_hash text, p_sa_hash text, p_ttl_seconds integer) TO service_role;


--
-- Name: FUNCTION resolve_paid_unfulfilled(p_checkout_id uuid, p_resolved_by text, p_resolution text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.resolve_paid_unfulfilled(p_checkout_id uuid, p_resolved_by text, p_resolution text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.resolve_paid_unfulfilled(p_checkout_id uuid, p_resolved_by text, p_resolution text) TO service_role;


--
-- Name: FUNCTION sell_stake_atomically(p_dsl_id uuid, p_stake numeric); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.sell_stake_atomically(p_dsl_id uuid, p_stake numeric) FROM PUBLIC;
GRANT ALL ON FUNCTION public.sell_stake_atomically(p_dsl_id uuid, p_stake numeric) TO service_role;


--
-- Name: FUNCTION apply_rls(wal jsonb, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO anon;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO authenticated;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO service_role;


--
-- Name: FUNCTION broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) TO postgres;
GRANT ALL ON FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) TO dashboard_user;


--
-- Name: FUNCTION build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO postgres;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO anon;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO service_role;


--
-- Name: FUNCTION "cast"(val text, type_ regtype); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO postgres;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO dashboard_user;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO anon;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO authenticated;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO service_role;


--
-- Name: FUNCTION check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO postgres;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO anon;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO authenticated;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO service_role;


--
-- Name: FUNCTION check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO anon;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO authenticated;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO service_role;


--
-- Name: FUNCTION is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO postgres;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO anon;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO service_role;


--
-- Name: FUNCTION list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO dashboard_user;


--
-- Name: FUNCTION quote_wal2json(entity regclass); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO postgres;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO anon;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO authenticated;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO service_role;


--
-- Name: FUNCTION send(payload jsonb, event text, topic text, private boolean); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) TO dashboard_user;


--
-- Name: FUNCTION send_binary(payload bytea, event text, topic text, private boolean); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) TO dashboard_user;


--
-- Name: FUNCTION subscription_check_filters(); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO postgres;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO dashboard_user;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO anon;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO authenticated;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO service_role;


--
-- Name: FUNCTION to_regrole(role_name text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO postgres;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO anon;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO authenticated;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO service_role;


--
-- Name: FUNCTION topic(); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.topic() TO postgres;
GRANT ALL ON FUNCTION realtime.topic() TO dashboard_user;


--
-- Name: FUNCTION wal2json_escape_identifier(name text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.wal2json_escape_identifier(name text) TO postgres;
GRANT ALL ON FUNCTION realtime.wal2json_escape_identifier(name text) TO dashboard_user;


--
-- Name: FUNCTION delete_lifecycle_objects(object_ids uuid[]); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) TO postgres;
GRANT ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) TO service_role;


--
-- Name: FUNCTION protect_active_lifecycle_states(); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.protect_active_lifecycle_states() FROM PUBLIC;


--
-- Name: FUNCTION reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) TO postgres;
GRANT ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) TO service_role;


--
-- Name: FUNCTION wake_lifecycle_state(); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.wake_lifecycle_state() FROM PUBLIC;


--
-- Name: FUNCTION http_request(); Type: ACL; Schema: supabase_functions; Owner: supabase_functions_admin
--

REVOKE ALL ON FUNCTION supabase_functions.http_request() FROM PUBLIC;
GRANT ALL ON FUNCTION supabase_functions.http_request() TO postgres;
GRANT ALL ON FUNCTION supabase_functions.http_request() TO anon;
GRANT ALL ON FUNCTION supabase_functions.http_request() TO authenticated;
GRANT ALL ON FUNCTION supabase_functions.http_request() TO service_role;


--
-- Name: FUNCTION _crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea); Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT ALL ON FUNCTION vault._crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault._crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea) TO service_role;


--
-- Name: FUNCTION create_secret(new_secret text, new_name text, new_description text, new_key_id uuid); Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT ALL ON FUNCTION vault.create_secret(new_secret text, new_name text, new_description text, new_key_id uuid) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault.create_secret(new_secret text, new_name text, new_description text, new_key_id uuid) TO service_role;


--
-- Name: FUNCTION update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid); Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT ALL ON FUNCTION vault.update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault.update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid) TO service_role;


--
-- Name: TABLE audit_log_entries; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.audit_log_entries TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.audit_log_entries TO postgres;
GRANT SELECT ON TABLE auth.audit_log_entries TO postgres WITH GRANT OPTION;


--
-- Name: TABLE custom_oauth_providers; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.custom_oauth_providers TO postgres;
GRANT ALL ON TABLE auth.custom_oauth_providers TO dashboard_user;


--
-- Name: TABLE flow_state; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.flow_state TO postgres;
GRANT SELECT ON TABLE auth.flow_state TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.flow_state TO dashboard_user;


--
-- Name: TABLE identities; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.identities TO postgres;
GRANT SELECT ON TABLE auth.identities TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.identities TO dashboard_user;


--
-- Name: TABLE instances; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.instances TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.instances TO postgres;
GRANT SELECT ON TABLE auth.instances TO postgres WITH GRANT OPTION;


--
-- Name: TABLE mfa_amr_claims; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_amr_claims TO postgres;
GRANT SELECT ON TABLE auth.mfa_amr_claims TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_amr_claims TO dashboard_user;


--
-- Name: TABLE mfa_challenges; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_challenges TO postgres;
GRANT SELECT ON TABLE auth.mfa_challenges TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_challenges TO dashboard_user;


--
-- Name: TABLE mfa_factors; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_factors TO postgres;
GRANT SELECT ON TABLE auth.mfa_factors TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_factors TO dashboard_user;


--
-- Name: TABLE mfa_recovery_code_sets; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.mfa_recovery_code_sets TO postgres;
GRANT ALL ON TABLE auth.mfa_recovery_code_sets TO dashboard_user;


--
-- Name: TABLE mfa_recovery_codes; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.mfa_recovery_codes TO postgres;
GRANT ALL ON TABLE auth.mfa_recovery_codes TO dashboard_user;


--
-- Name: TABLE oauth_authorizations; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_authorizations TO postgres;
GRANT ALL ON TABLE auth.oauth_authorizations TO dashboard_user;


--
-- Name: TABLE oauth_client_states; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_client_states TO postgres;
GRANT ALL ON TABLE auth.oauth_client_states TO dashboard_user;


--
-- Name: TABLE oauth_clients; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_clients TO postgres;
GRANT ALL ON TABLE auth.oauth_clients TO dashboard_user;


--
-- Name: TABLE oauth_consents; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_consents TO postgres;
GRANT ALL ON TABLE auth.oauth_consents TO dashboard_user;


--
-- Name: TABLE one_time_tokens; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.one_time_tokens TO postgres;
GRANT SELECT ON TABLE auth.one_time_tokens TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.one_time_tokens TO dashboard_user;


--
-- Name: TABLE refresh_tokens; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.refresh_tokens TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.refresh_tokens TO postgres;
GRANT SELECT ON TABLE auth.refresh_tokens TO postgres WITH GRANT OPTION;


--
-- Name: SEQUENCE refresh_tokens_id_seq; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON SEQUENCE auth.refresh_tokens_id_seq TO dashboard_user;
GRANT ALL ON SEQUENCE auth.refresh_tokens_id_seq TO postgres;


--
-- Name: TABLE saml_providers; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.saml_providers TO postgres;
GRANT SELECT ON TABLE auth.saml_providers TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.saml_providers TO dashboard_user;


--
-- Name: TABLE saml_relay_states; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.saml_relay_states TO postgres;
GRANT SELECT ON TABLE auth.saml_relay_states TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.saml_relay_states TO dashboard_user;


--
-- Name: TABLE schema_migrations; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT SELECT ON TABLE auth.schema_migrations TO postgres WITH GRANT OPTION;


--
-- Name: TABLE scim_tokens; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.scim_tokens TO postgres;
GRANT ALL ON TABLE auth.scim_tokens TO dashboard_user;


--
-- Name: TABLE scim_users; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.scim_users TO postgres;
GRANT ALL ON TABLE auth.scim_users TO dashboard_user;


--
-- Name: TABLE sessions; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sessions TO postgres;
GRANT SELECT ON TABLE auth.sessions TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sessions TO dashboard_user;


--
-- Name: TABLE sso_domains; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sso_domains TO postgres;
GRANT SELECT ON TABLE auth.sso_domains TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sso_domains TO dashboard_user;


--
-- Name: TABLE sso_providers; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sso_providers TO postgres;
GRANT SELECT ON TABLE auth.sso_providers TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sso_providers TO dashboard_user;


--
-- Name: TABLE users; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.users TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.users TO postgres;
GRANT SELECT ON TABLE auth.users TO postgres WITH GRANT OPTION;


--
-- Name: TABLE webauthn_challenges; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.webauthn_challenges TO postgres;
GRANT ALL ON TABLE auth.webauthn_challenges TO dashboard_user;


--
-- Name: TABLE webauthn_credentials; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.webauthn_credentials TO postgres;
GRANT ALL ON TABLE auth.webauthn_credentials TO dashboard_user;


--
-- Name: TABLE pg_stat_statements; Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON TABLE extensions.pg_stat_statements TO postgres WITH GRANT OPTION;


--
-- Name: TABLE pg_stat_statements_info; Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON TABLE extensions.pg_stat_statements_info TO postgres WITH GRANT OPTION;


--
-- Name: TABLE accounts; Type: ACL; Schema: public; Owner: postgres
--

GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.accounts TO anon;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.accounts TO authenticated;
GRANT ALL ON TABLE public.accounts TO service_role;


--
-- Name: TABLE horses; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.horses TO anon;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.horses TO authenticated;
GRANT ALL ON TABLE public.horses TO service_role;


--
-- Name: TABLE parties; Type: ACL; Schema: public; Owner: postgres
--

GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.parties TO anon;
GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.parties TO authenticated;
GRANT ALL ON TABLE public.parties TO service_role;


--
-- Name: TABLE party_roles; Type: ACL; Schema: public; Owner: postgres
--

GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.party_roles TO anon;
GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.party_roles TO authenticated;
GRANT ALL ON TABLE public.party_roles TO service_role;


--
-- Name: TABLE messages; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages TO postgres;
GRANT ALL ON TABLE realtime.messages TO dashboard_user;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO anon;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO service_role;


--
-- Name: TABLE messages_2026_11_21; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_21 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_21 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_22; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_22 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_22 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_23; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_23 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_23 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_24; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_24 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_24 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_25; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_25 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_25 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_26; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_26 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_26 TO dashboard_user;


--
-- Name: TABLE messages_2026_11_27; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.messages_2026_11_27 TO postgres;
GRANT ALL ON TABLE realtime.messages_2026_11_27 TO dashboard_user;


--
-- Name: TABLE schema_migrations; Type: ACL; Schema: realtime; Owner: supabase_admin
--

GRANT ALL ON TABLE realtime.schema_migrations TO postgres;
GRANT ALL ON TABLE realtime.schema_migrations TO dashboard_user;


--
-- Name: TABLE subscription; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.subscription TO postgres;
GRANT ALL ON TABLE realtime.subscription TO dashboard_user;
GRANT SELECT ON TABLE realtime.subscription TO anon;
GRANT SELECT ON TABLE realtime.subscription TO authenticated;
GRANT SELECT ON TABLE realtime.subscription TO service_role;


--
-- Name: SEQUENCE subscription_id_seq; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON SEQUENCE realtime.subscription_id_seq TO postgres;
GRANT ALL ON SEQUENCE realtime.subscription_id_seq TO dashboard_user;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO anon;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO service_role;


--
-- Name: TABLE bucket_lifecycle_states; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.bucket_lifecycle_states TO postgres;
GRANT ALL ON TABLE storage.bucket_lifecycle_states TO service_role;


--
-- Name: TABLE buckets; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.buckets TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE storage.buckets TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets TO anon;


--
-- Name: TABLE buckets_analytics; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.buckets_analytics TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets_analytics TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets_analytics TO anon;


--
-- Name: TABLE buckets_vectors; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT SELECT ON TABLE storage.buckets_vectors TO service_role;
GRANT SELECT ON TABLE storage.buckets_vectors TO anon;
GRANT SELECT ON TABLE storage.buckets_vectors TO authenticated;


--
-- Name: TABLE iceberg_namespaces; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.iceberg_namespaces TO service_role;
GRANT SELECT ON TABLE storage.iceberg_namespaces TO authenticated;
GRANT SELECT ON TABLE storage.iceberg_namespaces TO anon;


--
-- Name: TABLE iceberg_tables; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.iceberg_tables TO service_role;
GRANT SELECT ON TABLE storage.iceberg_tables TO authenticated;
GRANT SELECT ON TABLE storage.iceberg_tables TO anon;


--
-- Name: TABLE lifecycle_abandoned_artifacts; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.lifecycle_abandoned_artifacts TO postgres;
GRANT ALL ON TABLE storage.lifecycle_abandoned_artifacts TO service_role;


--
-- Name: TABLE objects; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.objects TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE storage.objects TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.objects TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.objects TO anon;


--
-- Name: TABLE s3_multipart_uploads; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.s3_multipart_uploads TO service_role;
GRANT SELECT ON TABLE storage.s3_multipart_uploads TO authenticated;
GRANT SELECT ON TABLE storage.s3_multipart_uploads TO anon;


--
-- Name: TABLE s3_multipart_uploads_parts; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.s3_multipart_uploads_parts TO service_role;
GRANT SELECT ON TABLE storage.s3_multipart_uploads_parts TO authenticated;
GRANT SELECT ON TABLE storage.s3_multipart_uploads_parts TO anon;


--
-- Name: TABLE vector_indexes; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT SELECT ON TABLE storage.vector_indexes TO service_role;
GRANT SELECT ON TABLE storage.vector_indexes TO anon;
GRANT SELECT ON TABLE storage.vector_indexes TO authenticated;


--
-- Name: TABLE hooks; Type: ACL; Schema: supabase_functions; Owner: supabase_functions_admin
--

GRANT ALL ON TABLE supabase_functions.hooks TO postgres;
GRANT ALL ON TABLE supabase_functions.hooks TO anon;
GRANT ALL ON TABLE supabase_functions.hooks TO authenticated;
GRANT ALL ON TABLE supabase_functions.hooks TO service_role;


--
-- Name: SEQUENCE hooks_id_seq; Type: ACL; Schema: supabase_functions; Owner: supabase_functions_admin
--

GRANT ALL ON SEQUENCE supabase_functions.hooks_id_seq TO postgres;
GRANT ALL ON SEQUENCE supabase_functions.hooks_id_seq TO anon;
GRANT ALL ON SEQUENCE supabase_functions.hooks_id_seq TO authenticated;
GRANT ALL ON SEQUENCE supabase_functions.hooks_id_seq TO service_role;


--
-- Name: TABLE migrations; Type: ACL; Schema: supabase_functions; Owner: supabase_functions_admin
--

GRANT ALL ON TABLE supabase_functions.migrations TO postgres;
GRANT ALL ON TABLE supabase_functions.migrations TO anon;
GRANT ALL ON TABLE supabase_functions.migrations TO authenticated;
GRANT ALL ON TABLE supabase_functions.migrations TO service_role;


--
-- Name: TABLE secrets; Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT SELECT,REFERENCES,DELETE,TRUNCATE ON TABLE vault.secrets TO postgres WITH GRANT OPTION;
GRANT SELECT,DELETE ON TABLE vault.secrets TO service_role;


--
-- Name: TABLE decrypted_secrets; Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT SELECT,REFERENCES,DELETE,TRUNCATE ON TABLE vault.decrypted_secrets TO postgres WITH GRANT OPTION;
GRANT SELECT,DELETE ON TABLE vault.decrypted_secrets TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: auth; Owner: supabase_auth_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON SEQUENCES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: auth; Owner: supabase_auth_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON FUNCTIONS TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: auth; Owner: supabase_auth_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON TABLES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: extensions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON SEQUENCES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: extensions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON FUNCTIONS TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: extensions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON TABLES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: graphql; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: graphql; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: graphql; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: graphql_public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: graphql_public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: graphql_public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT UPDATE ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT UPDATE ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT UPDATE ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: realtime; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON SEQUENCES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: realtime; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON FUNCTIONS TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: realtime; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON TABLES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: storage; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: storage; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: storage; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: supabase_functions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: supabase_functions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: supabase_functions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA supabase_functions GRANT ALL ON TABLES TO service_role;


--
-- Name: issue_graphql_placeholder; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_graphql_placeholder ON sql_drop
         WHEN TAG IN ('DROP EXTENSION')
   EXECUTE FUNCTION extensions.set_graphql_placeholder();


ALTER EVENT TRIGGER issue_graphql_placeholder OWNER TO supabase_admin;

--
-- Name: issue_pg_cron_access; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_pg_cron_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_cron_access();


ALTER EVENT TRIGGER issue_pg_cron_access OWNER TO supabase_admin;

--
-- Name: issue_pg_graphql_access; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_pg_graphql_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_graphql_access();


ALTER EVENT TRIGGER issue_pg_graphql_access OWNER TO supabase_admin;

--
-- Name: issue_pg_net_access; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_pg_net_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_net_access();


ALTER EVENT TRIGGER issue_pg_net_access OWNER TO supabase_admin;

--
-- Name: pgrst_ddl_watch; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER pgrst_ddl_watch ON ddl_command_end
   EXECUTE FUNCTION extensions.pgrst_ddl_watch();


ALTER EVENT TRIGGER pgrst_ddl_watch OWNER TO supabase_admin;

--
-- Name: pgrst_drop_watch; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER pgrst_drop_watch ON sql_drop
   EXECUTE FUNCTION extensions.pgrst_drop_watch();


ALTER EVENT TRIGGER pgrst_drop_watch OWNER TO supabase_admin;

--
-- PostgreSQL database dump complete
--

\unrestrict 9Fmug9VQVupqflqjlmyClhfhXu0aVqxEQKNlBA3N0Wxi0pNHPwTCrejRLanjSq9

