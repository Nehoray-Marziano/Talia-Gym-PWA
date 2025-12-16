-- ================================================
-- QUICK START: Create Complete Test Environment
-- ================================================
-- This script creates ONE complete test user with bookings
-- Perfect for quickly testing the admin panel!

-- RUN THIS AFTER:
-- 1. Creating a test user through your app signup
-- 2. Having that user's ID ready

-- ================================================
-- STEP 1: Find your test user ID
-- ================================================
-- Run this first, copy the ID of the user you want to populate:
SELECT id, email, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 5;

-- Copy the ID from above and replace 'YOUR_USER_ID_HERE' below

-- ================================================
-- STEP 2: Setup complete test user profile
-- ================================================
DO $$ 
DECLARE
    test_user_id UUID := 'YOUR_USER_ID_HERE'; -- <-- PASTE USER ID HERE
    morning_hiit_id UUID;
    yoga_flow_id UUID;
    strength_training_id UUID;
    today_morning_session UUID;
    tomorrow_session UUID;
    past_session_1 UUID;
    past_session_2 UUID;
    past_session_3 UUID;
BEGIN
    -- Update user details
    UPDATE user_details 
    SET 
        full_name = 'Sarah Cohen',
        age = 28,
        phone = '+972-50-123-4567',
        health_status = 'approved',
        health_notes = 'Regular gym goer, no health concerns',
        profile_completed = true,
        onboarded_at = NOW() - INTERVAL '30 days'
    WHERE user_id = test_user_id;

    -- Get session type IDs
    SELECT id INTO morning_hiit_id FROM session_types WHERE name = 'Morning HIIT' LIMIT 1;
    SELECT id INTO yoga_flow_id FROM session_types WHERE name = 'Yoga Flow' LIMIT 1;
    SELECT id INTO strength_training_id FROM session_types WHERE name = 'Strength Training' LIMIT 1;

    -- Get today's morning session (should exist from previous script)
    SELECT id INTO today_morning_session 
    FROM sessions 
    WHERE start_time::date = CURRENT_DATE 
      AND type_id = morning_hiit_id 
    LIMIT 1;

    -- Get tomorrow's session
    SELECT id INTO tomorrow_session 
    FROM sessions 
    WHERE start_time::date = CURRENT_DATE + INTERVAL '1 day'
    LIMIT 1;

    -- Get past sessions
    SELECT id INTO past_session_1 
    FROM sessions 
    WHERE start_time < CURRENT_DATE 
    ORDER BY start_time DESC 
    LIMIT 1;

    SELECT id INTO past_session_2 
    FROM sessions 
    WHERE start_time < CURRENT_DATE 
    ORDER BY start_time DESC 
    OFFSET 1 LIMIT 1;

    SELECT id INTO past_session_3 
    FROM sessions 
    WHERE start_time < CURRENT_DATE 
    ORDER BY start_time DESC 
    OFFSET 2 LIMIT 1;

    -- Create upcoming bookings
    IF today_morning_session IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (test_user_id, today_morning_session, 'confirmed', NOW() - INTERVAL '2 days')
        ON CONFLICT DO NOTHING;
    END IF;

    IF tomorrow_session IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (test_user_id, tomorrow_session, 'confirmed', NOW() - INTERVAL '1 day')
        ON CONFLICT DO NOTHING;
    END IF;

    -- Create past bookings with attendance
    IF past_session_1 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (test_user_id, past_session_1, 'attended', NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days')
        ON CONFLICT DO NOTHING;
    END IF;

    IF past_session_2 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (test_user_id, past_session_2, 'attended', NOW() - INTERVAL '9 days', NOW() - INTERVAL '6 days')
        ON CONFLICT DO NOTHING;
    END IF;

    IF past_session_3 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (test_user_id, past_session_3, 'attended', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days')
        ON CONFLICT DO NOTHING;
    END IF;

    RAISE NOTICE 'Test user setup complete!';
    RAISE NOTICE 'User ID: %', test_user_id;
    RAISE NOTICE 'Full name: Sarah Cohen';
    RAISE NOTICE 'Upcoming bookings: 2';
    RAISE NOTICE 'Past bookings: 3';
END $$;

-- ================================================
-- STEP 3: Verify everything was created
-- ================================================
SELECT 'User Profile:' as info, 
       ud.full_name, 
       ud.age, 
       ud.phone, 
       ud.health_status
FROM user_details ud
WHERE ud.user_id = 'YOUR_USER_ID_HERE'; -- <-- SAME ID AS ABOVE

SELECT 'Upcoming Sessions:' as info,
       COUNT(*) as count
FROM bookings b
JOIN sessions s ON b.session_id = s.id
WHERE b.user_id = 'YOUR_USER_ID_HERE' -- <-- SAME ID AS ABOVE
  AND s.start_time > NOW();

SELECT 'Past Sessions:' as info,
       COUNT(*) as count
FROM bookings b
JOIN sessions s ON b.session_id = s.id
WHERE b.user_id = 'YOUR_USER_ID_HERE' -- <-- SAME ID AS ABOVE
  AND s.start_time < NOW();

-- ================================================
-- BONUS: Make yourself an admin!
-- ================================================
-- If you want to test admin panel, update your own user to admin role:
-- Replace with YOUR email address:

UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your-email@example.com'; -- <-- YOUR ACTUAL EMAIL

-- Verify admin role:
SELECT email, role FROM profiles WHERE role = 'admin';

-- ================================================
-- ALL DONE! 🎉
-- ================================================
SELECT '✅ Test setup complete! Visit /admin to see your data!' as message;
