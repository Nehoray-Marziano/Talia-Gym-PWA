-- ================================================
-- TEST DATA SETUP SCRIPT FOR TALIA'S GYM APP
-- ================================================
-- This script creates test data to demonstrate the admin panel functionality
-- Run this in your Supabase SQL Editor

-- Note: Session types, subscription tiers, and packages should already exist from the migration
-- This script adds sessions, test users (via bookings), and sample data

-- ================================================
-- 1. VERIFY EXISTING DATA
-- ================================================
-- Check if session types exist (should have 3 from migration)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM session_types LIMIT 1) THEN
        RAISE EXCEPTION 'Session types not found! Please run the migration first (001_initial_schema.sql)';
    END IF;
END $$;

-- ================================================
-- 2. CREATE TEST SESSIONS FOR THIS WEEK
-- ================================================
-- We'll create sessions for the next 7 days

-- Get session type IDs and admin user ID
DO $$ 
DECLARE
    morning_hiit_id UUID;
    yoga_flow_id UUID;
    strength_training_id UUID;
    admin_user_id UUID;
BEGIN
    -- Get session type IDs
    SELECT id INTO morning_hiit_id FROM session_types WHERE name = 'Morning HIIT' LIMIT 1;
    SELECT id INTO yoga_flow_id FROM session_types WHERE name = 'Yoga Flow' LIMIT 1;
    SELECT id INTO strength_training_id FROM session_types WHERE name = 'Strength Training' LIMIT 1;
    
    -- Get first admin user (or create a placeholder)
    SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;
    IF admin_user_id IS NULL THEN
        RAISE EXCEPTION 'No admin user found! Please make at least one user an admin first: UPDATE profiles SET role = ''admin'' WHERE email = ''your@email.com''';
    END IF;

    -- Delete existing test sessions (if re-running script)
    DELETE FROM sessions WHERE start_time >= CURRENT_DATE AND start_time < CURRENT_DATE + INTERVAL '30 days';

    -- TODAY (Tuesday, October 22, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + TIME '06:00:00', CURRENT_DATE + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + TIME '08:00:00', CURRENT_DATE + TIME '09:00:00', 4, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + TIME '17:00:00', CURRENT_DATE + TIME '18:00:00', 8, 0, admin_user_id);

    -- TOMORROW (Wednesday, October 23, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '1 day' + TIME '06:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '1 day' + TIME '10:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '11:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '1 day' + TIME '18:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '19:00:00', 4, 0, admin_user_id);

    -- THURSDAY (October 24, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '2 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '2 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '09:00:00', 4, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '2 days' + TIME '19:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '20:00:00', 8, 0, admin_user_id);

    -- FRIDAY (October 25, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '3 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '3 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '3 days' + TIME '10:00:00', CURRENT_DATE + INTERVAL '3 days' + TIME '11:00:00', 8, 0, admin_user_id);

    -- SUNDAY (October 26, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '4 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '4 days' + TIME '09:00:00', 4, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '4 days' + TIME '10:00:00', CURRENT_DATE + INTERVAL '4 days' + TIME '11:00:00', 8, 0, admin_user_id);

    -- MONDAY (October 27, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '5 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '5 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '5 days' + TIME '18:00:00', CURRENT_DATE + INTERVAL '5 days' + TIME '19:00:00', 4, 0, admin_user_id);

    -- TUESDAY (October 28, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '6 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '6 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '6 days' + TIME '17:00:00', CURRENT_DATE + INTERVAL '6 days' + TIME '18:00:00', 8, 0, admin_user_id);

    RAISE NOTICE 'Created sessions for the next 7 days!';
END $$;

-- ================================================
-- 3. CREATE PAST SESSIONS (for testing attendance history)
-- ================================================
DO $$ 
DECLARE
    morning_hiit_id UUID;
    yoga_flow_id UUID;
    strength_training_id UUID;
    admin_user_id UUID;
BEGIN
    SELECT id INTO morning_hiit_id FROM session_types WHERE name = 'Morning HIIT' LIMIT 1;
    SELECT id INTO yoga_flow_id FROM session_types WHERE name = 'Yoga Flow' LIMIT 1;
    SELECT id INTO strength_training_id FROM session_types WHERE name = 'Strength Training' LIMIT 1;
    SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;

    -- Last week sessions
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE - INTERVAL '7 days' + TIME '06:00:00', CURRENT_DATE - INTERVAL '7 days' + TIME '07:00:00', 8, 5, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE - INTERVAL '6 days' + TIME '08:00:00', CURRENT_DATE - INTERVAL '6 days' + TIME '09:00:00', 4, 3, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE - INTERVAL '5 days' + TIME '17:00:00', CURRENT_DATE - INTERVAL '5 days' + TIME '18:00:00', 8, 6, admin_user_id),
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE - INTERVAL '4 days' + TIME '06:00:00', CURRENT_DATE - INTERVAL '4 days' + TIME '07:00:00', 8, 4, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE - INTERVAL '3 days' + TIME '18:00:00', CURRENT_DATE - INTERVAL '3 days' + TIME '19:00:00', 4, 2, admin_user_id);

    RAISE NOTICE 'Created past sessions for testing!';
