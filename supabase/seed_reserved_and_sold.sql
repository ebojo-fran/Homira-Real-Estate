-- Supplement homira_clients and homira_bookings (plus property_statuses/transactions if present)
-- to reflect the 10 properties that are already Reserved or Sold on the HOMIRA website.
-- Run this in the Supabase SQL Editor.

create extension if not exists pgcrypto;

do $$
declare
  seed_rows jsonb := '[
    {"id":"11111111-1111-4111-8111-111111111075","name":"Patricia Morales","phone":"+63 917 812 3401","email":"patricia.morales@example.com","property_id":"1075","agent_id":"a1","viewing_ref":"VW-1075A1","viewing_date":"2026-12-02","viewing_time":"10:00 AM","status":"Reserved","plan_id":"A","pay_option":"term","term":10,"amount_paid":50000,"remaining":22980000,"receipt_no":"HMR-107501"},
    {"id":"11111111-1111-4111-8111-111111111149","name":"Gabriel Bautista","phone":"+63 917 823 4512","email":"gabriel.bautista@example.com","property_id":"1149","agent_id":"a2","viewing_ref":"VW-1149A2","viewing_date":"2026-11-25","viewing_time":"2:00 PM","status":"Sold","plan_id":"B","pay_option":"full","term":10,"amount_paid":27960000,"remaining":0,"receipt_no":"HMR-114902"},
    {"id":"11111111-1111-4111-8111-111111111260","name":"Clarisse Navarro","phone":"+63 917 834 5623","email":"clarisse.navarro@example.com","property_id":"1260","agent_id":"a7","viewing_ref":"VW-1260A7","viewing_date":"2026-12-05","viewing_time":"11:00 AM","status":"Reserved","plan_id":"B","pay_option":"term","term":15,"amount_paid":2311000,"remaining":20799000,"receipt_no":"HMR-126003"},
    {"id":"11111111-1111-4111-8111-111111111408","name":"Rafael Villanueva","phone":"+63 917 845 6734","email":"rafael.villanueva@example.com","property_id":"1408","agent_id":"a1","viewing_ref":"VW-1408A1","viewing_date":"2026-11-28","viewing_time":"3:00 PM","status":"Sold","plan_id":"A","pay_option":"full","term":10,"amount_paid":21980000,"remaining":0,"receipt_no":"HMR-140804"},
    {"id":"11111111-1111-4111-8111-111111111482","name":"Camille Uy","phone":"+63 917 856 7845","email":"camille.uy@example.com","property_id":"1482","agent_id":"a3","viewing_ref":"VW-1482A3","viewing_date":"2026-12-06","viewing_time":"9:00 AM","status":"Reserved","plan_id":"A","pay_option":"term","term":10,"amount_paid":50000,"remaining":26250000,"receipt_no":"HMR-148205"},
    {"id":"11111111-1111-4111-8111-111111111630","name":"Marco Lim","phone":"+63 917 867 8956","email":"marco.lim@example.com","property_id":"1630","agent_id":"a6","viewing_ref":"VW-1630A6","viewing_date":"2026-11-30","viewing_time":"1:00 PM","status":"Sold","plan_id":"B","pay_option":"full","term":10,"amount_paid":25180000,"remaining":0,"receipt_no":"HMR-163006"},
    {"id":"11111111-1111-4111-8111-111111111741","name":"Bianca Soriano","phone":"+63 917 878 9067","email":"bianca.soriano@example.com","property_id":"1741","agent_id":"a8","viewing_ref":"VW-1741A8","viewing_date":"2026-12-08","viewing_time":"4:00 PM","status":"Reserved","plan_id":"B","pay_option":"term","term":20,"amount_paid":2033000,"remaining":18297000,"receipt_no":"HMR-174107"},
    {"id":"11111111-1111-4111-8111-111111112000","name":"Lorenzo Dizon","phone":"+63 917 889 0178","email":"lorenzo.dizon@example.com","property_id":"2000","agent_id":"a4","viewing_ref":"VW-2000A4","viewing_date":"2026-12-09","viewing_time":"10:00 AM","status":"Reserved","plan_id":"A","pay_option":"term","term":10,"amount_paid":50000,"remaining":25940000,"receipt_no":"HMR-200008"},
    {"id":"11111111-1111-4111-8111-111111112111","name":"Sofia Aquino","phone":"+63 917 890 1289","email":"sofia.aquino@example.com","property_id":"2111","agent_id":"a5","viewing_ref":"VW-2111A5","viewing_date":"2026-12-01","viewing_time":"2:00 PM","status":"Sold","plan_id":"A","pay_option":"full","term":10,"amount_paid":22400000,"remaining":0,"receipt_no":"HMR-211109"},
    {"id":"11111111-1111-4111-8111-111111112222","name":"Daniel Ocampo","phone":"+63 917 801 2390","email":"daniel.ocampo@example.com","property_id":"2222","agent_id":"a4","viewing_ref":"VW-2222A4","viewing_date":"2026-12-10","viewing_time":"3:00 PM","status":"Reserved","plan_id":"B","pay_option":"term","term":15,"amount_paid":2853000,"remaining":25677000,"receipt_no":"HMR-222210"}
  ]'::jsonb;
  r jsonb;
  uid uuid;
