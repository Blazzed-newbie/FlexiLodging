-- Seed the same built-in Nepal destinations and amenities used by SQLite.
-- Safe to run repeatedly; existing rows are left unchanged.

BEGIN;

INSERT INTO destinations (id, name, region, province, district) VALUES
('kathmandu', 'Kathmandu', 'Kathmandu District · Bagmati', 'Bagmati', 'Kathmandu'),
('pokhara', 'Pokhara', 'Kaski District · Gandaki', 'Gandaki', 'Kaski'),
('bhaktapur', 'Bhaktapur', 'Bhaktapur District · Bagmati', 'Bagmati', 'Bhaktapur'),
('lalitpur', 'Lalitpur (Patan)', 'Lalitpur District · Bagmati', 'Bagmati', 'Lalitpur'),
('nagarkot', 'Nagarkot', 'Bhaktapur District · Bagmati', 'Bagmati', 'Bhaktapur'),
('chitwan', 'Chitwan', 'Chitwan District · Bagmati', 'Bagmati', 'Chitwan'),
('lumbini', 'Lumbini', 'Rupandehi District · Lumbini', 'Lumbini', 'Rupandehi'),
('mustang', 'Mustang', 'Mustang District · Gandaki', 'Gandaki', 'Mustang'),
('manang', 'Manang', 'Manang District · Gandaki', 'Gandaki', 'Manang'),
('bandipur', 'Bandipur', 'Tanahun District · Gandaki', 'Gandaki', 'Tanahun'),
('ghandruk', 'Ghandruk', 'Kaski District · Gandaki', 'Gandaki', 'Kaski'),
('dhulikhel', 'Dhulikhel', 'Kavrepalanchok District · Bagmati', 'Bagmati', 'Kavrepalanchok'),
('ilam', 'Ilam', 'Ilam District · Koshi', 'Koshi', 'Ilam'),
('janakpur', 'Janakpur', 'Dhanusha District · Madhesh', 'Madhesh', 'Dhanusha'),
('rara', 'Rara Lake', 'Mugu District · Karnali', 'Karnali', 'Mugu'),
('everest-region', 'Everest Region', 'Solukhumbu District · Koshi', 'Koshi', 'Solukhumbu')
ON CONFLICT (id) DO NOTHING;

INSERT INTO amenities (name)
SELECT seed.name
FROM (VALUES
    ('Wi-Fi'), ('Free parking'), ('Breakfast'), ('Restaurant'), ('Heating'),
    ('Air conditioning'), ('Private bathroom'), ('Mountain view'), ('Lake view'),
    ('Balcony'), ('Family rooms'), ('Kitchen'), ('Laundry'), ('24-hour reception'),
    ('Accessible entrance'), ('Garden'), ('Hot water'), ('Airport transfer'),
    ('Workspace'), ('Pet friendly')
) AS seed(name)
WHERE NOT EXISTS (
    SELECT 1 FROM amenities existing WHERE lower(existing.name) = lower(seed.name)
);

COMMIT;
