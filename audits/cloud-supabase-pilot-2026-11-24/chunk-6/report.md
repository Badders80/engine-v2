# Chunk 6 durability proof

Status: **PASS**

- Active pilot: `sjzhbssggonojtodcuzb`
- Disposable target: `bnxytinikttypaxixemw`
- Checks passed: 89
- Checks failed or not run: 0

## Check summary

```text
chunk5_accepted	PASS	ACCEPTED
project_ref	PASS	sjzhbssggonojtodcuzb
project_status	PASS	ACTIVE_HEALTHY
local_source_before	PASS	c90b902d0ca917989f8e0ae7a22e0ae4666aabd24b4f48907054224eb40adf2a
pilot_password_file	PASS	mode 600
pilot_password_loaded	PASS	loaded
backup_capability	PASS	PITR unavailable; logical backup required
branch_capability	PASS	no preview branches
pilot_pooler	PASS	aws-1-ap-southeast-2.pooler.supabase.com
backup	PASS	45931 bytes
pilot_pause	PASS	INACTIVE
temp_project	PASS	reused bnxytinikttypaxixemw
temp_resume	PASS	ACTIVE_HEALTHY
temp_link	PASS	bnxytinikttypaxixemw
temp_connection	PASS	aws-0-ap-southeast-2.pooler.supabase.com
restore_schema	PASS	schema replayed
temp_schema_grants	PASS	schema usage restored
temp_data_reset	PASS	public data cleared
restore	PASS	backup restored
restore_integrity_refs	PASS	0 orphan references
restore_integrity_roles	PASS	0 invalid DSL party roles
restored_schema	PASS	00033
restored_count_horses	PASS	6
restored_count_parties	PASS	4
restored_count_party_roles	PASS	5
restored_count_dsls	PASS	1
restored_zero_sales	PASS	0
restored_zero_checkout_sessions	PASS	0
restored_hash_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
restored_order_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
restored_pedigree_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
restored_hash_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
restored_order_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
restored_pedigree_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
restored_hash_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
restored_order_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
restored_pedigree_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
restored_hash_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
restored_order_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
restored_pedigree_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
restored_hash_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
restored_order_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
restored_pedigree_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
restored_hash_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
restored_order_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
restored_pedigree_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
restored_mulan_dsl	PASS	60.00|65.00|5.00|0.50|0.50|75.00|2027-06-30
restored_anon_published	PASS	1
restored_anon_private	PASS	0
restored_anon_operator_private	PASS	401
temp_reset	PASS	public and migration history cleared
temp_migrations	PASS	db push completed
temp_seed_run_1	PASS	seed.sql executed
temp_seed_run_2	PASS	seed.sql executed idempotently
replayed_schema	PASS	00033
replayed_count_horses	PASS	6
replayed_count_parties	PASS	4
replayed_count_party_roles	PASS	5
replayed_count_dsls	PASS	1
replayed_zero_sales	PASS	0
replayed_zero_checkout_sessions	PASS	0
replayed_hash_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
replayed_order_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
replayed_pedigree_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
replayed_hash_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
replayed_order_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
replayed_pedigree_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
replayed_hash_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
replayed_order_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
replayed_pedigree_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
replayed_hash_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
replayed_order_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
replayed_pedigree_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
replayed_hash_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
replayed_order_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
replayed_pedigree_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
replayed_hash_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
replayed_order_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
replayed_pedigree_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
replayed_mulan_dsl	PASS	60.00|65.00|5.00|0.50|0.50|75.00|2027-06-30
replayed_anon_published	PASS	1
replayed_anon_private	PASS	0
replayed_anon_operator_private	PASS	401
temp_pause	PASS	INACTIVE
pilot_resume	PASS	ACTIVE_HEALTHY
pilot_link	PASS	sjzhbssggonojtodcuzb
pilot_after_schema	PASS	00033
pilot_after_counts	PASS	6/4/5/1/0/0
local_source_after	PASS	c90b902d0ca917989f8e0ae7a22e0ae4666aabd24b4f48907054224eb40adf2a
```

Credentials and backup contents are intentionally omitted.
