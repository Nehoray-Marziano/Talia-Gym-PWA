-- ============================================================================
-- Talia Gym App - Initial Database Schema
-- ============================================================================
-- Description: Complete database schema for gym management system
-- Features: User profiles, subscriptions, packages, sessions, bookings
-- Version: 1.0.0
-- Date: 2025-10-12
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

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
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 3: subscription_tiers
-- Purpose: Available subscription plans (Bronze, Silver, Gold)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.subscription_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  name_he text NOT NULL,
  credits_per_month integer NOT NULL CHECK (credits_per_month > 0),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  description text,
  description_he text,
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
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 4: session_packages
-- Purpose: Pay-as-you-go credit packages
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.session_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_he text NOT NULL,
  credits integer NOT NULL CHECK (credits > 0),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  price_per_credit numeric(10,2) GENERATED ALWAYS AS (price / credits) STORED,
  description text,
  description_he text,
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
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 5: user_subscriptions
-- Purpose: Active/past subscription records for users
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier_id uuid NOT NULL REFERENCES public.subscription_tiers(id),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  credits_remaining integer NOT NULL DEFAULT 0 CHECK (credits_remaining >= 0),
  start_date date NOT NULL,
  current_period_start date NOT NULL,
  current_period_end date NOT NULL,
  next_billing_date date,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_user_subscriptions_user_status ON public.user_subscriptions(user_id, status);
CREATE INDEX idx_user_subscriptions_next_billing ON public.user_subscriptions(next_billing_date);

-- RLS
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON public.user_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions"
  ON public.user_subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage subscriptions"
  ON public.user_subscriptions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 6: user_package_credits
-- Purpose: Purchased pay-as-you-go credits (non-expiring)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_package_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  package_id uuid NOT NULL REFERENCES public.session_packages(id),
  credits_purchased integer NOT NULL CHECK (credits_purchased > 0),
  credits_remaining integer NOT NULL CHECK (credits_remaining >= 0 AND credits_remaining <= credits_purchased),
  purchase_date timestamptz NOT NULL DEFAULT now(),
  fully_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_user_package_credits_user_remaining ON public.user_package_credits(user_id, credits_remaining);

-- RLS
ALTER TABLE public.user_package_credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own package credits"
  ON public.user_package_credits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all package credits"
  ON public.user_package_credits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage package credits"
  ON public.user_package_credits FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 7: session_types
-- Purpose: Categories for gym sessions (Group, One-on-One, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.session_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  name_he text NOT NULL,
  description text,
  description_he text,
  color text,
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
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 8: sessions
-- Purpose: Gym class sessions created by admin
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_he text NOT NULL,
  type_id uuid NOT NULL REFERENCES public.session_types(id),
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL CHECK (end_time > start_time),
  capacity integer NOT NULL CHECK (capacity IN (2, 4, 8)),
  enrolled_count integer NOT NULL DEFAULT 0 CHECK (enrolled_count >= 0 AND enrolled_count <= capacity),
  description text,
  description_he text,
  location text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  is_special boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_sessions_start_time_status ON public.sessions(start_time, status);
CREATE INDEX idx_sessions_created_by ON public.sessions(created_by);
CREATE INDEX idx_sessions_availability ON public.sessions(start_time, capacity, enrolled_count) WHERE status = 'scheduled';

-- RLS
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scheduled sessions"
  ON public.sessions FOR SELECT
  USING (status IN ('scheduled', 'in_progress'));

CREATE POLICY "Admins can manage all sessions"
  ON public.sessions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 9: bookings
-- Purpose: Trainee session reservations
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'attended', 'no_show')),
  credit_source text NOT NULL CHECK (credit_source IN ('subscription', 'package')),
  subscription_id uuid REFERENCES public.user_subscriptions(id),
  package_credit_id uuid REFERENCES public.user_package_credits(id),
  booked_at timestamptz NOT NULL DEFAULT now(),
  cancelled_at timestamptz,
  attended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  -- Ensure either subscription_id OR package_credit_id is set (not both, not neither)
  CONSTRAINT booking_credit_source_check CHECK (
    (credit_source = 'subscription' AND subscription_id IS NOT NULL AND package_credit_id IS NULL) OR
    (credit_source = 'package' AND package_credit_id IS NOT NULL AND subscription_id IS NULL)
  ),
  
  -- Prevent duplicate bookings
  CONSTRAINT unique_user_session UNIQUE (user_id, session_id)
);

