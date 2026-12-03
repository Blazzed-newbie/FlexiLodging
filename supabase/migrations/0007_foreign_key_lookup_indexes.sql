-- Cover foreign-key lookup and join paths identified by Supabase performance advisors.
CREATE INDEX IF NOT EXISTS admin_activity_actor_idx ON admin_activity(actor_id);
CREATE INDEX IF NOT EXISTS bookings_traveller_user_idx ON bookings(traveller_user_id);
CREATE INDEX IF NOT EXISTS properties_destination_idx ON properties(destination_id);
CREATE INDEX IF NOT EXISTS properties_approved_by_idx ON properties(approved_by);
CREATE INDEX IF NOT EXISTS properties_rejected_by_idx ON properties(rejected_by);
CREATE INDEX IF NOT EXISTS property_amenities_amenity_idx ON property_amenities(amenity_id);
CREATE INDEX IF NOT EXISTS review_replies_owner_idx ON review_replies(owner_user_id);
CREATE INDEX IF NOT EXISTS reviews_traveller_user_idx ON reviews(traveller_user_id);
CREATE INDEX IF NOT EXISTS room_amenities_amenity_idx ON room_amenities(amenity_id);
