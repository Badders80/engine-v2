# Chunk 3 cloud parity gate

Status: **PASS**

- Protected local target: `postgresql://postgres:postgres@127.0.0.1:54422/postgres`
- Disposable full Supabase stack: isolated on ports 54721-54727
- Cloud linked target: `rkcptsghxovoeaycabah` (pre-migration rejection expected)
- Checks passed: 87
- Checks failed or not run: 0

## Check summary

```text
local_schema_version	PASS	00033
local_count_horses	PASS	6
local_count_parties	PASS	4
local_count_party_roles	PASS	5
local_count_dsls	PASS	1
local_zero_sales	PASS	0
local_zero_checkout_sessions	PASS	0
local_hash_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
local_order_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
local_pedigree_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
local_hash_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
local_order_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
local_pedigree_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
local_hash_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
local_order_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
local_pedigree_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
local_hash_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
local_order_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
local_pedigree_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
local_hash_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
local_order_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
local_pedigree_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
local_hash_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
local_order_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
local_pedigree_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
local_mulan_dsl	PASS	60.00|65.00|5.00|0.50|0.50|75.00|2027-06-30
r2_mulan-the-brave/01	PASS	200
r2_mulan-the-brave/02	PASS	200
r2_mulan-the-brave/03	PASS	200
r2_i-stole-a-manolo/01	PASS	200
r2_i-stole-a-manolo/02	PASS	200
r2_i-stole-a-manolo/03	PASS	200
r2_i-stole-a-manolo/04	PASS	200
r2_lady-ketchikan/01	PASS	200
r2_lady-ketchikan/02	PASS	200
r2_lady-ketchikan/03	PASS	200
r2_lady-ketchikan/04	PASS	200
r2_lady-ketchikan/05	PASS	200
r2_lady-ketchikan/06	PASS	200
r2_first-gear/01	PASS	200
r2_first-gear/02	PASS	200
r2_first-gear/03	PASS	200
r2_first-gear/04	PASS	200
r2_prudentia/01	PASS	200
r2_prudentia/02	PASS	200
r2_prudentia/03	PASS	200
r2_prudentia/04	PASS	200
r2_prudentia/05	PASS	200
r2_hottathanafantasy/01	PASS	200
r2_hottathanafantasy/02	PASS	200
r2_overall	PASS	all 24 objects
local_source_unchanged	PASS	87022bbd77b62fff4a17926d0b09fed05b1f7fc4906ce366e576d12232450ee1
disposable_stack_start	PASS	isolated full Supabase stack
disposable_schema_version	PASS	00033
disposable_count_horses	PASS	6
disposable_count_parties	PASS	4
disposable_count_party_roles	PASS	5
disposable_count_dsls	PASS	1
disposable_zero_sales	PASS	0
disposable_zero_checkout_sessions	PASS	0
disposable_hash_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
disposable_order_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
disposable_pedigree_ed4560e3-3039-4c04-97aa-e52801d9e3db	PASS	Mulan The Brave (NZ)
disposable_hash_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
disposable_order_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
disposable_pedigree_fa4c599a-eb47-48a1-8c56-b7f8d460f038	PASS	I Stole A Manolo (NZ)
disposable_hash_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
disposable_order_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
disposable_pedigree_afa51a15-5fc3-4b75-aab5-ec2aed5468a9	PASS	Lady Ketchikan (NZ)
disposable_hash_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
disposable_order_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
disposable_pedigree_ddde8e6c-d44f-4db9-9dd0-03160d7209cb	PASS	First Gear (NZ)
disposable_hash_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
disposable_order_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
disposable_pedigree_cdc6a2bd-7727-4445-854b-db28a302023c	PASS	Prudentia (NZ)
disposable_hash_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
disposable_order_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
disposable_pedigree_d9442d9d-9ae5-4561-812b-d3b651ff0d0d	PASS	Hottathanafantasy (NZ)
disposable_mulan_dsl	PASS	60.00|65.00|5.00|0.50|0.50|75.00|2027-06-30
disposable_unpublished_fixture	PASS	00000000-0000-4000-8000-000000000001
anon_published	PASS	1
anon_private	PASS	0
service_private	PASS	1
anon_write_denied	PASS	401
service_write_reaches_constraints	PASS	400
write_boundary_no_mutation	PASS	6
cloud_pre_migration	PASS	expected: 00033 not yet applied
```

Keys and connection credentials are intentionally omitted.