-- Indexes
CREATE INDEX idx_bookings_user_status ON public.bookings(user_id, status);
CREATE INDEX idx_bookings_session_status ON public.bookings(session_id, status);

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
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage all bookings"
  ON public.bookings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 10: credit_transactions
-- Purpose: Audit log for all credit movements
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_type text NOT NULL CHECK (transaction_type IN ('package_purchase', 'subscription_renewal', 'booking_deduct', 'booking_refund', 'subscription_expiry', 'admin_adjustment')),
  credit_source text NOT NULL CHECK (credit_source IN ('subscription', 'package')),
  credits_change integer NOT NULL,
  balance_before integer NOT NULL CHECK (balance_before >= 0),
  balance_after integer NOT NULL CHECK (balance_after >= 0),
  reference_type text CHECK (reference_type IN ('booking', 'subscription', 'package')),
  reference_id uuid,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_credit_transactions_user_created ON public.credit_transactions(user_id, created_at DESC);
CREATE INDEX idx_credit_transactions_reference ON public.credit_transactions(reference_type, reference_id);

-- RLS
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions"
  ON public.credit_transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all transactions"
  ON public.credit_transactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can create transactions"
  ON public.credit_transactions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- TABLE 11: admin_schedule_templates (Optional)
-- Purpose: Reusable weekly schedule patterns for admin
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_schedule_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_name text NOT NULL,
  day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 4),
  session_name text NOT NULL,
  session_name_he text NOT NULL,
  session_type_id uuid NOT NULL REFERENCES public.session_types(id),
  start_time time NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0 AND duration_minutes <= 180),
  capacity integer NOT NULL CHECK (capacity IN (2, 4, 8)),
  description text,
  description_he text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_admin_schedule_templates_lookup ON public.admin_schedule_templates(template_name, day_of_week, start_time);

