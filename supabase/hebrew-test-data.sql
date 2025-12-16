-- ================================================
-- נתוני בדיקה - אפליקציית הכושר של תליה
-- ================================================
-- סקריפט זה יוצר נתוני בדיקה להצגת פאנל המנהל
-- הפעל בעורך SQL של Supabase

-- ================================================
-- 1. בדיקה - סוגי אימונים קיימים
-- ================================================
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM session_types LIMIT 1) THEN
        RAISE EXCEPTION 'לא נמצאו סוגי אימונים! אנא הפעל קודם את ה-migration (002_hebrew_only.sql)';
    END IF;
END $$;

-- ================================================
-- 2. יצירת אימונים לשבוע הקרוב
-- ================================================
DO $$ 
DECLARE
    group_class_id UUID;
    one_on_one_id UUID;
    special_event_id UUID;
    admin_user_id UUID;
BEGIN
    -- קבלת מזהי סוגי אימונים
    SELECT id INTO group_class_id FROM session_types WHERE name = 'אימון קבוצתי' LIMIT 1;
    SELECT id INTO one_on_one_id FROM session_types WHERE name = 'אימון אישי' LIMIT 1;
    SELECT id INTO special_event_id FROM session_types WHERE name = 'אירוע מיוחד' LIMIT 1;
    
    -- בדיקה שקיבלנו את המזהים
    IF group_class_id IS NULL OR one_on_one_id IS NULL OR special_event_id IS NULL THEN
        RAISE EXCEPTION 'לא נמצאו כל סוגי האימונים! בדוק את טבלת session_types';
    END IF;
    
    -- קבלת משתמש מנהל ראשון
    SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;
    IF admin_user_id IS NULL THEN
        RAISE EXCEPTION 'לא נמצא משתמש מנהל! אנא הפוך משתמש אחד למנהל: UPDATE profiles SET role = ''admin'' WHERE email = ''your@email.com''';
    END IF;

    -- מחיקת אימונים קיימים (אם מפעילים שוב את הסקריפט)
    DELETE FROM sessions WHERE start_time >= CURRENT_DATE AND start_time < CURRENT_DATE + INTERVAL '30 days';

    -- רישום המזהים שנמצאו
    RAISE NOTICE 'משתמש במזהי סוגי אימונים: קבוצתי=%, אישי=%, אירוע=% ', group_class_id, one_on_one_id, special_event_id;
    RAISE NOTICE 'משתמש במזהה מנהל: %', admin_user_id;

    -- היום
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE + TIME '06:00:00', CURRENT_DATE + TIME '07:00:00', 8, 0, admin_user_id),
    ('יוגה ערב', group_class_id, CURRENT_DATE + TIME '18:00:00', CURRENT_DATE + TIME '19:00:00', 4, 0, admin_user_id);

    -- מחר
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE + INTERVAL '1 day' + TIME '06:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '07:00:00', 8, 0, admin_user_id),
    ('אימון כוח', group_class_id, CURRENT_DATE + INTERVAL '1 day' + TIME '17:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '18:00:00', 8, 0, admin_user_id);

    -- יום 3
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE + INTERVAL '2 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('יוגה פלואו', group_class_id, CURRENT_DATE + INTERVAL '2 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '09:00:00', 4, 0, admin_user_id),
    ('אימון כוח', group_class_id, CURRENT_DATE + INTERVAL '2 days' + TIME '19:00:00', CURRENT_DATE + INTERVAL '2 days' + TIME '20:00:00', 8, 0, admin_user_id);

    -- יום 4
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE + INTERVAL '3 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '3 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('אימון כוח', group_class_id, CURRENT_DATE + INTERVAL '3 days' + TIME '10:00:00', CURRENT_DATE + INTERVAL '3 days' + TIME '11:00:00', 8, 0, admin_user_id);

    -- יום 5
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE + INTERVAL '4 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '4 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('יוגה פלואו', group_class_id, CURRENT_DATE + INTERVAL '4 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '4 days' + TIME '09:00:00', 4, 0, admin_user_id);

    -- יום 6
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('יוגה פלואו', group_class_id, CURRENT_DATE + INTERVAL '6 days' + TIME '08:00:00', CURRENT_DATE + INTERVAL '6 days' + TIME '09:00:00', 4, 0, admin_user_id),
    ('אימון כוח', group_class_id, CURRENT_DATE + INTERVAL '6 days' + TIME '10:00:00', CURRENT_DATE + INTERVAL '6 days' + TIME '11:00:00', 8, 0, admin_user_id);

    -- יום 7
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE + INTERVAL '7 days' + TIME '06:00:00', CURRENT_DATE + INTERVAL '7 days' + TIME '07:00:00', 8, 0, admin_user_id),
    ('יוגה ערב', group_class_id, CURRENT_DATE + INTERVAL '7 days' + TIME '18:00:00', CURRENT_DATE + INTERVAL '7 days' + TIME '19:00:00', 4, 0, admin_user_id);

    RAISE NOTICE '✅ נוצרו אימונים ל-7+ ימים קדימה!';
