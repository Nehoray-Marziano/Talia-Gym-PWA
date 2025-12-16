# RLS Policy Fix for Profiles Table

## The Problem

When users complete onboarding, the server action tries to insert a profile but gets blocked by Row-Level Security (RLS) policies with error:
```
new row violates row-level security policy for table "profiles"
```

## Solution Options

You have two options to fix this:

### Option 1: Add Service Role Key (Recommended)

This allows server-side code to bypass RLS when needed.

**Steps:**

1. **Get your Service Role Key:**
   - Go to Supabase Dashboard → Settings → API
   - Find "service_role" key (it's secret, starts with `eyJ...`)
   - Copy it

2. **Add to `.env.local`:**
   ```env
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ```

3. **Restart your dev server**

4. **Test:** Try completing onboarding again - it should work!

### Option 2: Fix RLS Policies (Alternative)

If you prefer not to use the service role key, you can update the RLS policies to allow users to insert their own profiles.

**Steps:**

1. Go to Supabase Dashboard → SQL Editor
2. Run `supabase/fix-rls-policies.sql`

This creates policies that allow:
- Users to insert/update their own profile
- Admins to view all profiles
- Service role to bypass all restrictions

## What Was Changed

1. **Created `src/lib/supabase/admin.ts`**
   - Admin client that uses service role key
   - Bypasses RLS for authorized server operations

2. **Updated `src/app/actions/onboarding.ts`**
   - Uses admin client to create profiles
   - Regular client for user_details (user owns this data)

## Why This Happens

RLS policies protect your data by ensuring users can only access what they're authorized to see. When a new user signs up:
1. They authenticate with Google
2. They exist in `auth.users` but not in `profiles` yet
3. The server tries to create a profile for them
4. RLS blocks it because the policy might not allow profile creation

The service role key is designed for trusted server-side operations like this.

## Security Note

⚠️ **IMPORTANT**: The service role key has full database access. Only use it:
- In server-side code (never client-side)
- For trusted operations (like onboarding)
- Keep it secret (add to `.gitignore`)

The admin client we created is only used in server actions, which are secure and only run on the server.
