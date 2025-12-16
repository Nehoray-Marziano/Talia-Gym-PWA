-- ================================================
-- FIXED TEST DATA SETUP - HANDLES MISSING SESSION TYPES
-- ================================================

-- ================================================
-- 1. CHECK AND CREATE SESSION TYPES IF NEEDED
-- ================================================
DO $$ 
BEGIN
    -- Create session types if they don't exist
    -- Match the actual columns in your session_types table
    INSERT INTO session_types (name, name_he, description, description_he, color, icon)
    VALUES 
        ('Morning HIIT', 'אימון בוקר HIIT', 'High-intensity interval training to start your day', 'אימון אינטרוולים בעצימות גבוהה כדי להתחיל את היום', '#ef4444', 'flame'),
        ('Yoga Flow', 'יוגה פלואו', 'Flowing yoga sequences for flexibility and mindfulness', 'רצפי יוגה זורמים לגמישות ומיינדפולנס', '#8b5cf6', 'heart'),
        ('Strength Training', 'אימון כוח', 'Build muscle and increase strength', 'בניית שרירים והגברת כוח', '#3b82f6', 'dumbbell')
    ON CONFLICT (name) DO NOTHING;
    
    RAISE NOTICE 'Session types verified/created!';
END $$;

-- ================================================
-- 2. CREATE TEST SESSIONS FOR THIS WEEK
-- ================================================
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
    
    -- Verify we got the IDs
    IF morning_hiit_id IS NULL OR yoga_flow_id IS NULL OR strength_training_id IS NULL THEN
        RAISE EXCEPTION 'Could not find session types! Check your session_types table.';
    END IF;
    
    -- Get first admin user
    SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;
    IF admin_user_id IS NULL THEN
        RAISE EXCEPTION 'No admin user found! Please make at least one user an admin first: UPDATE profiles SET role = ''admin'' WHERE email = ''your@email.com''';
    END IF;

    -- Delete existing test sessions (if re-running script)
    DELETE FROM sessions WHERE start_time >= CURRENT_DATE AND start_time < CURRENT_DATE + INTERVAL '30 days';

    -- Log the IDs we're using
    RAISE NOTICE 'Using session type IDs: Morning HIIT=%, Yoga Flow=%, Strength Training=%', morning_hiit_id, yoga_flow_id, strength_training_id;
    RAISE NOTICE 'Using admin user ID: %', admin_user_id;

    -- TODAY (Monday, October 27, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + TIME '06:00:00', CURRENT_DATE + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + TIME '18:00:00', CURRENT_DATE + TIME '19:00:00', 4, 0, admin_user_id);

    -- TOMORROW (Tuesday, October 28, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '1 day' + TIME '06:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '1 day' + TIME '17:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '18:00:00', 8, 0, admin_user_id);

    -- WEDNESDAY (October 29, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '2 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '2 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '09:00:00', 4, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '2 days' + TIME '19:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '20:00:00', 8, 0, admin_user_id);

    -- THURSDAY (October 30, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '3 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '3 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '3 days' + TIME '10:00:00', CURRENT_DATE + INTERVAL '3 days' + TIME '11:00:00', 8, 0, admin_user_id);

    -- FRIDAY (October 31, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '4 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '4 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '4 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '4 days' + TIME '09:00:00', 4, 0, admin_user_id);

    -- SUNDAY (November 2, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '6 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '6 days' + TIME '09:00:00', 4, 0, admin_user_id),
    ('Strength Training', 'אימון כוח', strength_training_id, CURRENT_DATE + INTERVAL '6 days' + TIME '10:00:00', CURRENT_DATE + INTERVAL '6 days' + TIME '11:00:00', 8, 0, admin_user_id);

    -- MONDAY (November 3, 2025)
    INSERT INTO sessions (name, name_he, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('Morning HIIT', 'אימון בוקר HIIT', morning_hiit_id, CURRENT_DATE + INTERVAL '7 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '7 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('Yoga Flow', 'יוגה פלואו', yoga_flow_id, CURRENT_DATE + INTERVAL '7 days' + TIME '18:00:00', CURRENT_DATE + INTERVAL '7 days' + TIME '19:00:00', 4, 0, admin_user_id);

    RAISE NOTICE '✅ Created sessions for the next 7+ days!';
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

    RAISE NOTICE '✅ Created past sessions for testing!';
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
-- SUCCESS!
-- ================================================
SELECT '✅ Test data setup complete! Sessions created successfully.' as message;