END $$;

-- ================================================
-- 3. יצירת אימונים מהעבר (לבדיקת היסטוריית נוכחות)
-- ================================================
DO $$ 
DECLARE
    group_class_id UUID;
    admin_user_id UUID;
BEGIN
    SELECT id INTO group_class_id FROM session_types WHERE name = 'אימון קבוצתי' LIMIT 1;
    SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;

    -- אימונים מהשבוע שעבר
    INSERT INTO sessions (name, type_id, start_time, end_time, capacity, enrolled_count, created_by) VALUES
    ('HIIT בוקר', group_class_id, CURRENT_DATE - INTERVAL '7 days' + TIME '06:00:00', CURRENT_DATE - INTERVAL '7 days' + TIME '07:00:00', 8, 5, admin_user_id),
    ('יוגה פלואו', group_class_id, CURRENT_DATE - INTERVAL '6 days' + TIME '08:00:00', CURRENT_DATE - INTERVAL '6 days' + TIME '09:00:00', 4, 3, admin_user_id),
    ('אימון כוח', group_class_id, CURRENT_DATE - INTERVAL '5 days' + TIME '17:00:00', CURRENT_DATE - INTERVAL '5 days' + TIME '18:00:00', 8, 6, admin_user_id),
    ('HIIT בוקר', group_class_id, CURRENT_DATE - INTERVAL '4 days' + TIME '06:00:00', CURRENT_DATE - INTERVAL '4 days' + TIME '07:00:00', 8, 4, admin_user_id),
    ('יוגה ערב', group_class_id, CURRENT_DATE - INTERVAL '3 days' + TIME '18:00:00', CURRENT_DATE - INTERVAL '3 days' + TIME '19:00:00', 4, 2, admin_user_id);

    RAISE NOTICE '✅ נוצרו אימונים מהעבר לבדיקה!';
END $$;

-- ================================================
-- 4. הצגת האימונים שנוצרו
-- ================================================
SELECT 
    s.id,
    st.name as session_name,
    s.start_time,
    s.end_time,
    s.capacity,
    s.enrolled_count,
    CASE 
        WHEN s.start_time > NOW() THEN 'קרוב'
        WHEN s.start_time <= NOW() AND s.end_time > NOW() THEN 'בתהליך'
        ELSE 'עבר'
    END as status
FROM sessions s
JOIN session_types st ON s.type_id = st.id
WHERE s.start_time >= CURRENT_DATE - INTERVAL '10 days'
ORDER BY s.start_time;

-- ================================================
-- הצלחה!
-- ================================================
SELECT '✅ הגדרת נתוני הבדיקה הושלמה! האימונים נוצרו בהצלחה.' as message;
