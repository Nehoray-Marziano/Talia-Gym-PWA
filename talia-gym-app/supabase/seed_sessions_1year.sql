-- ============================================================================
-- Seed Sessions for 1 Year Ahead
-- ============================================================================
-- Purpose: Generate workout sessions for the next 365 days for testing
-- Run this after running 002_hebrew_only.sql migration
-- ============================================================================

-- First, get the session type IDs and admin user ID
DO $$
DECLARE
  v_group_session_id uuid;
  v_personal_session_id uuid;
  v_special_event_id uuid;
  v_admin_user_id uuid;
  v_current_date date;
  v_end_date date;
  v_day_of_week int;
  v_hour int;
BEGIN
  -- Get session type IDs
  SELECT id INTO v_group_session_id FROM public.session_types WHERE name = 'אימון קבוצתי' LIMIT 1;
  SELECT id INTO v_personal_session_id FROM public.session_types WHERE name = 'אימון אישי' LIMIT 1;
  SELECT id INTO v_special_event_id FROM public.session_types WHERE name = 'אירוע מיוחד' LIMIT 1;
  
  -- Get admin user ID (required for created_by)
  SELECT id INTO v_admin_user_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
  
  -- If no admin exists, raise an error
  IF v_admin_user_id IS NULL THEN
    RAISE EXCEPTION 'No admin user found. Please create an admin user first.';
  END IF;

  -- Set date range: today to 1 year from now
  v_current_date := CURRENT_DATE;
  v_end_date := v_current_date + INTERVAL '365 days';

  -- Delete existing future sessions to avoid duplicates
  DELETE FROM public.sessions WHERE start_time > NOW();

  -- Loop through each day for the next year
  WHILE v_current_date <= v_end_date LOOP
    -- Get day of week (0 = Sunday, 6 = Saturday)
    v_day_of_week := EXTRACT(DOW FROM v_current_date);

    -- Skip Fridays (5) and Saturdays (6) - gym closed on weekends
    IF v_day_of_week NOT IN (5, 6) THEN
      
      -- Morning Sessions (6:00 - 12:00)
      -- 6:00 AM - Morning Power (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'כוח בוקר',
        v_group_session_id,
        v_current_date + INTERVAL '6 hours',
        v_current_date + INTERVAL '7 hours',
        8,
        'אולם ראשי',
        'scheduled',
        v_admin_user_id
      );

      -- 7:30 AM - Cardio Blast (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'קרדיו נפץ',
        v_group_session_id,
        v_current_date + INTERVAL '7.5 hours',
        v_current_date + INTERVAL '8.5 hours',
        8,
        'אולם ראשי',
        'scheduled',
        v_admin_user_id
      );

      -- 9:00 AM - Yoga Flow (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'יוגה זורמת',
        v_group_session_id,
        v_current_date + INTERVAL '9 hours',
        v_current_date + INTERVAL '10 hours',
        8,
        'אולם יוגה',
        'scheduled',
        v_admin_user_id
      );

      -- 10:30 AM - Personal Training Slot (capacity 2)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'אימון אישי',
        v_personal_session_id,
        v_current_date + INTERVAL '10.5 hours',
        v_current_date + INTERVAL '11.5 hours',
        2,
        'חדר פרטי',
        'scheduled',
        v_admin_user_id
      );

      -- Afternoon Sessions (16:00 - 20:00)
      -- 4:00 PM - HIIT (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'HIIT מאומץ',
        v_group_session_id,
        v_current_date + INTERVAL '16 hours',
        v_current_date + INTERVAL '17 hours',
        8,
        'אולם ראשי',
        'scheduled',
        v_admin_user_id
      );

      -- 5:30 PM - Strength Training (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'אימון כוח',
        v_group_session_id,
        v_current_date + INTERVAL '17.5 hours',
        v_current_date + INTERVAL '18.5 hours',
        8,
        'אולם משקולות',
        'scheduled',
        v_admin_user_id
      );

      -- 7:00 PM - Evening Flow (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'זרימת ערב',
        v_group_session_id,
        v_current_date + INTERVAL '19 hours',
        v_current_date + INTERVAL '20 hours',
        8,
        'אולם ראשי',
        'scheduled',
        v_admin_user_id
      );

      -- 8:30 PM - Late Night Burn (capacity 8)
      INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
      VALUES (
        'שריפת לילה',
        v_group_session_id,
        v_current_date + INTERVAL '20.5 hours',
        v_current_date + INTERVAL '21.5 hours',
        8,
        'אולם ראשי',
        'scheduled',
        v_admin_user_id
      );

      -- Add special events on Mondays (capacity 8)
      IF v_day_of_week = 1 THEN
        INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
        VALUES (
          'סדנת תזונה שבועית',
          v_special_event_id,
          v_current_date + INTERVAL '18 hours',
          v_current_date + INTERVAL '19 hours',
          8,
          'חדר הרצאות',
          'scheduled',
          v_admin_user_id
        );
      END IF;

      -- Add special events on Wednesdays (capacity 8)
      IF v_day_of_week = 3 THEN
        INSERT INTO public.sessions (name, type_id, start_time, end_time, capacity, location, status, created_by)
        VALUES (
          'אימון קרוספיט מיוחד',
          v_special_event_id,
          v_current_date + INTERVAL '19.5 hours',
          v_current_date + INTERVAL '20.5 hours',
          8,
          'אולם ראשי',
          'scheduled',
          v_admin_user_id
        );
      END IF;

    END IF;

    -- Move to next day
    v_current_date := v_current_date + INTERVAL '1 day';
  END LOOP;

  RAISE NOTICE 'Successfully created sessions for 1 year ahead!';
END $$;

-- ============================================================================
-- Summary
-- ============================================================================
-- This script creates approximately:
-- - ~260 days of sessions (excluding weekends)
-- - ~8 sessions per weekday = ~2,080 sessions total
-- - Mix of group sessions, personal training, and special events
-- - Sessions from 6:00 AM to 9:30 PM
-- - Capacity: 2, 4, or 8 (matching schema constraints)
-- - Status: 'scheduled' (matching schema values)
-- ============================================================================
