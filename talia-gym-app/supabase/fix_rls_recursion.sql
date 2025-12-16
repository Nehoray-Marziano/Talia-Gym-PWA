-- ============================================================================
-- Fix RLS Recursion Issue
-- ============================================================================
-- Purpose: Update admin policies to use is_admin() function instead of querying profiles directly
-- This prevents infinite recursion in RLS policy evaluation
-- Run this script in Supabase SQL Editor after running 002_hebrew_only.sql
-- ============================================================================

-- Step 1: Create the is_admin() helper function (if not already exists)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Step 2: Drop and recreate all admin policies to use is_admin()

-- user_details: Admin can view all user details
DROP POLICY IF EXISTS "Admins can view all user details" ON public.user_details;
CREATE POLICY "Admins can view all user details"
  ON public.user_details FOR SELECT
  USING (is_admin());

-- subscription_tiers: Admin can manage all tiers
DROP POLICY IF EXISTS "Admins can manage subscription tiers" ON public.subscription_tiers;
CREATE POLICY "Admins can manage subscription tiers"
  ON public.subscription_tiers FOR ALL
  USING (is_admin());

-- session_packages: Admin can manage all packages
DROP POLICY IF EXISTS "Admins can manage session packages" ON public.session_packages;
CREATE POLICY "Admins can manage session packages"
  ON public.session_packages FOR ALL
  USING (is_admin());

-- user_subscriptions: Admin can view and manage all subscriptions
DROP POLICY IF EXISTS "Admins can view all subscriptions" ON public.user_subscriptions;
CREATE POLICY "Admins can view all subscriptions"
  ON public.user_subscriptions FOR SELECT
  USING (is_admin());

DROP POLICY IF EXISTS "Admins can manage all subscriptions" ON public.user_subscriptions;
CREATE POLICY "Admins can manage all subscriptions"
  ON public.user_subscriptions FOR ALL
  USING (is_admin());

-- user_package_credits: Admin can view all package credits
DROP POLICY IF EXISTS "Admins can view all package credits" ON public.user_package_credits;
CREATE POLICY "Admins can view all package credits"
  ON public.user_package_credits FOR SELECT
  USING (is_admin());

-- session_types: Admin can manage all session types
DROP POLICY IF EXISTS "Admins can manage session types" ON public.session_types;
CREATE POLICY "Admins can manage session types"
  ON public.session_types FOR ALL
  USING (is_admin());

-- sessions: Admin can manage all sessions
DROP POLICY IF EXISTS "Admins can manage all sessions" ON public.sessions;
CREATE POLICY "Admins can manage all sessions"
  ON public.sessions FOR ALL
  USING (is_admin());

-- bookings: Admin can view and manage all bookings
DROP POLICY IF EXISTS "Admins can view all bookings" ON public.bookings;
CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  USING (is_admin());

DROP POLICY IF EXISTS "Admins can manage all bookings" ON public.bookings;
CREATE POLICY "Admins can manage all bookings"
  ON public.bookings FOR ALL
  USING (is_admin());

-- credit_transactions: Admin can view all transactions
DROP POLICY IF EXISTS "Admins can view all transactions" ON public.credit_transactions;
CREATE POLICY "Admins can view all transactions"
  ON public.credit_transactions FOR SELECT
  USING (is_admin());

-- admin_schedule_templates: Admin can manage all templates
DROP POLICY IF EXISTS "Admins can manage schedule templates" ON public.admin_schedule_templates;
CREATE POLICY "Admins can manage schedule templates"
  ON public.admin_schedule_templates FOR ALL
  USING (is_admin());

-- Step 3: Drop the problematic admin policy from profiles (if it exists)
-- This was causing the recursion in the first place
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Step 4: Re-create the admin policy for viewing all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (is_admin());

-- ============================================================================
-- DONE! The RLS recursion issue should now be fixed.
-- You can test by signing in as an admin and accessing the admin panel.
-- ============================================================================