-- RLS
ALTER TABLE public.admin_schedule_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage schedule templates"
  ON public.admin_schedule_templates FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.user_details
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.subscription_tiers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.session_packages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.user_package_credits
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.session_types
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.admin_schedule_templates
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function: Auto-create profile and user_details on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  
  -- Create empty user_details
  INSERT INTO public.user_details (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Create profile on auth.users insert
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function: Update session enrolled_count when booking changes
CREATE OR REPLACE FUNCTION public.update_session_enrollment()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'confirmed' THEN
    -- Increment enrolled_count
    UPDATE public.sessions
    SET enrolled_count = enrolled_count + 1
    WHERE id = NEW.session_id;
    
  ELSIF TG_OP = 'UPDATE' THEN
    -- Booking was cancelled
    IF OLD.status = 'confirmed' AND NEW.status = 'cancelled' THEN
      UPDATE public.sessions
      SET enrolled_count = enrolled_count - 1
      WHERE id = NEW.session_id;
    -- Booking was restored
    ELSIF OLD.status = 'cancelled' AND NEW.status = 'confirmed' THEN
      UPDATE public.sessions
      SET enrolled_count = enrolled_count + 1
      WHERE id = NEW.session_id;
    END IF;
    
  ELSIF TG_OP = 'DELETE' AND OLD.status = 'confirmed' THEN
    -- Decrement enrolled_count
    UPDATE public.sessions
    SET enrolled_count = enrolled_count - 1
    WHERE id = OLD.session_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Automatically update enrolled_count
CREATE TRIGGER manage_session_enrollment
  AFTER INSERT OR UPDATE OR DELETE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_session_enrollment();

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function: Get user's total available credits
CREATE OR REPLACE FUNCTION public.get_user_credits(p_user_id uuid)
RETURNS TABLE (
  subscription_credits integer,
  package_credits integer,
  total_credits integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(
      (SELECT credits_remaining FROM public.user_subscriptions 
       WHERE user_id = p_user_id AND status = 'active' 
       LIMIT 1),
      0
    ) as subscription_credits,
    COALESCE(
      (SELECT SUM(credits_remaining) FROM public.user_package_credits 
       WHERE user_id = p_user_id),
      0
    )::integer as package_credits,
    COALESCE(
      (SELECT credits_remaining FROM public.user_subscriptions 
       WHERE user_id = p_user_id AND status = 'active' 
       LIMIT 1),
      0
    ) + COALESCE(
      (SELECT SUM(credits_remaining) FROM public.user_package_credits 
       WHERE user_id = p_user_id),
      0
    )::integer as total_credits;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Check if booking can be cancelled (10-hour rule)
CREATE OR REPLACE FUNCTION public.can_cancel_booking(p_booking_id uuid)
RETURNS boolean AS $$
DECLARE
  v_session_start timestamptz;
  v_status text;
BEGIN
  SELECT s.start_time, b.status
  INTO v_session_start, v_status
  FROM public.bookings b
  JOIN public.sessions s ON s.id = b.session_id
  WHERE b.id = p_booking_id;
  
  IF v_status != 'confirmed' THEN
    RETURN false;
  END IF;
  
  RETURN (v_session_start - INTERVAL '10 hours') > now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SEED DATA (Optional - for development/testing)
-- ============================================================================

-- Insert default session types
INSERT INTO public.session_types (name, name_he, description, description_he, color, icon) VALUES
  ('Group Class', 'אימון קבוצתי', 'Standard group workout session', 'אימון קבוצתי סטנדרטי', '#10b981', 'users'),
  ('One-on-One', 'אימון אישי', 'Personal training session', 'אימון אישי פרטי', '#f59e0b', 'user'),
  ('Special Event', 'אירוע מיוחד', 'Special workshop or event', 'סדנה או אירוע מיוחד', '#8b5cf6', 'star')
ON CONFLICT (name) DO NOTHING;

-- Insert default subscription tiers
INSERT INTO public.subscription_tiers (name, name_he, credits_per_month, price, description, description_he, sort_order) VALUES
  ('Bronze', 'ברונזה', 4, 199.00, '4 sessions per month', '4 אימונים בחודש', 1),
  ('Silver', 'כסף', 8, 349.00, '8 sessions per month', '8 אימונים בחודש', 2),
  ('Gold', 'זהב', 12, 479.00, '12 sessions per month', '12 אימונים בחודש', 3)
ON CONFLICT (name) DO NOTHING;

-- Insert default session packages
INSERT INTO public.session_packages (name, name_he, credits, price, description, description_he, sort_order) VALUES
  ('5 Sessions', '5 אימונים', 5, 275.00, 'Package of 5 sessions', 'חבילה של 5 אימונים', 1),
  ('10 Sessions', '10 אימונים', 10, 499.00, 'Package of 10 sessions', 'חבילה של 10 אימונים', 2),
  ('20 Sessions', '20 אימונים', 20, 899.00, 'Package of 20 sessions', 'חבילה של 20 אימונים', 3)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================

-- Add comments to tables for documentation
COMMENT ON TABLE public.profiles IS 'Extends Supabase auth.users with app-specific user data';
COMMENT ON TABLE public.user_details IS 'Personal information and health declarations for users';
COMMENT ON TABLE public.subscription_tiers IS 'Available subscription plans (Bronze, Silver, Gold)';
COMMENT ON TABLE public.session_packages IS 'Pay-as-you-go credit packages';
COMMENT ON TABLE public.user_subscriptions IS 'Active and past subscription records for users';
COMMENT ON TABLE public.user_package_credits IS 'Purchased pay-as-you-go credits (non-expiring)';
COMMENT ON TABLE public.session_types IS 'Categories for gym sessions';
COMMENT ON TABLE public.sessions IS 'Gym class sessions created by admin';
COMMENT ON TABLE public.bookings IS 'Trainee session reservations';
COMMENT ON TABLE public.credit_transactions IS 'Audit log for all credit movements';
COMMENT ON TABLE public.admin_schedule_templates IS 'Reusable weekly schedule patterns for admin';
