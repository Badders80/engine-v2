-- 00039_public_privilege_hardening.sql
-- The launch pilot was restored from an older database that carried broad
-- default anon/authenticated table grants, including parties.contact and
-- parties.other. RLS blocked writes by policy, but the grants were wider than
-- the intended read-only public surface. Reset the table ACLs and regrant only
-- the columns and tables the website may read.

revoke all on table
  public.accounts,
  public.checkout_sessions,
  public.dsls,
  public.horses,
  public.parties,
  public.party_roles,
  public.sale_followups,
  public.sales
from anon, authenticated;

grant select on public.horses, public.dsls to anon, authenticated;
grant select on public.accounts, public.sales, public.sale_followups to authenticated;

grant select (
  id,
  display_name,
  company,
  location,
  website,
  bio,
  achievements,
  x_url,
  facebook_url,
  instagram_url,
  links
) on public.parties to anon, authenticated;
