-- ================================================
-- הגדרת מתאמן עם הזמנות
-- ================================================
-- סקריפט זה מגדיר את המתאמן שלך עם פרופיל מלא והזמנות
-- הפעל לאחר הפעלת hebrew-test-data.sql

-- ================================================
-- שלב 1: מצא את מזהה המתאמן
-- ================================================
-- הפעל זאת כדי לראות את המשתמשים שלך:
SELECT 
    au.id,
    au.email,
    p.role,
    au.created_at
FROM auth.users au
LEFT JOIN profiles p ON p.id = au.id
ORDER BY au.created_at DESC;

-- העתק את המזהה של המתאמן מלמעלה

-- ================================================
-- שלב 2: הגדרת פרופיל המתאמן ויצירת הזמנות
-- ================================================
DO $$ 
DECLARE
    trainee_user_id UUID := 'הדבק_מזהה_מתאמן_כאן'; -- <-- החלף את זה
    
    -- מזהי אימונים (ייקבעו אוטומטית)
    today_session_1 UUID;
    today_session_2 UUID;
    tomorrow_session UUID;
    past_session_1 UUID;
    past_session_2 UUID;
    past_session_3 UUID;
BEGIN
    -- ================================================
    -- עדכון פרטי פרופיל המתאמן
    -- ================================================
    UPDATE user_details 
    SET 
        full_name = 'שרה כהן',
        age = 28,
        phone = '+972-50-123-4567',
        health_status = 'healthy',
        health_notes = 'מתאמנת סדירה, אין בעיות בריאותיות',
        profile_completed = true,
        onboarded_at = NOW() - INTERVAL '14 days'
    WHERE user_id = trainee_user_id;

    RAISE NOTICE 'עודכן פרופיל המתאמן עבור משתמש: %', trainee_user_id;

    -- ================================================
    -- קבלת מזהי אימונים קרובים
    -- ================================================
    
    -- אימוני היום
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

    -- אימון ראשון של מחר
    SELECT id INTO tomorrow_session 
    FROM sessions 
    WHERE start_time::date = CURRENT_DATE + INTERVAL '1 day'
    ORDER BY start_time 
    LIMIT 1;

    -- ================================================
    -- קבלת מזהי אימונים מהעבר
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
    -- יצירת הזמנות קרובות
    -- ================================================
    
    -- אימון ראשון של היום (מאושר, יגיע)
    IF today_session_1 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (trainee_user_id, today_session_1, 'confirmed', NOW() - INTERVAL '3 days')
        ON CONFLICT DO NOTHING;
        
        -- עדכון מספר הנרשמים לאימון
        UPDATE sessions 
        SET enrolled_count = enrolled_count + 1 
        WHERE id = today_session_1;
        
        RAISE NOTICE 'נוצרה הזמנה לאימון של היום 1';
    END IF;

    -- אימון של מחר (מאושר)
    IF tomorrow_session IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (trainee_user_id, tomorrow_session, 'confirmed', NOW() - INTERVAL '1 day')
        ON CONFLICT DO NOTHING;
        
        -- עדכון מספר הנרשמים לאימון
        UPDATE sessions 
        SET enrolled_count = enrolled_count + 1 
        WHERE id = tomorrow_session;
        
        RAISE NOTICE 'נוצרה הזמנה לאימון של מחר';
    END IF;

    -- ================================================
    -- יצירת הזמנות מהעבר עם נוכחות
    -- ================================================
    
    -- אימון מהעבר 1 - הגיע
    IF past_session_1 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (trainee_user_id, past_session_1, 'attended', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'נוצרה הזמנה עם נוכחות לאימון מהעבר 1';
    END IF;

    -- אימון מהעבר 2 - הגיע
    IF past_session_2 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at, attended_at)
        VALUES (trainee_user_id, past_session_2, 'attended', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'נוצרה הזמנה עם נוכחות לאימון מהעבר 2';
    END IF;

    -- אימון מהעבר 3 - לא הגיע (הזמין אבל לא התייצב)
    IF past_session_3 IS NOT NULL THEN
        INSERT INTO bookings (user_id, session_id, status, booked_at)
        VALUES (trainee_user_id, past_session_3, 'no_show', NOW() - INTERVAL '5 days')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'נוצרה הזמנה של לא התייצב לאימון מהעבר 3';
    END IF;

    -- ================================================
    -- מתן קרדיטים למתאמן
    -- ================================================
    
    -- בדיקה אם יש רמות מנוי וחבילות
    IF EXISTS (SELECT 1 FROM subscription_tiers LIMIT 1) THEN
        -- מתן מנוי חודשי פעיל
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
        WHERE name = 'כסף'
        LIMIT 1
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'נוצר מנוי פעיל';
    END IF;

    IF EXISTS (SELECT 1 FROM session_packages LIMIT 1) THEN
        -- מתן חבילת 10 עם 7 קרדיטים שנותרו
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
        WHERE name = 'חבילת 10'
        LIMIT 1
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'נוצרו קרדיטים מחבילה (7 נותרו)';
    END IF;

    RAISE NOTICE '========================================';
    RAISE NOTICE 'הגדרה הושלמה למתאמן: %', trainee_user_id;
    RAISE NOTICE 'הפרופיל עודכן, ההזמנות נוצרו, הקרדיטים נוספו!';
    RAISE NOTICE '========================================';
END $$;

-- ================================================
-- שלב 3: אימות ההגדרה
-- ================================================

-- הצגת הזמנות המתאמן
SELECT 
    b.id,
    b.status,
    b.booked_at,
    b.attended_at,
    s.name as session_name,
    s.start_time,
    s.end_time,
    CASE 
        WHEN s.start_time > NOW() THEN '🔜 קרוב'
        WHEN s.start_time <= NOW() THEN '✅ עבר'
    END as timing
FROM bookings b
JOIN sessions s ON s.id = b.session_id
WHERE b.user_id = 'הדבק_מזהה_מתאמן_כאן' -- <-- אותו מזהה מלמעלה
ORDER BY s.start_time DESC;

-- הצגת פרופיל המתאמן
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
WHERE ud.user_id = 'הדבק_מזהה_מתאמן_כאן'; -- <-- אותו מזהה מלמעלה

-- הצגת קרדיטים של המתאמן
SELECT 
    'מנוי' as type,
    st.name as plan,
    us.status,
    us.start_date,
    us.end_date
FROM user_subscriptions us
JOIN subscription_tiers st ON st.id = us.tier_id
WHERE us.user_id = 'הדבק_מזהה_מתאמן_כאן' -- <-- אותו מזהה מלמעלה
UNION ALL
SELECT 
    'חבילה' as type,
    sp.name as plan,
    upc.remaining_credits::text as status,
    NULL::date,
    upc.expires_at::date
FROM user_package_credits upc
JOIN session_packages sp ON sp.id = upc.package_id
WHERE upc.user_id = 'הדבק_מזהה_מתאמן_כאן'; -- <-- אותו מזהה מלמעלה

-- ================================================
-- הודעת הצלחה
-- ================================================
SELECT '✅ הגדרת המתאמן הושלמה! בדוק בפאנל המנהל לראות את המתאמן עם ההזמנות.' as message;