begin
  for r in select * from jsonb_array_elements(seed_rows)
  loop
    uid := (r ->> 'id')::uuid;

    -- 1. Ensure matching auth.users row exists (password: Homira2025!)
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    )
    values (
      '00000000-0000-0000-0000-000000000000',
      uid,
      'authenticated',
      'authenticated',
      r ->> 'email',
      crypt('Homira2025!', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('name', r ->> 'name', 'phone', r ->> 'phone'),
      now(),
      now()
    )
    on conflict (id) do nothing;

    -- 2. Upsert into homira_clients
    insert into public.homira_clients (id, name, phone, email)
    values (uid, r ->> 'name', r ->> 'phone', r ->> 'email')
    on conflict (id) do update
      set name = excluded.name,
          phone = excluded.phone,
          email = excluded.email;

    -- 3. Insert into homira_bookings
    insert into public.homira_bookings (viewing_ref, client_id, property_id, agent_id, viewing_date, viewing_time)
    values (
      r ->> 'viewing_ref',
      uid,
      r ->> 'property_id',
      r ->> 'agent_id',
      r ->> 'viewing_date',
      r ->> 'viewing_time'
    )
    on conflict (viewing_ref) do nothing;

    -- 4. Also seed property_statuses and transactions if those tables exist
    if to_regclass('public.property_statuses') is not null then
      insert into public.property_statuses (property_id, status)
      values (r ->> 'property_id', r ->> 'status')
      on conflict (property_id) do update set status = excluded.status;
    end if;

    if to_regclass('public.transactions') is not null then
      insert into public.transactions (
        receipt_no, client_id, property_id, agent_id, plan_id, pay_option, term,
        method, monthly_method, amount_paid, remaining, status,
        client_name, client_email, client_phone, viewing, viewing_ref
      )
      values (
        r ->> 'receipt_no',
        uid,
        r ->> 'property_id',
        r ->> 'agent_id',
        r ->> 'plan_id',
        r ->> 'pay_option',
        (r ->> 'term')::integer,
        'Online · GCash',
        case when (r ->> 'pay_option') = 'term' then 'Cash at HOMIRA office' else null end,
        (r ->> 'amount_paid')::numeric,
        (r ->> 'remaining')::numeric,
        r ->> 'status',
        r ->> 'name',
        r ->> 'email',
        r ->> 'phone',
        (r ->> 'viewing_date') || ' · ' || (r ->> 'viewing_time'),
        r ->> 'viewing_ref'
      )
      on conflict (receipt_no) do nothing;
    end if;
  end loop;
end $$;
