# 🗄️ Supabase Database Setup Guide

Complete guide to set up all database tables for the Talia Gym App.

---

## 📋 **Table of Contents**

1. [Overview](#overview)
2. [Step-by-Step Setup](#step-by-step-setup)
3. [Table Schemas](#table-schemas)
4. [Row Level Security (RLS)](#row-level-security-rls)
5. [Testing Your Setup](#testing-your-setup)

---

## 🎯 **Overview**

We'll create the following tables:

1. **`profiles`** - Extended user information (linked to auth.users)
2. **`classes`** - Gym classes/sessions offered
3. **`bookings`** - User bookings for classes
4. **`payments`** - Payment records
5. **`attendance`** - Track who attended which class

---

## 🚀 **Step-by-Step Setup**

### **Step 1: Access Supabase SQL Editor**

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click on **"SQL Editor"** in the left sidebar
4. Click **"New query"**

### **Step 2: Run the Setup Script**

Copy and paste the complete SQL script below into the SQL Editor and click **"Run"**.

---

## 📊 **Complete Database Schema**

### **Full Setup Script (Copy & Run This)**

```sql
-- ============================================
-- TALIA GYM APP - DATABASE SETUP
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PROFILES TABLE
-- ============================================
-- Extended user information linked to auth.users

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  date_of_birth DATE,
  preferred_language TEXT DEFAULT 'he' CHECK (preferred_language IN ('he', 'en')),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ============================================
-- 2. CLASSES TABLE
-- ============================================
-- Gym classes/sessions offered

CREATE TABLE IF NOT EXISTS public.classes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  name_he TEXT NOT NULL, -- Hebrew name
  description TEXT,
  description_he TEXT, -- Hebrew description
  instructor_name TEXT NOT NULL,
  instructor_name_he TEXT, -- Hebrew instructor name
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  max_capacity INTEGER NOT NULL DEFAULT 20,
  price_ils DECIMAL(10, 2) NOT NULL, -- Price in Israeli Shekels
  class_type TEXT NOT NULL CHECK (class_type IN ('yoga', 'pilates', 'cardio', 'strength', 'dance', 'martial_arts', 'other')),
  difficulty_level TEXT NOT NULL CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for filtering active classes
CREATE INDEX IF NOT EXISTS idx_classes_active ON public.classes(is_active);
CREATE INDEX IF NOT EXISTS idx_classes_type ON public.classes(class_type);

-- ============================================
-- 3. CLASS SCHEDULES TABLE
-- ============================================
-- Specific scheduled instances of classes

CREATE TABLE IF NOT EXISTS public.class_schedules (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE NOT NULL,
  scheduled_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  available_spots INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(class_id, scheduled_date, start_time)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_schedules_date ON public.class_schedules(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_schedules_class ON public.class_schedules(class_id);
CREATE INDEX IF NOT EXISTS idx_schedules_status ON public.class_schedules(status);

-- ============================================
-- 4. BOOKINGS TABLE
-- ============================================
-- User bookings for scheduled classes

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  schedule_id UUID REFERENCES public.class_schedules(id) ON DELETE CASCADE NOT NULL,
  booking_status TEXT NOT NULL DEFAULT 'pending' CHECK (booking_status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  total_price_ils DECIMAL(10, 2) NOT NULL,
  booking_notes TEXT,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, schedule_id) -- Prevent duplicate bookings
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_schedule ON public.bookings(schedule_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(booking_status);
CREATE INDEX IF NOT EXISTS idx_bookings_payment ON public.bookings(payment_status);

-- ============================================
-- 5. PAYMENTS TABLE
-- ============================================
-- Payment records for bookings

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount_ils DECIMAL(10, 2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('credit_card', 'debit_card', 'cash', 'bank_transfer', 'other')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  transaction_id TEXT, -- External payment gateway transaction ID
  payment_gateway TEXT, -- e.g., 'stripe', 'paypal', 'tranzila'
  payment_metadata JSONB, -- Store additional payment details
  paid_at TIMESTAMP WITH TIME ZONE,
  refunded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_transaction ON public.payments(transaction_id);

-- ============================================
-- 6. ATTENDANCE TABLE
-- ============================================
-- Track who attended which class

CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE NOT NULL UNIQUE,
  schedule_id UUID REFERENCES public.class_schedules(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  attended BOOLEAN NOT NULL DEFAULT false,
  check_in_time TIMESTAMP WITH TIME ZONE,
  check_out_time TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_attendance_booking ON public.attendance(booking_id);
CREATE INDEX IF NOT EXISTS idx_attendance_schedule ON public.attendance(schedule_id);
CREATE INDEX IF NOT EXISTS idx_attendance_user ON public.attendance(user_id);

-- ============================================
-- 7. UPDATED_AT TRIGGER FUNCTION
-- ============================================
-- Automatically update updated_at timestamp

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.classes FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.class_schedules FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.attendance FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- 8. AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================
-- Automatically create a profile when a new user signs up

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Database setup completed successfully!';
  RAISE NOTICE '📊 Tables created: profiles, classes, class_schedules, bookings, payments, attendance';
  RAISE NOTICE '🔐 Next step: Set up Row Level Security (RLS) policies';
END $$;
```

---

## 🔐 **Row Level Security (RLS)**

Now let's secure the tables with Row Level Security policies.

### **RLS Setup Script (Run This Next)**

```sql
-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- CLASSES POLICIES
-- ============================================

-- Everyone can view active classes
CREATE POLICY "Anyone can view active classes"
  ON public.classes FOR SELECT
  USING (is_active = true);

-- ============================================
-- CLASS SCHEDULES POLICIES
-- ============================================

-- Everyone can view scheduled classes
CREATE POLICY "Anyone can view scheduled classes"
  ON public.class_schedules FOR SELECT
  USING (status IN ('scheduled', 'ongoing'));

-- ============================================
-- BOOKINGS POLICIES
-- ============================================

-- Users can view their own bookings
CREATE POLICY "Users can view own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own bookings
CREATE POLICY "Users can create own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own bookings
CREATE POLICY "Users can update own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- PAYMENTS POLICIES
-- ============================================

-- Users can view their own payments
CREATE POLICY "Users can view own payments"
  ON public.payments FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own payments
CREATE POLICY "Users can create own payments"
  ON public.payments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- ATTENDANCE POLICIES
-- ============================================

-- Users can view their own attendance
CREATE POLICY "Users can view own attendance"
  ON public.attendance FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '🔐 Row Level Security policies applied successfully!';
  RAISE NOTICE '✅ All tables are now secured';
END $$;
```

---

## 🧪 **Testing Your Setup**

### **Step 1: Verify Tables Exist**

Run this query to see all your tables:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see:

- ✅ profiles
- ✅ classes
- ✅ class_schedules
- ✅ bookings
- ✅ payments
- ✅ attendance

### **Step 2: Add Sample Data**

Let's add some test data to see everything working:

```sql
-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- 1. Add some classes
INSERT INTO public.classes (name, name_he, description, description_he, instructor_name, instructor_name_he, duration_minutes, max_capacity, price_ils, class_type, difficulty_level)
VALUES
  ('Morning Yoga', 'יוגה בוקר', 'Gentle yoga to start your day', 'יוגה עדינה להתחלת היום', 'Sarah Cohen', 'שרה כהן', 60, 20, 80.00, 'yoga', 'beginner'),
  ('Power Cardio', 'קרדיו כוח', 'High-intensity cardio workout', 'אימון קרדיו עוצמתי', 'David Levi', 'דוד לוי', 45, 25, 100.00, 'cardio', 'intermediate'),
  ('Pilates Core', 'פילאטיס קור', 'Strengthen your core muscles', 'חיזוק שרירי הליבה', 'Rachel Green', 'רחל גרין', 60, 15, 90.00, 'pilates', 'intermediate'),
  ('Boxing Fundamentals', 'יסודות אגרוף', 'Learn the basics of boxing', 'למד את היסודות של אגרוף', 'Mike Tyson', 'מייק טייסון', 60, 12, 120.00, 'martial_arts', 'beginner');

-- 2. Add class schedules (next 7 days)
INSERT INTO public.class_schedules (class_id, scheduled_date, start_time, end_time, available_spots)
SELECT
  c.id,
  CURRENT_DATE + (d || ' days')::INTERVAL,
  '08:00:00'::TIME,
  '09:00:00'::TIME,
  c.max_capacity
FROM public.classes c, generate_series(0, 6) d
WHERE c.name = 'Morning Yoga';

INSERT INTO public.class_schedules (class_id, scheduled_date, start_time, end_time, available_spots)
SELECT
  c.id,
  CURRENT_DATE + (d || ' days')::INTERVAL,
  '18:00:00'::TIME,
  '18:45:00'::TIME,
  c.max_capacity
FROM public.classes c, generate_series(0, 6) d
WHERE c.name = 'Power Cardio';

-- 3. Verify sample data
SELECT
  c.name,
  c.name_he,
  c.instructor_name,
  c.price_ils,
  COUNT(cs.id) as scheduled_sessions
FROM public.classes c
LEFT JOIN public.class_schedules cs ON c.id = cs.class_id
GROUP BY c.id, c.name, c.name_he, c.instructor_name, c.price_ils;
```

---

## 📐 **Database Relationships Diagram**

```
┌─────────────┐
│ auth.users  │ (Supabase built-in)
└──────┬──────┘
       │
       │ 1:1
       ▼
┌─────────────┐
│  profiles   │ (Extended user info)
└─────────────┘
       │
       │ 1:N
       ▼
┌─────────────┐
│  bookings   │◄────┐
└──────┬──────┘     │
       │            │
       │ 1:1        │ N:1
       ▼            │
┌─────────────┐     │
│ attendance  │     │
└─────────────┘     │
                    │
       ┌────────────┘
       │
       │ N:1
       ▼
┌─────────────────┐
│ class_schedules │
└────────┬────────┘
         │
         │ N:1
         ▼
┌─────────────┐
│   classes   │ (Gym class templates)
└─────────────┘

       ┌─────────────┐
       │  bookings   │
       └──────┬──────┘
              │
              │ 1:1
              ▼
       ┌─────────────┐
       │  payments   │
       └─────────────┘
```

---

## 📝 **Table Descriptions**

### **1. profiles**

- Links to `auth.users` (1:1)
- Stores extended user information
- Auto-created on user signup
- Users can only see/edit their own profile

### **2. classes**

- Template for gym classes
- Contains class info (name, instructor, price)
- Supports Hebrew and English
- Can be active or inactive

### **3. class_schedules**

- Specific instances of classes
- Has date and time
- Tracks available spots
- Status: scheduled → ongoing → completed

### **4. bookings**

- User reservations for scheduled classes
- Tracks payment and booking status
- Can be cancelled with reason
- Prevents duplicate bookings

### **5. payments**

- Records all payment transactions
- Linked to bookings
- Supports multiple payment methods
- Stores payment gateway info

### **6. attendance**

- Tracks who actually attended
- Linked to bookings
- Records check-in/out times
- Used for reporting

---

## 🎯 **Next Steps**

1. ✅ **Run the main setup script** in Supabase SQL Editor
2. ✅ **Run the RLS policies script** to secure your data
3. ✅ **Add sample data** to test
4. 🔄 **Create TypeScript types** for type-safe development
5. 🔄 **Build API functions** to interact with the data
6. 🔄 **Update UI** to display real data

---

## 💡 **Pro Tips**

1. **Always use RLS policies** - Never expose data without proper security
2. **Test with sample data** - Make sure queries work before building UI
3. **Use indexes** - Already added for common queries
4. **Keep Hebrew + English** - All user-facing text has both languages
5. **Timestamps are automatic** - `created_at` and `updated_at` update automatically

---

## 🆘 **Troubleshooting**

### **Error: "relation already exists"**

- The table was already created. You can either:
  - Drop the table: `DROP TABLE table_name CASCADE;`
  - Or skip the creation and move to RLS policies

### **Error: "permission denied"**

- Make sure you're running this as the database owner
- Check that RLS policies allow your operation

### **Error: "foreign key constraint violated"**

- Make sure parent records exist before inserting child records
- Example: Create `classes` before `class_schedules`

---

## ✅ **Checklist**

- [ ] Run main database setup script
- [ ] Run RLS policies script
- [ ] Add sample data
- [ ] Verify tables in Supabase dashboard
- [ ] Test queries work
- [ ] Ready to build the app features!

---

**🎉 Your database is now ready for the Talia Gym App!**
