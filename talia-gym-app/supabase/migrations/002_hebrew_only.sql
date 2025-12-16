-- ============================================================================
-- Talia Gym App - Hebrew-Only Database Schema
-- ============================================================================
-- Description: Complete database schema for gym management system (Hebrew only)
-- Features: User profiles, subscriptions, packages, sessions, bookings
-- Version: 2.0.0 - Hebrew Only
-- Date: 2025-10-29
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- HELPER FUNCTIONS (Must be defined before RLS policies)
-- ============================================================================

-- Function: is_admin
-- Checks if current user is admin without causing RLS recursion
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

-- ============================================================================
-- TABLE 1: profiles
-- Purpose: Extends Supabase auth.users with app-specific user data
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'trainee' CHECK (role IN ('trainee', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Add RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- No separate admin policy for profiles to avoid recursion
-- Admins can view all profiles through their own SELECT policy

-- ============================================================================
-- TABLE 2: user_details
-- Purpose: Stores personal information and health declarations
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name text,
  age integer CHECK (age IS NULL OR (age >= 13 AND age <= 120)),
  phone text,
  health_status text CHECK (health_status IS NULL OR health_status IN ('healthy', 'conditional')),
  health_notes text,
  profile_completed boolean NOT NULL DEFAULT false,
  onboarded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_user_details_user_id ON public.user_details(user_id);
CREATE INDEX idx_user_details_profile_completed ON public.user_details(profile_completed);

-- RLS
ALTER TABLE public.user_details ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own details"
  ON public.user_details FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own details"
  ON public.user_details FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own details"
  ON public.user_details FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all user details"
  ON public.user_details FOR SELECT
  USING (is_admin());

-- ============================================================================
-- TABLE 3: subscription_tiers
-- Purpose: Available subscription plans (Bronze, Silver, Gold)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.subscription_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  credits_per_month integer NOT NULL CHECK (credits_per_month > 0),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.subscription_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active subscription tiers"
  ON public.subscription_tiers FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage subscription tiers"
  ON public.subscription_tiers FOR ALL
  USING (is_admin());

-- ============================================================================
-- TABLE 4: session_packages
-- Purpose: Pay-as-you-go credit packages
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.session_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  credits integer NOT NULL CHECK (credits > 0),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  price_per_credit numeric(10,2) GENERATED ALWAYS AS (price / credits) STORED,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.session_packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active session packages"
  ON public.session_packages FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage session packages"
  ON public.session_packages FOR ALL
  USING (is_admin());

-- ============================================================================
-- TABLE 5: user_subscriptions
-- Purpose: Tracks active and past subscriptions
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier_id uuid NOT NULL REFERENCES public.subscription_tiers(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  auto_renew boolean NOT NULL DEFAULT true,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT valid_date_range CHECK (end_date > start_date)
);

-- Indexes
CREATE INDEX idx_user_subscriptions_user_id ON public.user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON public.user_subscriptions(status);
CREATE INDEX idx_user_subscriptions_end_date ON public.user_subscriptions(end_date);

-- RLS
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON public.user_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions"
  ON public.user_subscriptions FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can manage all subscriptions"
  ON public.user_subscriptions FOR ALL
  USING (is_admin());

-- ============================================================================
-- TABLE 6: user_package_credits
-- Purpose: Tracks remaining credits from purchased packages
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_package_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  package_id uuid NOT NULL REFERENCES public.session_packages(id) ON DELETE RESTRICT,
  remaining_credits integer NOT NULL CHECK (remaining_credits >= 0),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_user_package_credits_user_id ON public.user_package_credits(user_id);
CREATE INDEX idx_user_package_credits_expires_at ON public.user_package_credits(expires_at);

-- RLS
ALTER TABLE public.user_package_credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own package credits"
  ON public.user_package_credits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all package credits"
  ON public.user_package_credits FOR SELECT
  USING (is_admin());

-- ============================================================================
-- TABLE 7: session_types
-- Purpose: Types of workout sessions (Group Class, One-on-One, Special Event)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.session_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  color text NOT NULL,
  icon text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.session_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active session types"
  ON public.session_types FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage session types"
  ON public.session_types FOR ALL
  USING (is_admin());

-- ============================================================================
-- TABLE 8: sessions
-- Purpose: Scheduled workout sessions
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type_id uuid NOT NULL REFERENCES public.session_types(id) ON DELETE RESTRICT,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  capacity integer NOT NULL CHECK (capacity IN (2, 4, 8)),
  enrolled_count integer NOT NULL DEFAULT 0 CHECK (enrolled_count >= 0 AND enrolled_count <= capacity),
  location text,
  notes text,
  instructor_notes text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled', 'completed')),
  is_recurring boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT valid_time_range CHECK (end_time > start_time)
);

-- Indexes
CREATE INDEX idx_sessions_start_time ON public.sessions(start_time);
CREATE INDEX idx_sessions_type_id ON public.sessions(type_id);
CREATE INDEX idx_sessions_status ON public.sessions(status);
CREATE INDEX idx_sessions_created_by ON public.sessions(created_by);

-- RLS
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view non-cancelled sessions"
  ON public.sessions FOR SELECT
  USING (status != 'cancelled');

CREATE POLICY "Admins can manage all sessions"
  ON public.sessions FOR ALL
  USING (is_admin());

-- ============================================================================
-- TABLE 9: bookings
-- Purpose: Tracks user session reservations
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'attended', 'no_show')),
  booked_at timestamptz NOT NULL DEFAULT now(),
  cancelled_at timestamptz,
  attended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, session_id)
);

-- Indexes
CREATE INDEX idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX idx_bookings_session_id ON public.bookings(session_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);

-- RLS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can manage all bookings"
  ON public.bookings FOR ALL
  USING (is_admin());

