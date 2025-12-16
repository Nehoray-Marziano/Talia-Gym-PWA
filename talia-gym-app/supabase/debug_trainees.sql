-- ============================================================================
-- Debug Trainees Query
-- ============================================================================
-- Run this to check if data exists and RLS is working
-- ============================================================================

-- 1. Check if is_admin() function exists
SELECT public.is_admin() as am_i_admin;

-- 2. Check all profiles with role trainee
SELECT 
  p.id,
  p.email,
  p.role,
  ud.full_name,
  ud.phone,
  ud.profile_completed
FROM public.profiles p
LEFT JOIN public.user_details ud ON ud.user_id = p.id
WHERE p.role = 'trainee';

-- 3. Check user_details directly
SELECT * FROM public.user_details;

-- 4. Check if current user is admin
SELECT 
  auth.uid() as current_user_id,
  p.role as my_role
FROM public.profiles p
WHERE p.id = auth.uid();

-- 5. Test the exact query the app uses
SELECT 
  p.id,
  p.email,
  json_build_object(
    'full_name', ud.full_name,
    'phone', ud.phone
  ) as user_details
FROM public.profiles p
INNER JOIN public.user_details ud ON ud.user_id = p.id
WHERE p.role = 'trainee'
ORDER BY p.email ASC;
