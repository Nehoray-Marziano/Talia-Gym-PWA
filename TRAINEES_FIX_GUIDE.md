# Fix: Trainees Not Showing in Admin Panel

## Problem
New users who sign up via Google OAuth don't appear in the admin panel's trainees list.

## Root Cause
When users sign up through OAuth, they're created in `auth.users` but not automatically added to the `profiles` table with the `trainee` role.

## Solution

### Step 1: Run the Database Migration

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Open and run `supabase/create-profile-trigger.sql`

This will:
- Create a database trigger to automatically create profiles for new users
- Backfill profiles for any existing users who don't have them
- Set all new users to `trainee` role by default

### Step 2: Verify

After running the migration, check:

```sql
-- See all users with their profiles
SELECT 
  au.email,
  p.role,
  ud.full_name,
  ud.profile_completed
FROM auth.users au
LEFT JOIN public.profiles p ON p.id = au.id
LEFT JOIN public.user_details ud ON ud.user_id = au.id
ORDER BY au.created_at DESC;
```

All users should now have:
- A row in `profiles` with `role = 'trainee'`
- If they completed onboarding: a row in `user_details` with `profile_completed = true`

### Step 3: Test

1. Go to Admin Panel → Trainees tab
2. You should now see all users who have completed onboarding
3. Search should work properly

## For Future Users

The trigger is now in place, so all new users who sign up will automatically:
1. Get a profile with `trainee` role
2. Be redirected to onboarding
3. After completing onboarding, appear in the admin panel

## Code Changes Made

1. **`src/app/actions/onboarding.ts`**
   - Now upserts profile with trainee role during onboarding
   - Ensures profile exists before saving user_details

2. **`src/hooks/useAdminQueries.ts`**
   - Changed from INNER JOIN to LEFT JOIN
   - Shows all trainees even if they haven't completed profile details

3. **Database Trigger** (new file: `supabase/create-profile-trigger.sql`)
   - Automatically creates profile for new OAuth users
   - Backfills existing users