-- ============================================================================
-- TABLE 10: credit_transactions
-- Purpose: Logs all credit usage and refunds
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  amount integer NOT NULL,
  transaction_type text NOT NULL CHECK (transaction_type IN ('deduction', 'refund', 'purchase', 'subscription_renewal')),
  source text NOT NULL CHECK (source IN ('subscription', 'package')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_credit_transactions_user_id ON public.credit_transactions(user_id);
CREATE INDEX idx_credit_transactions_booking_id ON public.credit_transactions(booking_id);
CREATE INDEX idx_credit_transactions_created_at ON public.credit_transactions(created_at);

-- RLS
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions"
  ON public.credit_transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all transactions"
  ON public.credit_transactions FOR SELECT
  USING (is_admin());

-- ============================================================================
-- TABLE 11: admin_schedule_templates
-- Purpose: Reusable weekly schedule templates
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_schedule_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_name text NOT NULL,
  day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  session_name text NOT NULL,
  session_type_id uuid NOT NULL REFERENCES public.session_types(id) ON DELETE RESTRICT,
  start_time time NOT NULL,
  end_time time NOT NULL,
  capacity integer NOT NULL CHECK (capacity IN (2, 4, 8)),
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT valid_template_time_range CHECK (end_time > start_time)
);

-- Indexes
CREATE INDEX idx_admin_schedule_templates_day_of_week ON public.admin_schedule_templates(day_of_week);
CREATE INDEX idx_admin_schedule_templates_is_active ON public.admin_schedule_templates(is_active);

-- RLS
ALTER TABLE public.admin_schedule_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage schedule templates"
  ON public.admin_schedule_templates FOR ALL
  USING (is_admin());

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Note: is_admin() function is defined at the top of this file before RLS policies

-- Function: get_user_credits
-- Returns total available credits for a user
CREATE OR REPLACE FUNCTION public.get_user_credits(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  subscription_credits integer := 0;
  package_credits integer := 0;
BEGIN
  -- Get credits from active subscription
  SELECT COALESCE(st.credits_per_month, 0) INTO subscription_credits
  FROM public.user_subscriptions us
  JOIN public.subscription_tiers st ON st.id = us.tier_id
  WHERE us.user_id = p_user_id
    AND us.status = 'active'
    AND us.start_date <= CURRENT_DATE
    AND us.end_date >= CURRENT_DATE
  LIMIT 1;

  -- Get credits from packages
  SELECT COALESCE(SUM(remaining_credits), 0) INTO package_credits
  FROM public.user_package_credits
  WHERE user_id = p_user_id
    AND (expires_at IS NULL OR expires_at > NOW());

  RETURN subscription_credits + package_credits;
END;
$$;

-- Function: can_cancel_booking
-- Checks if a booking can be cancelled (24h before session)
CREATE OR REPLACE FUNCTION public.can_cancel_booking(p_booking_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  session_start timestamptz;
BEGIN
  SELECT s.start_time INTO session_start
  FROM public.bookings b
  JOIN public.sessions s ON s.id = b.session_id
  WHERE b.id = p_booking_id;

  RETURN (session_start - NOW()) > INTERVAL '24 hours';
END;
$$;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger: Create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  
  INSERT INTO public.user_details (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Trigger: Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_user_details ON public.user_details;
CREATE TRIGGER set_updated_at_user_details BEFORE UPDATE ON public.user_details
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_subscription_tiers ON public.subscription_tiers;
CREATE TRIGGER set_updated_at_subscription_tiers BEFORE UPDATE ON public.subscription_tiers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_session_packages ON public.session_packages;
CREATE TRIGGER set_updated_at_session_packages BEFORE UPDATE ON public.session_packages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_user_subscriptions ON public.user_subscriptions;
CREATE TRIGGER set_updated_at_user_subscriptions BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_user_package_credits ON public.user_package_credits;
CREATE TRIGGER set_updated_at_user_package_credits BEFORE UPDATE ON public.user_package_credits
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_session_types ON public.session_types;
CREATE TRIGGER set_updated_at_session_types BEFORE UPDATE ON public.session_types
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_sessions ON public.sessions;
CREATE TRIGGER set_updated_at_sessions BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_bookings ON public.bookings;
CREATE TRIGGER set_updated_at_bookings BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_admin_schedule_templates ON public.admin_schedule_templates;
CREATE TRIGGER set_updated_at_admin_schedule_templates BEFORE UPDATE ON public.admin_schedule_templates
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Session Types
INSERT INTO public.session_types (name, description, color, icon) VALUES
  ('אימון קבוצתי', 'אימון קבוצתי סטנדרטי', '#10b981', 'users'),
  ('אימון אישי', 'אימון אישי פרטי', '#f59e0b', 'user'),
  ('אירוע מיוחד', 'סדנה או אירוע מיוחד', '#8b5cf6', 'star')
ON CONFLICT (name) DO NOTHING;

-- Subscription Tiers
INSERT INTO public.subscription_tiers (name, credits_per_month, price, description, sort_order) VALUES
  ('ארד', 8, 299.00, 'מושלם למתאמנים מזדמנים', 1),
  ('כסף', 12, 399.00, 'מושלם למתאמנים קבועים', 2),
  ('זהב', 20, 599.00, 'גמישות מקסימלית ל-VIPs', 3)
ON CONFLICT (name) DO NOTHING;

-- Session Packages
INSERT INTO public.session_packages (name, credits, price, description, sort_order) VALUES
  ('חבילת 5', 5, 150.00, 'נהדר לתחילת דרך', 1),
  ('חבילת 10', 10, 280.00, 'הבחירה הפופולרית ביותר', 2),
  ('חבילת 20', 20, 520.00, 'ערך מעולה למחויבים', 3)
ON CONFLICT DO NOTHING;
