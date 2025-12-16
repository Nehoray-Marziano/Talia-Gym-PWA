# 🧪 Test Data Setup Guide

This guide will help you populate your Supabase database with test data so you can see the admin panel in action!

## 📋 Prerequisites

- ✅ Supabase project created
- ✅ Migration script (`001_initial_schema.sql`) already run
- ✅ All 11 tables created successfully

## Step 1: Create Test Sessions

1. **Open Supabase SQL Editor:**

   - Go to your Supabase Dashboard
   - Click **SQL Editor** in the left sidebar
   - Click **New Query**

2. **Run the test data script:**

   - Open `supabase/test-data-setup.sql` from your project
   - Copy the entire content
   - Paste it into the Supabase SQL Editor
   - Click **Run** (or press Ctrl+Enter)

3. **What this creates:**

   - ✅ Sessions for the next 7 days (today through next Tuesday)
   - ✅ Past sessions from last week (for testing attendance history)
   - ✅ Various time slots (morning, afternoon, evening)
   - ✅ All three session types (Morning HIIT, Yoga Flow, Strength Training)

4. **Verify sessions were created:**
   ```sql
   SELECT
       st.name,
       s.start_time,
       s.capacity,
       s.enrolled_count
   FROM sessions s
   JOIN session_types st ON s.session_type_id = st.id
   WHERE s.start_time >= CURRENT_DATE
   ORDER BY s.start_time
   LIMIT 10;
   ```

## Step 2: Create Test Users

You have two options for creating test users:

### Option A: Through Your App (Recommended)

1. Go to your app's sign-up page
2. Create 2-3 test accounts:
   - `sarah@example.com` / password: `TestPass123!`
   - `david@example.com` / password: `TestPass123!`
   - `maya@example.com` / password: `TestPass123!`

### Option B: Through Supabase Dashboard

1. Go to **Authentication** → **Users** in Supabase Dashboard
2. Click **Add User** → **Create New User**
3. Enter:
   - Email: `sarah@example.com`
   - Password: `TestPass123!`
   - Auto-confirm: **ON**
4. Repeat for other test users

## Step 3: Complete User Profiles

After creating users, update their profiles with realistic data:

1. **Get the user ID:**

   ```sql
   SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;
   ```

2. **Update user details** (replace `USER_ID_HERE` with actual ID):

   ```sql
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

   -- For David
   UPDATE user_details
   SET
       full_name = 'David Levi',
       age = 32,
       phone = '+972-54-987-6543',
       health_status = 'approved',
       health_notes = 'Previous knee injury - cleared',
       profile_completed = true,
       onboarded_at = NOW()
   WHERE user_id = 'DAVID_USER_ID_HERE';

   -- For Maya
   UPDATE user_details
   SET
       full_name = 'Maya Goldstein',
       age = 25,
       phone = '+972-52-555-7777',
       health_status = 'approved',
       profile_completed = true,
       onboarded_at = NOW()
   WHERE user_id = 'MAYA_USER_ID_HERE';
   ```

## Step 4: Create Test Bookings

Now let's create some bookings so you can see data in the trainee detail page:

1. **Get session IDs:**

   ```sql
   -- Get today's sessions
   SELECT id, start_time FROM sessions
   WHERE start_time::date = CURRENT_DATE
   ORDER BY start_time;

   -- Get past sessions
   SELECT id, start_time FROM sessions
   WHERE start_time < CURRENT_DATE
   ORDER BY start_time DESC
   LIMIT 5;
   ```

2. **Create upcoming bookings** (replace IDs):

   ```sql
   -- Sarah's upcoming sessions
   INSERT INTO bookings (user_id, session_id, status)
   VALUES
       ('SARAH_USER_ID', 'TODAY_SESSION_1_ID', 'confirmed'),
       ('SARAH_USER_ID', 'TOMORROW_SESSION_1_ID', 'confirmed');

   -- David's upcoming sessions
   INSERT INTO bookings (user_id, session_id, status)
   VALUES
       ('DAVID_USER_ID', 'TODAY_SESSION_2_ID', 'confirmed'),
       ('DAVID_USER_ID', 'TOMORROW_SESSION_2_ID', 'confirmed');
   ```

3. **Create past bookings with attendance:**

   ```sql
   -- Sarah's past sessions (attended)
   INSERT INTO bookings (user_id, session_id, status, attended_at)
   VALUES
       ('SARAH_USER_ID', 'PAST_SESSION_1_ID', 'attended', NOW() - INTERVAL '7 days'),
       ('SARAH_USER_ID', 'PAST_SESSION_2_ID', 'attended', NOW() - INTERVAL '6 days'),
       ('SARAH_USER_ID', 'PAST_SESSION_3_ID', 'attended', NOW() - INTERVAL '5 days');

   -- Sarah missed one
   INSERT INTO bookings (user_id, session_id, status)
   VALUES ('SARAH_USER_ID', 'PAST_SESSION_4_ID', 'no_show');

   -- David's past sessions
   INSERT INTO bookings (user_id, session_id, status, attended_at)
   VALUES
       ('DAVID_USER_ID', 'PAST_SESSION_1_ID', 'attended', NOW() - INTERVAL '7 days'),
       ('DAVID_USER_ID', 'PAST_SESSION_3_ID', 'attended', NOW() - INTERVAL '5 days');
   ```

