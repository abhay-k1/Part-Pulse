-- PartPulse Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor: https://pkpayktflsmkurvgfeeg.supabase.co

create extension if not exists "pgcrypto";

create table if not exists public.factories (
  id text primary key,
  name text not null,
  area text not null,
  sector text not null,
  lat double precision not null,
  lon double precision not null,
  contact_name text not null,
  phone text not null,
  hourly_downtime_cost_inr integer not null default 18000,
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  area text not null,
  type text not null default 'Industrial Dealer',
  lat double precision not null,
  lon double precision not null,
  contact_name text not null,
  phone text not null,
  whatsapp_number text,
  median_reply_minutes integer not null default 10,
  confirmed_deliveries integer not null default 0,
  accurate_deliveries integer not null default 0,
  is_new boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id text primary key,
  supplier_id text not null references public.suppliers(id) on delete cascade,
  part_number text not null,
  display_name text not null,
  quantity integer not null check (quantity >= 0),
  condition text not null check (condition in ('New', 'Used', 'Refurbished')),
  price_inr numeric(12, 2) not null default 0,
  last_verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_listings_supplier_part on public.listings (supplier_id, part_number);

create table if not exists public.emergency_requests (
  id text primary key,
  factory_id text not null references public.factories(id),
  part_query text not null,
  canonical_part_number text not null,
  quantity integer not null check (quantity >= 1),
  urgency text not null check (urgency in ('critical', 'high', 'normal')),
  line_note text not null default '',
  active_ring smallint not null check (active_ring in (1, 2, 3)) default 1,
  status text not null check (status in ('searching', 'accepted', 'confirmed', 'fallback', 'cancelled')) default 'searching',
  accepted_supplier_id text references public.suppliers(id),
  accepted_listing_id text references public.listings(id),
  engineer_approved_risky boolean not null default false,
  delivery_confirmed boolean not null default false,
  part_was_actually_there boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_requests_factory_created on public.emergency_requests (factory_id, created_at desc);

create table if not exists public.request_pings (
  id uuid primary key default gen_random_uuid(),
  request_id text not null references public.emergency_requests(id) on delete cascade,
  supplier_id text not null references public.suppliers(id),
  listing_id text not null references public.listings(id),
  ring smallint not null check (ring in (1, 2, 3)),
  status text not null check (status in ('pending', 'accepted', 'declined', 'not_in_stock')) default 'pending',
  pinged_at timestamptz not null default now(),
  responded_at timestamptz,
  quoted_price_inr numeric(12, 2),
  quoted_quantity integer,
  unique (request_id, supplier_id)
);

create table if not exists public.whatsapp_messages (
  id text primary key,
  sender text not null check (sender in ('system', 'supplier', 'bot')),
  supplier_id text references public.suppliers(id),
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('factory', 'supplier')) default 'factory',
  organization_id text,
  organization_name text not null default '',
  refresh_token_hash text,
  created_at timestamptz not null default now()
);

-- Seed 5 Pune/MIHAN Factories
insert into public.factories (id, name, area, sector, lat, lon, contact_name, phone, hourly_downtime_cost_inr)
values
  ('fac-bhosale', 'Bhosale Auto Components · Plant 2', 'Bhosari MIDC, Pune', 'Automotive Machining', 18.6298, 73.8476, 'Vikram Bhosale', '+91 98220 41201', 18500),
  ('fac-chakan-gears', 'Chakan Precision Gears Pvt Ltd', 'Chakan MIDC Phase II, Pune', 'Gearbox & Transmission', 18.7606, 73.8636, 'Sneha Kulkarni', '+91 98231 55012', 24000),
  ('fac-talegaon-stamp', 'Talegaon Stamping Works', 'Talegaon MIDC, Pune', 'Sheet Metal Press', 18.7351, 73.6758, 'Rajesh Deshmukh', '+91 98500 77834', 21000),
  ('fac-pimpri-poly', 'Pimpri Polymer Moulders', 'Pimpri Industrial Estate, Pune', 'Injection Moulding', 18.6279, 73.8009, 'Anil Joshi', '+91 97654 31908', 14500),
  ('fac-mihan-agro', 'MIHAN Agro & Cold Packaging', 'MIHAN SEZ, Nagpur (Cluster Pilot)', 'Automated Packaging', 21.0596, 79.0432, 'Prakash Sawant', '+91 94221 88210', 16000)
on conflict (id) do nothing;

-- Seed 8 Pune Suppliers
insert into public.suppliers (id, name, area, type, lat, lon, contact_name, phone, whatsapp_number, median_reply_minutes, confirmed_deliveries, accurate_deliveries, is_new)
values
  ('sup-kulkarni', 'Kulkarni Bearing House', 'Sector 7, Bhosari MIDC', 'Authorized Dealer', 18.6415, 73.8732, 'Suresh Kulkarni', '+91 98223 11409', '+91 98223 11409', 3, 24, 23, false),
  ('sup-sahyadri', 'Sahyadri Mill & Pneumatic Stores', 'Telco Road, Bhosari MIDC', 'Industrial Dealer', 18.6485, 73.8295, 'Mahesh Patil', '+91 98220 99311', '+91 98220 99311', 5, 15, 14, false),
  ('sup-indrayani', 'Indrayani Automation & Sensors', 'Spine Road, Chikhali', 'Factory Surplus', 18.6652, 73.8240, 'Nitin Pawar', '+91 99210 66234', '+91 99210 66234', 4, 0, 0, true),
  ('sup-ganesh', 'Shree Ganesh Spares & Bearings', 'KSB Chowk, Pimpri', 'Wholesale Stockist', 18.6225, 73.7920, 'Ramesh Agarwal', '+91 98230 77412', '+91 98230 77412', 18, 18, 14, false),
  ('sup-apex', 'Apex Industrial Mart', 'Moshi MIDC Spine', 'Dealer & Surplus', 18.6890, 73.9020, 'Deepak Shinde', '+91 97632 45120', '+91 97632 45120', 12, 10, 7, false),
  ('sup-deccan', 'Deccan Valves & Hydraulics', 'Nigdi Pradhikaran, Pune', 'Valve Specialist', 18.6540, 73.7650, 'Pravin Gokhale', '+91 98901 23480', '+91 98901 23480', 6, 20, 19, false),
  ('sup-chakan-hub', 'Chakan Drive & Belt Centre', 'Chakan MIDC Phase I', 'Authorized Dealer', 18.7580, 73.8540, 'Amol Jadhav', '+91 98229 34890', '+91 98229 34890', 8, 12, 11, false),
  ('sup-talegaon-tools', 'Talegaon Machine & Spare Depot', 'Talegaon Dabhade MIDC', 'Repair & Stockist', 18.7320, 73.6810, 'Santosh Kale', '+91 98501 11298', '+91 98501 11298', 14, 9, 8, false)
on conflict (id) do nothing;
