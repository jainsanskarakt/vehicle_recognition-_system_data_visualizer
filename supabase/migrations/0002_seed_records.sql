-- AutoPulse · Seed data (idempotent — safe to run more than once)
-- Creates: demo org, demo user, membership, devices, sample vehicle records.

-- ============================================================
-- 1. Demo organization
-- ============================================================
insert into organizations (id, name) values
  ('d3f4a5b6-0000-0000-0000-000000000001', 'AutoPulse Demo HQ')
on conflict (id) do nothing;

-- ============================================================
-- 2. Demo user (password: demo1234)
--    Email is verified so the app can sign in immediately.
-- ============================================================
insert into auth.users (
  instance_id, id, aud, role, email,
  encrypted_password, email_confirmed_at, confirmation_token,
  recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values (
  '00000000-0000-0000-0000-000000000000',
  '9e5f1a2b-0000-0000-0000-000000000001',
  'authenticated', 'authenticated', 'demo@autopulse.app',
  '$2a$10$lvDNSwYIX2RBQeGrfcGKnOlP1YzCRnl11vpfbAvVXyWCw1zf9PGWe',
  now(), '',
  '', '', '',
  '{"provider":"email","providers":["email"]}',
  '{"org_id":"d3f4a5b6-0000-0000-0000-000000000001","org_name":"AutoPulse Demo HQ","role":"admin"}',
  now(), now()
)
on conflict (id) do nothing;

-- ============================================================
-- 3. Membership
-- ============================================================
insert into org_members (user_id, org_id, role) values
  ('9e5f1a2b-0000-0000-0000-000000000001', 'd3f4a5b6-0000-0000-0000-000000000001', 'admin')
on conflict (user_id, org_id) do nothing;

-- ============================================================
-- 4. Devices
-- ============================================================
insert into devices (org_id, device_id, label, status, last_synced_at, last_heartbeat_at) values
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Gate 1 · Entry',   'online',  now() - interval '1 minute',  now() - interval '20 seconds'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Gate 2 · Exit',    'online',  now() - interval '2 minutes', now() - interval '40 seconds'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Parking Level B',  'offline', now() - interval '3 days',    now() - interval '3 days')
on conflict (org_id, device_id) do nothing;

-- ============================================================
-- 5. Sample vehicle records
-- ============================================================
insert into vehicle_records (org_id, device_id, brand, model, plate_number, city, color, captured_at) values
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Hyundai',       'Creta',         'MH12AB1234', 'Pune, Maharashtra',          'White',  now() - interval '10 minutes'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Maruti Suzuki', 'Swift',         'DL08CA4521', 'New Delhi, Delhi',           'Silver', now() - interval '22 minutes'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Tata Motors',   'Nexon',         'KA01ML9007', 'Bengaluru, Karnataka',       'Blue',   now() - interval '38 minutes'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Mahindra',      'XUV700',        'MH12DE7788', 'Pune, Maharashtra',          'Black',  now() - interval '55 minutes'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Kia',           'Seltos',        'TS09ER2210', 'Hyderabad, Telangana',       'White',  now() - interval '1 hour 20 minutes'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Hyundai',       'i20',           'GJ01FG6543', 'Ahmedabad, Gujarat',         'Red',    now() - interval '2 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Honda',         'City',          'TN09HT3344', 'Chennai, Tamil Nadu',        'Grey',   now() - interval '3 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Toyota',        'Fortuner',      'UP32JK1099', 'Lucknow, Uttar Pradesh',     'White',  now() - interval '5 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Maruti Suzuki', 'Baleno',        'MH02KL5566', 'Mumbai, Maharashtra',        'Blue',   now() - interval '8 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Tata Motors',   'Punch',         'KA03MN8877', 'Bengaluru, Karnataka',       'Orange', now() - interval '12 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Mercedes-Benz', 'GLA',           'DL01OP2345', 'New Delhi, Delhi',           'Black',  now() - interval '1 day'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'BMW',           'X1',            'MH04QR6789', 'Thane, Maharashtra',         'White',  now() - interval '1 day 1 hour'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Mahindra',      'Thar',          'RJ14ST4412', 'Jaipur, Rajasthan',          'Green',  now() - interval '1 day 2 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'MG',            'Astor',         'KA04UV3321', 'Bengaluru, Karnataka',       'Silver', now() - interval '1 day 4 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Renault',       'Kiger',         'TN38WX9087', 'Coimbatore, Tamil Nadu',     'Red',    now() - interval '1 day 6 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Škoda',         'Slavia',        'GJ05YZ5566', 'Surat, Gujarat',             'White',  now() - interval '1 day 8 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Volkswagen',    'Taigun',        'HR26AC7700', 'Gurugram, Haryana',          'Grey',   now() - interval '2 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Hyundai',       'Verna',         'WB01BD9090', 'Kolkata, West Bengal',       'Black',  now() - interval '2 days 1 hour'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Nissan',        'Magnite',       'KL07DF6655', 'Kochi, Kerala',              'Blue',   now() - interval '2 days 3 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Audi',          'Q3',            'PB10EG8878', 'Ludhiana, Punjab',           'White',  now() - interval '3 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Land Rover',    'Range Rover',   'AP16FH4466', 'Vijayawada, Andhra Pradesh', 'Black',  now() - interval '3 days 2 hours'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Jeep',          'Compass',       'MH15GJ8899', 'Nashik, Maharashtra',        'Grey',   now() - interval '4 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Tata Motors',   'Harrier',       'KA09HK1230', 'Mysuru, Karnataka',          'White',  now() - interval '5 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Jaguar',        'XF',            'DL02IL9001', 'New Delhi, Delhi',           'Black',  now() - interval '6 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Kia',           'Sonet',         'TS08JM5544', 'Hyderabad, Telangana',       'Red',    now() - interval '7 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Toyota',        'Innova Crysta', 'MH31LO7777', 'Nagpur, Maharashtra',        'Silver', now() - interval '8 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Maruti Suzuki', 'Brezza',        'UP78MP9887', 'Kanpur, Uttar Pradesh',      'Blue',   now() - interval '10 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Hyundai',       'Venue',         'KA02NQ6544', 'Bengaluru, Karnataka',       'White',  now() - interval '12 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Citroën',       'C3',            'TN09OR2211', 'Chennai, Tamil Nadu',        'Orange', now() - interval '14 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'BMW',           '3 Series',      'MH03PQ9034', 'Mumbai, Maharashtra',        'Blue',   now() - interval '16 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-01', 'Mahindra',      'Scorpio-N',     'RJ19RT5560', 'Jodhpur, Rajasthan',         'Black',  now() - interval '20 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-02', 'Volkswagen',    'Virtus',        'KL11SU7733', 'Kozhikode, Kerala',          'Red',    now() - interval '25 days'),
  ('d3f4a5b6-0000-0000-0000-000000000001', 'CAM-03', 'Maruti Suzuki', 'WagonR',        'PB02TV9081', 'Amritsar, Punjab',           'Grey',   now() - interval '28 days')
on conflict (org_id, plate_number) do nothing;