END $$;

-- ================================================
-- 4. DISPLAY CREATED SESSIONS
-- ================================================
SELECT 
    s.id,
    st.name as session_name,
    st.name_he as session_name_hebrew,
    s.start_time,
    s.end_time,
    s.capacity,
    s.enrolled_count,
    CASE 
        WHEN s.start_time > NOW() THEN 'Upcoming'
        WHEN s.start_time <= NOW() AND s.end_time > NOW() THEN 'In Progress'
        ELSE 'Past'
    END as status
FROM sessions s
JOIN session_types st ON s.type_id = st.id
WHERE s.start_time >= CURRENT_DATE - INTERVAL '10 days'
ORDER BY s.start_time;

-- ================================================
-- 5. INSTRUCTIONS FOR CREATING TEST USERS
-- ================================================
/*
TO CREATE TEST USERS AND BOOKINGS:

1. Sign up test users through your app's sign-up flow, OR
2. Create them manually in Supabase Dashboard > Authentication > Users
   
   Example test users to create:
   - sarah@example.com (password: TestPass123!)
   - david@example.com (password: TestPass123!)
   - maya@example.com (password: TestPass123!)

3. After creating users, they will automatically get:
   - A profile record (via trigger)
   - A user_details record (via trigger)

4. Update their details manually:
*/

-- Example of updating a test user's details (run AFTER creating the user):
-- Replace 'USER_ID_HERE' with the actual user ID from auth.users

/*
UPDATE user_details 
SET 
    full_name = 'Sarah Cohen',
    age = 28,
    phone = '+972-50-123-4567',
    health_status = 'approved',
    health_notes = 'No restrictions',
    profile_completed = true,
    onboarded_at = NOW()
WHERE user_id = 'USER_ID_HERE';
*/

-- ================================================
-- 6. CREATE SAMPLE BOOKINGS (Manual Step)
-- ================================================
/*
After creating users, create bookings by running:

-- Get a session ID for today
SELECT id FROM sessions WHERE start_time::date = CURRENT_DATE LIMIT 1;

-- Create a booking (replace USER_ID and SESSION_ID)
INSERT INTO bookings (user_id, session_id, status)
VALUES ('USER_ID_HERE', 'SESSION_ID_HERE', 'confirmed');

-- Create a past booking with attendance
INSERT INTO bookings (user_id, session_id, status, attended_at)
VALUES ('USER_ID_HERE', 'PAST_SESSION_ID_HERE', 'attended', NOW() - INTERVAL '3 days');
*/

-- ================================================
-- 7. VERIFICATION QUERIES
-- ================================================

-- Count sessions by date
SELECT 
    start_time::date as date,
    COUNT(*) as session_count
FROM sessions
WHERE start_time >= CURRENT_DATE
GROUP BY start_time::date
ORDER BY date;

-- View session types
SELECT * FROM session_types;

-- View subscription tiers
SELECT * FROM subscription_tiers;

-- View session packages
SELECT * FROM session_packages;

-- ================================================
-- SUCCESS!
-- ================================================
SELECT 'Test data setup complete! Now create test users through your app or Supabase dashboard.' as message;
