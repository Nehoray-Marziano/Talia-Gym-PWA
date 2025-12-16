-- ================================================
-- SETUP TRAINEE WITH BOOKINGS
-- ================================================
-- This script sets up your trainee user with complete profile and bookings
-- Run this AFTER running test-data-setup.sql

-- ================================================
-- STEP 1: Find your trainee's user ID
-- ================================================
-- Run this to see your users:
SELECT 
    au.id,
    au.email,
    p.role,
    au.created_at
FROM auth.users au
LEFT JOIN profiles p ON p.id = au.id
ORDER BY au.created_at DESC;

-- Copy the trainee's ID from above

-- ================================================
-- STEP 2: Setup trainee profile and create bookings
-- ================================================
DO $$ 
DECLARE
    trainee_user_id UUID := 'PASTE_TRAINEE_ID_HERE'; -- <-- REPLACE THIS
    
    -- Session IDs (will be fetched)
    today_session_1 UUID;
    today_session_2 UUID;
    tomorrow_session UUID;
    past_session_1 UUID;
    past_session_2 UUID;
    past_session_3 UUID;
BEGIN
    -- ================================================
    -- Update trainee's profile details
    -- ================================================
    UPDATE user_details 
    SET 
        full_name = 'Sarah Cohen',
        age = 28,
        phone = '+972-50-123-4567',
        health_status = 'approved',
        health_notes = 'Regular gym goer, no health concerns',
        profile_completed = true,
        onboarded_at = NOW() - INTERVAL '14 days'
    WHERE user_id = trainee_user_id;

    RAISE NOTICE 'Updated trainee profile for user: %', trainee_user_id;

    -- ================================================
    -- Get upcoming session IDs
    -- ================================================
    
    -- Today's sessions
    SELECT id INTO today_session_1 
    FROM sessions 
    WHERE start_time::date = CURRENT_DATE 
    ORDER BY start_time 
    LIMIT 1;

    SELECT id INTO today_session_2 
    FROM sessions 
    WHERE start_time::date = CURRENT_DATE 
    ORDER BY start_time 
    OFFSET 1 LIMIT 1;

    -- Tomorrow's first session
    SELECT id INTO tomorrow_session 
    FROM sessions 
    WHERE start_time::date = CURRENT_DATE + INTERVAL '1 day'
    ORDER BY start_time 
    LIMIT 1;

    -- ================================================
    -- Get past session IDs
    -- ================================================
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

    -- ================================================
    -- Create upcoming bookings
    -- ================================================
    
    -- Today's first session (confirmed, will attend)
    IF today_session_1 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (trainee_user_id, today_session_1, 'confirmed', NOW() - INTERVAL '3 days')
        ON CONFLICT DO NOTHING;
        
        -- Update session enrolled count
        UPDATE sessions 
        SET enrolled_count = enrolled_count + 1 
        WHERE id = today_session_1;
        
        RAISE NOTICE 'Created booking for today session 1';
    END IF;

    -- Tomorrow's session (confirmed)
    IF tomorrow_session IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (trainee_user_id, tomorrow_session, 'confirmed', NOW() - INTERVAL '1 day')
        ON CONFLICT DO NOTHING;
        
        -- Update session enrolled count
        UPDATE sessions 
        SET enrolled_count = enrolled_count + 1 
        WHERE id = tomorrow_session;
        
        RAISE NOTICE 'Created booking for tomorrow';
    END IF;

    -- ================================================
    -- Create past bookings with attendance
    -- ================================================
    
    -- Past session 1 - Attended
    IF past_session_1 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (trainee_user_id, past_session_1, 'attended', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Created attended booking for past session 1';
    END IF;

    -- Past session 2 - Attended
    IF past_session_2 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (trainee_user_id, past_session_2, 'attended', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Created attended booking for past session 2';
    END IF;

    -- Past session 3 - No show (booked but didn't attend)
    IF past_session_3 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (trainee_user_id, past_session_3, 'no_show', NOW() - INTERVAL '5 days')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Created no-show booking for past session 3';
    END IF;

    -- ================================================
    -- Give trainee some credits
    -- ================================================
    
    -- Check if we have subscription tiers and packages
    IF EXISTS (SELECT 1 FROM subscription_tiers LIMIT 1) THEN
        -- Give them a monthly subscription
        INSERT INTO user_subscriptions (
            user_id,
            tier_id,
            status,
            start_date,
            end_date,
            created_at
        )
        SELECT 
            trainee_user_id,
            id,
            'active',
            CURRENT_DATE - INTERVAL '7 days',
            CURRENT_DATE + INTERVAL '23 days',
            NOW() - INTERVAL '7 days'
        FROM subscription_tiers 
        WHERE name = 'Monthly'
        LIMIT 1
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Created active subscription';
    END IF;

    IF EXISTS (SELECT 1 FROM session_packages LIMIT 1) THEN
        -- Give them a 10-pack with 7 credits remaining
        INSERT INTO user_package_credits (
            user_id,
            package_id,
            remaining_credits,
            expires_at,
            created_at
        )
        SELECT 
            trainee_user_id,
            id,
            7,
            CURRENT_DATE + INTERVAL '60 days',
            NOW() - INTERVAL '10 days'
        FROM session_packages 
        WHERE name = '10 Pack'
        LIMIT 1
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Created package credits (7 remaining)';
    END IF;

    RAISE NOTICE '========================================';
    RAISE NOTICE 'Setup complete for trainee: %', trainee_user_id;
    RAISE NOTICE 'Profile updated, bookings created, credits added!';
    RAISE NOTICE '========================================';
END $$;

-- ================================================
-- STEP 3: Verify the setup
-- ================================================

-- Show trainee's bookings
SELECT 
    b.id,
    b.status,
    b.booked_at,
    b.attended_at,
    s.name as session_name,
    s.start_time,
    s.end_time,
    CASE 
        WHEN s.start_time > NOW() THEN '🔜 Upcoming'
        WHEN s.start_time <= NOW() THEN '✅ Past'
    END as timing
FROM bookings b
JOIN sessions s ON s.id = b.session_id
WHERE b.user_id = 'PASTE_TRAINEE_ID_HERE' -- <-- SAME ID AS ABOVE
ORDER BY s.start_time DESC;

-- Show trainee's profile
SELECT 
    ud.full_name,
    ud.age,
    ud.phone,
    ud.health_status,
    ud.profile_completed,
    p.email,
    p.role
FROM user_details ud
JOIN profiles p ON p.id = ud.user_id
WHERE ud.user_id = 'PASTE_TRAINEE_ID_HERE'; -- <-- SAME ID AS ABOVE

-- Show trainee's credits
SELECT 
    'Subscription' as type,
    st.name as plan,
    us.status,
    us.start_date,
    us.end_date
FROM user_subscriptions us
JOIN subscription_tiers st ON st.id = us.tier_id
WHERE us.user_id = 'PASTE_TRAINEE_ID_HERE' -- <-- SAME ID AS ABOVE
UNION ALL
SELECT 
    'Package' as type,
    sp.name as plan,
    upc.remaining_credits::text as status,
    NULL::date,
    upc.expires_at
FROM user_package_credits upc
JOIN session_packages sp ON sp.id = upc.package_id
WHERE upc.user_id = 'PASTE_TRAINEE_ID_HERE'; -- <-- SAME ID AS ABOVE

-- ================================================
-- SUCCESS MESSAGE
-- ================================================
SELECT '✅ Trainee setup complete! Check the admin panel to see the trainee with bookings.' as message;
