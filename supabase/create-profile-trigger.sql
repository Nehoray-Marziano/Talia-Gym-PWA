-- ================================================
-- Create Profile Trigger for New Users
-- ================================================
-- This ensures every new user gets a profile automatically
-- Run this in Supabase SQL Editor

-- Function to create profile for new auth users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    'trainee', -- Default role for all new users
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger that runs when a new user is created in auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ================================================
-- Backfill: Create profiles for existing auth users
-- ================================================
-- This ensures any existing users who don't have profiles get one

INSERT INTO public.profiles (id, email, role, created_at, updated_at)
SELECT 
  au.id,
  au.email,
  'trainee',
  au.created_at,
  NOW()
FROM auth.users au
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = au.id
)
ON CONFLICT (id) DO NOTHING;

-- ================================================
-- Verify the setup
-- ================================================
SELECT 
  'Created ' || COUNT(*) || ' missing profiles' as result
FROM auth.users au
LEFT JOIN public.profiles p ON p.id = au.id
WHERE p.id IS NOT NULL;

-- Show all users with their profiles
SELECT 
  au.email,
  au.created_at as user_created,
  p.role,
  ud.full_name,
  ud.profile_completed
FROM auth.users au
LEFT JOIN public.profiles p ON p.id = au.id
LEFT JOIN public.user_details ud ON ud.user_id = au.id
ORDER BY au.created_at DESC;