## Step 5: Verify Everything Works

Run these queries to verify your test data:

```sql
-- Check users
SELECT
    p.email,
    ud.full_name,
    ud.phone,
    ud.health_status
FROM profiles p
JOIN user_details ud ON p.id = ud.user_id
WHERE p.role = 'trainee';

-- Check upcoming bookings
SELECT
    ud.full_name,
    st.name as session_name,
    s.start_time,
    b.status
FROM bookings b
JOIN profiles p ON b.user_id = p.id
JOIN user_details ud ON p.id = ud.user_id
JOIN sessions s ON b.session_id = s.id
JOIN session_types st ON s.session_type_id = st.id
WHERE s.start_time > NOW()
ORDER BY s.start_time;

-- Check attendance history
SELECT
    ud.full_name,
    st.name as session_name,
    s.start_time,
    b.status,
    CASE WHEN b.attended_at IS NOT NULL THEN 'Yes' ELSE 'No' END as attended
FROM bookings b
JOIN profiles p ON b.user_id = p.id
JOIN user_details ud ON p.id = ud.user_id
JOIN sessions s ON b.session_id = s.id
JOIN session_types st ON s.session_type_id = st.id
WHERE s.start_time < NOW()
ORDER BY s.start_time DESC;
```

## Step 6: Test Your Admin Panel! 🎉

Now visit your app and test:

### Test Admin Schedule Page (`/admin`)

- ✅ Should show today's sessions (Oct 22, 2025)
- ✅ Click on different dates in the calendar
- ✅ See dots under dates that have sessions
- ✅ See enrollment counts (0 initially, will increase as you add bookings)

### Test Trainees List (`/admin/trainees`)

- ✅ Should show all 3 test users
- ✅ Try searching for "Sarah" or "Cohen"
- ✅ Try searching by email
- ✅ Click on a trainee to see their detail page

### Test Trainee Detail Page (`/admin/trainees/[id]`)

- ✅ Should show full name, email, phone
- ✅ Should show upcoming sessions
- ✅ Should show past sessions with attendance
- ✅ Should calculate attendance rate correctly
- ✅ Should show bilingual session names (if you switch language)

## 🐛 Troubleshooting

### "No sessions showing"

- Check that sessions were created for today's date
- Verify time zones match (sessions use UTC)
- Run: `SELECT * FROM sessions WHERE start_time::date = CURRENT_DATE;`

### "No trainees showing"

- Verify users have `role = 'trainee'` in profiles table
- Check that user_details records were created
- Run: `SELECT * FROM profiles WHERE role = 'trainee';`

### "Bookings not showing"

- Verify session IDs and user IDs match
- Check booking status is 'confirmed' or 'attended'
- Run: `SELECT * FROM bookings;`

### "RLS Policy Error"

- Make sure you're logged in as admin
- Check that your user has `role = 'admin'` in profiles table
- Update admin role: `UPDATE profiles SET role = 'admin' WHERE email = 'YOUR_EMAIL';`

## 📝 Quick Copy-Paste Script

Here's a complete script with placeholder IDs - just update the IDs and run it all at once:

```sql
-- 1. Get user IDs (copy these first!)
SELECT id, email FROM auth.users ORDER BY created_at DESC;

-- 2. Update user details (replace USER_IDs)
UPDATE user_details SET full_name = 'Sarah Cohen', age = 28, phone = '+972-50-123-4567', health_status = 'approved', profile_completed = true, onboarded_at = NOW() WHERE user_id = 'SARAH_ID';
UPDATE user_details SET full_name = 'David Levi', age = 32, phone = '+972-54-987-6543', health_status = 'approved', profile_completed = true, onboarded_at = NOW() WHERE user_id = 'DAVID_ID';

-- 3. Get session IDs (copy these next!)
SELECT id, start_time FROM sessions WHERE start_time >= CURRENT_DATE ORDER BY start_time LIMIT 10;
SELECT id, start_time FROM sessions WHERE start_time < CURRENT_DATE ORDER BY start_time DESC LIMIT 5;

-- 4. Create bookings (replace all IDs)
INSERT INTO bookings (user_id, session_id, status) VALUES ('SARAH_ID', 'TODAY_SESSION_ID', 'confirmed');
INSERT INTO bookings (user_id, session_id, status) VALUES ('DAVID_ID', 'TODAY_SESSION_ID_2', 'confirmed');
INSERT INTO bookings (user_id, session_id, status, attended_at) VALUES ('SARAH_ID', 'PAST_SESSION_ID', 'attended', NOW() - INTERVAL '7 days');

-- 5. Verify
SELECT COUNT(*) as session_count FROM sessions WHERE start_time >= CURRENT_DATE;
SELECT COUNT(*) as trainee_count FROM profiles WHERE role = 'trainee';
SELECT COUNT(*) as booking_count FROM bookings;
```

---

**That's it! Your admin panel should now be fully functional with real data! 🎉**

If you run into any issues, check the troubleshooting section or let me know!
