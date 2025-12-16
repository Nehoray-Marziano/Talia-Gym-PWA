# 🎓 Manual Database Setup Guide - Step by Step

This guide will walk you through creating each table manually in Supabase, with explanations of why each field exists and what it does.

---

## 🚀 **Getting Started**

1. Open your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project (Talia Gym App)
3. Click **"Table Editor"** in the left sidebar
4. We'll create each table one by one

---

## 📋 **Table Creation Order**

We'll create tables in this specific order (because some tables reference others):

1. ✅ **profiles** (extends user info)
2. ✅ **classes** (gym class templates)
3. ✅ **class_schedules** (specific class sessions)
4. ✅ **bookings** (user reservations)
5. ✅ **payments** (payment records)
6. ✅ **attendance** (who showed up)

---

## 1️⃣ **PROFILES Table**

### **Purpose**

Store additional user information beyond what Supabase auth provides (like phone number, birthday, language preference).

### **How to Create**

1. Click **"Create a new table"**
2. Table name: `profiles`
3. ⚠️ **IMPORTANT**: Uncheck "Enable Row Level Security (RLS)" for now (we'll add it later)
4. Add these columns:

| Column Name          | Type          | Default Value | Primary | Unique | Nullable | Description                   |
| -------------------- | ------------- | ------------- | ------- | ------ | -------- | ----------------------------- |
| `id`                 | `uuid`        | -             | ✅ Yes  | -      | ❌ No    | User ID (links to auth.users) |
| `email`              | `text`        | -             | ❌ No   | ✅ Yes | ❌ No    | User's email                  |
| `full_name`          | `text`        | `NULL`        | ❌ No   | ❌ No  | ✅ Yes   | User's full name              |
| `phone`              | `text`        | `NULL`        | ❌ No   | ❌ No  | ✅ Yes   | Phone number                  |
| `date_of_birth`      | `date`        | `NULL`        | ❌ No   | ❌ No  | ✅ Yes   | Birthday                      |
| `preferred_language` | `text`        | `'he'`        | ❌ No   | ❌ No  | ❌ No    | 'he' or 'en'                  |
| `avatar_url`         | `text`        | `NULL`        | ❌ No   | ❌ No  | ✅ Yes   | Profile picture URL           |
| `created_at`         | `timestamptz` | `now()`       | ❌ No   | ❌ No  | ❌ No    | When created                  |
| `updated_at`         | `timestamptz` | `now()`       | ❌ No   | ❌ No  | ❌ No    | Last updated                  |

### **Step-by-Step Column Creation**

#### **Column 1: id (Primary Key)**

- Click **"Add Column"**
- Name: `id`
- Type: Select `uuid`
- Check: ☑️ **Is Primary Key**
- Check: ☑️ **Is Unique**
- Uncheck: ☐ Is Nullable
- Click **"Save"**

#### **Column 2: email**

- Name: `email`
- Type: `text`
- Check: ☑️ **Is Unique** (no two users can have same email)
- Uncheck: ☐ Is Nullable (required field)
- Click **"Save"**

#### **Column 3: full_name**

- Name: `full_name`
- Type: `text`
- Check: ☑️ **Is Nullable** (optional field)
- Click **"Save"**

#### **Column 4: phone**

- Name: `phone`
- Type: `text`
- Check: ☑️ **Is Nullable**
- Click **"Save"**

#### **Column 5: date_of_birth**

- Name: `date_of_birth`
- Type: `date`
- Check: ☑️ **Is Nullable**
- Click **"Save"**

#### **Column 6: preferred_language**

- Name: `preferred_language`
- Type: `text`
- Default Value: `'he'` (Hebrew by default)
- Uncheck: ☐ Is Nullable
- Click **"Save"**

#### **Column 7: avatar_url**

- Name: `avatar_url`
- Type: `text`
- Check: ☑️ **Is Nullable**
- Click **"Save"**

#### **Column 8: created_at**

- Name: `created_at`
- Type: `timestamptz` (timestamp with timezone)
- Default Value: `now()` (automatically sets to current time)
- Uncheck: ☐ Is Nullable
- Click **"Save"**

#### **Column 9: updated_at**

- Name: `updated_at`
- Type: `timestamptz`
- Default Value: `now()`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

### **✅ Checkpoint**

Your `profiles` table should now have 9 columns. Click on the table in the left sidebar to view it.

---

## 2️⃣ **CLASSES Table**

### **Purpose**

Store information about the types of classes your gym offers (like "Morning Yoga" or "Power Cardio"). Think of this as the "template" for classes.

### **How to Create**

1. Click **"Create a new table"**
2. Table name: `classes`
3. Uncheck RLS for now
4. Add these columns:

| Column Name          | Type          | Default Value        | Primary | Unique | Nullable | Description                    |
| -------------------- | ------------- | -------------------- | ------- | ------ | -------- | ------------------------------ |
| `id`                 | `uuid`        | `uuid_generate_v4()` | ✅ Yes  | -      | ❌ No    | Unique class ID                |
| `name`               | `text`        | -                    | ❌ No   | ❌ No  | ❌ No    | Class name (English)           |
| `name_he`            | `text`        | -                    | ❌ No   | ❌ No  | ❌ No    | Class name (Hebrew)            |
| `description`        | `text`        | `NULL`               | ❌ No   | ❌ No  | ✅ Yes   | Description (English)          |
| `description_he`     | `text`        | `NULL`               | ❌ No   | ❌ No  | ✅ Yes   | Description (Hebrew)           |
| `instructor_name`    | `text`        | -                    | ❌ No   | ❌ No  | ❌ No    | Instructor name                |
| `instructor_name_he` | `text`        | `NULL`               | ❌ No   | ❌ No  | ✅ Yes   | Instructor (Hebrew)            |
| `duration_minutes`   | `int4`        | `60`                 | ❌ No   | ❌ No  | ❌ No    | How long (minutes)             |
| `max_capacity`       | `int4`        | `20`                 | ❌ No   | ❌ No  | ❌ No    | Max people allowed             |
| `price_ils`          | `numeric`     | -                    | ❌ No   | ❌ No  | ❌ No    | Price in ₪                     |
| `class_type`         | `text`        | -                    | ❌ No   | ❌ No  | ❌ No    | yoga, cardio, etc.             |
| `difficulty_level`   | `text`        | -                    | ❌ No   | ❌ No  | ❌ No    | beginner/intermediate/advanced |
| `image_url`          | `text`        | `NULL`               | ❌ No   | ❌ No  | ✅ Yes   | Class image                    |
| `is_active`          | `bool`        | `true`               | ❌ No   | ❌ No  | ❌ No    | Show this class?               |
| `created_at`         | `timestamptz` | `now()`              | ❌ No   | ❌ No  | ❌ No    | When created                   |
| `updated_at`         | `timestamptz` | `now()`              | ❌ No   | ❌ No  | ❌ No    | Last updated                   |

### **Step-by-Step Column Creation**

#### **Column 1: id (Primary Key)**

- Name: `id`
- Type: `uuid`
- Default Value: `uuid_generate_v4()` (auto-generates a unique ID)
- Check: ☑️ **Is Primary Key**
- Uncheck: ☐ Is Nullable
- Click **"Save"**

#### **Column 2: name**

- Name: `name`
- Type: `text`
- Uncheck: ☐ Is Nullable (required)
- Click **"Save"**

💡 **Why?** Every class needs a name in English (like "Morning Yoga")

#### **Column 3: name_he**

- Name: `name_he`
- Type: `text`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Hebrew name for the class (like "יוגה בוקר")

#### **Column 4: description**

- Name: `description`
- Type: `text`
- Check: ☑️ **Is Nullable** (optional longer description)
- Click **"Save"**

#### **Column 5: description_he**

- Name: `description_he`
- Type: `text`
- Check: ☑️ **Is Nullable**
- Click **"Save"**

#### **Column 6: instructor_name**

- Name: `instructor_name`
- Type: `text`
- Uncheck: ☐ Is Nullable (every class has an instructor)
- Click **"Save"**

#### **Column 7: instructor_name_he**

- Name: `instructor_name_he`
- Type: `text`
- Check: ☑️ **Is Nullable**
- Click **"Save"**

#### **Column 8: duration_minutes**

- Name: `duration_minutes`
- Type: `int4` (integer)
- Default Value: `60` (most classes are 1 hour)
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Stores how many minutes the class lasts (45, 60, 90, etc.)

#### **Column 9: max_capacity**

- Name: `max_capacity`
- Type: `int4`
- Default Value: `20` (default max people)
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** How many people can book this class (fire code, mat space, etc.)

#### **Column 10: price_ils**

- Name: `price_ils`
- Type: `numeric` (for decimal numbers like 99.90)
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Price in Israeli Shekels (₪). Use `numeric` for money to avoid rounding errors!

#### **Column 11: class_type**

- Name: `class_type`
- Type: `text`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Category like "yoga", "cardio", "pilates", "strength", "dance", etc.

#### **Column 12: difficulty_level**

- Name: `difficulty_level`
- Type: `text`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** "beginner", "intermediate", or "advanced" so users know what to expect

#### **Column 13: image_url**

- Name: `image_url`
- Type: `text`
- Check: ☑️ **Is Nullable** (optional image)
- Click **"Save"**

#### **Column 14: is_active**

- Name: `is_active`
- Type: `bool` (boolean - true/false)
- Default Value: `true`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Set to `false` to hide a class without deleting it

#### **Columns 15-16: created_at & updated_at**

Same as profiles table (timestamptz with `now()` default)

### **✅ Checkpoint**

Your `classes` table should have 16 columns.

---

## 3️⃣ **CLASS_SCHEDULES Table**

### **Purpose**

Represents specific instances of classes on specific dates/times. For example: "Morning Yoga on Monday Oct 7 at 8:00 AM".

### **How to Create**

1. Click **"Create a new table"**
2. Table name: `class_schedules`
3. Uncheck RLS for now
4. Add these columns:

| Column Name       | Type          | Default Value        | Primary | Foreign Key    | Nullable | Description                           |
| ----------------- | ------------- | -------------------- | ------- | -------------- | -------- | ------------------------------------- |
| `id`              | `uuid`        | `uuid_generate_v4()` | ✅ Yes  | -              | ❌ No    | Unique schedule ID                    |
| `class_id`        | `uuid`        | -                    | ❌ No   | → `classes.id` | ❌ No    | Which class template                  |
| `scheduled_date`  | `date`        | -                    | ❌ No   | -              | ❌ No    | Which day                             |
| `start_time`      | `time`        | -                    | ❌ No   | -              | ❌ No    | Start time                            |
| `end_time`        | `time`        | -                    | ❌ No   | -              | ❌ No    | End time                              |
| `available_spots` | `int4`        | -                    | ❌ No   | -              | ❌ No    | Spots left                            |
| `status`          | `text`        | `'scheduled'`        | ❌ No   | -              | ❌ No    | scheduled/ongoing/completed/cancelled |
| `notes`           | `text`        | `NULL`               | ❌ No   | -              | ✅ Yes   | Optional notes                        |
| `created_at`      | `timestamptz` | `now()`              | ❌ No   | -              | ❌ No    | When created                          |
| `updated_at`      | `timestamptz` | `now()`              | ❌ No   | -              | ❌ No    | Last updated                          |

### **Step-by-Step Column Creation**

#### **Column 1: id**

Same as before (uuid, primary key, `uuid_generate_v4()`)

#### **Column 2: class_id (Foreign Key)**

- Name: `class_id`
- Type: `uuid`
- Uncheck: ☐ Is Nullable
- **After saving**, click on the column name
- Look for **"Foreign Key Relation"** section
- Related table: `classes`
- Related column: `id`
- On delete: `CASCADE` (if class is deleted, delete its schedules too)
- Click **"Save"**

💡 **Why?** Links this schedule to a class template. If you delete the class, all its scheduled sessions are also deleted.

#### **Column 3: scheduled_date**

- Name: `scheduled_date`
- Type: `date`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Which day is this class happening (e.g., 2025-10-07)

#### **Column 4: start_time**

- Name: `start_time`
- Type: `time`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** What time does it start (e.g., 08:00:00)

#### **Column 5: end_time**

- Name: `end_time`
- Type: `time`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** What time does it end (e.g., 09:00:00)

#### **Column 6: available_spots**

- Name: `available_spots`
- Type: `int4`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** How many spots are left? When someone books, you decrease this number.

#### **Column 7: status**

- Name: `status`
- Type: `text`
- Default Value: `'scheduled'`
- Uncheck: ☐ Is Nullable
- Click **"Save"**

💡 **Why?** Track if it's:

- `scheduled` - hasn't happened yet
- `ongoing` - happening right now
- `completed` - finished
- `cancelled` - was cancelled

#### **Column 8: notes**

- Name: `notes`
- Type: `text`
- Check: ☑️ **Is Nullable**
- Click **"Save"**

💡 **Why?** Optional notes like "Bring your own mat" or "Room changed to Studio B"

#### **Columns 9-10: timestamps**

Same as before

### **✅ Checkpoint**

Your `class_schedules` table should have 10 columns with a foreign key to `classes`.

---

## 4️⃣ **BOOKINGS Table**

### **Purpose**

When a user reserves a spot in a scheduled class, we create a booking.

### **How to Create**

Table name: `bookings`

| Column Name           | Type          | Default Value        | Primary | Foreign Key            | Nullable | Description                 |
| --------------------- | ------------- | -------------------- | ------- | ---------------------- | -------- | --------------------------- |
| `id`                  | `uuid`        | `uuid_generate_v4()` | ✅ Yes  | -                      | ❌ No    | Booking ID                  |
| `user_id`             | `uuid`        | -                    | ❌ No   | → `auth.users`         | ❌ No    | Who booked                  |
| `schedule_id`         | `uuid`        | -                    | ❌ No   | → `class_schedules.id` | ❌ No    | Which session               |
| `booking_status`      | `text`        | `'pending'`          | ❌ No   | -                      | ❌ No    | pending/confirmed/cancelled |
| `payment_status`      | `text`        | `'unpaid'`           | ❌ No   | -                      | ❌ No    | unpaid/paid/refunded        |
| `total_price_ils`     | `numeric`     | -                    | ❌ No   | -                      | ❌ No    | How much they pay           |
| `booking_notes`       | `text`        | `NULL`               | ❌ No   | -                      | ✅ Yes   | Special requests            |
| `cancelled_at`        | `timestamptz` | `NULL`               | ❌ No   | -                      | ✅ Yes   | When cancelled              |
| `cancellation_reason` | `text`        | `NULL`               | ❌ No   | -                      | ✅ Yes   | Why cancelled               |
| `created_at`          | `timestamptz` | `now()`              | ❌ No   | -                      | ❌ No    | When booked                 |
| `updated_at`          | `timestamptz` | `now()`              | ❌ No   | -                      | ❌ No    | Last updated                |

### **Important Columns Explained**

#### **user_id (Foreign Key)**

- Type: `uuid`
- Foreign Key to: `auth.users(id)`
- On delete: `CASCADE`

💡 **Why?** Links to the user who made the booking. If the user account is deleted, delete their bookings.

#### **schedule_id (Foreign Key)**

- Type: `uuid`
- Foreign Key to: `class_schedules(id)`
- On delete: `CASCADE`

💡 **Why?** Which specific class session they booked

#### **booking_status**

- Default: `'pending'`
- Values: pending, confirmed, cancelled, completed, no_show

💡 **Why?** Track the booking lifecycle:

1. User books → `pending`
2. Gym confirms → `confirmed`
3. User cancels → `cancelled`
4. Class happens → `completed` or `no_show`

#### **payment_status**

- Default: `'unpaid'`
- Values: unpaid, paid, refunded

💡 **Why?** Separate from booking status because payment can happen later

#### **total_price_ils**

- Type: `numeric`
- Required field

💡 **Why?** Store the price at the time of booking (in case you change prices later)

#### **cancelled_at & cancellation_reason**

- Both nullable
- Only fill if booking is cancelled

💡 **Why?** Track when and why users cancel for analytics

### **✅ Checkpoint**

Your `bookings` table should have 11 columns with 2 foreign keys.

---

## 5️⃣ **PAYMENTS Table**

### **Purpose**

Record actual payment transactions when users pay for bookings.

### **How to Create**

Table name: `payments`

| Column Name        | Type          | Default Value        | Foreign Key     | Nullable | Description              |
| ------------------ | ------------- | -------------------- | --------------- | -------- | ------------------------ |
| `id`               | `uuid`        | `uuid_generate_v4()` | -               | ❌ No    | Payment ID               |
| `booking_id`       | `uuid`        | -                    | → `bookings.id` | ❌ No    | Which booking            |
| `user_id`          | `uuid`        | -                    | → `auth.users`  | ❌ No    | Who paid                 |
| `amount_ils`       | `numeric`     | -                    | -               | ❌ No    | Amount paid              |
| `payment_method`   | `text`        | -                    | -               | ❌ No    | credit_card/cash/etc     |
| `payment_status`   | `text`        | `'pending'`          | -               | ❌ No    | pending/completed/failed |
| `transaction_id`   | `text`        | `NULL`               | -               | ✅ Yes   | Payment gateway ID       |
| `payment_gateway`  | `text`        | `NULL`               | -               | ✅ Yes   | stripe/paypal/etc        |
| `payment_metadata` | `jsonb`       | `NULL`               | -               | ✅ Yes   | Extra payment data       |
| `paid_at`          | `timestamptz` | `NULL`               | -               | ✅ Yes   | When paid                |
| `refunded_at`      | `timestamptz` | `NULL`               | -               | ✅ Yes   | When refunded            |
| `created_at`       | `timestamptz` | `now()`              | -               | ❌ No    | When created             |
| `updated_at`       | `timestamptz` | `now()`              | -               | ❌ No    | Last updated             |

### **Important Columns Explained**

#### **payment_method**

- Values: credit_card, debit_card, cash, bank_transfer, other

💡 **Why?** Track how people pay for analytics

#### **transaction_id**

- Nullable text field

💡 **Why?** Store the ID from your payment provider (Stripe, PayPal, etc.) for reconciliation

#### **payment_metadata**

- Type: `jsonb` (JSON data)
- Nullable

💡 **Why?** Store extra data from payment gateway (last 4 digits of card, etc.)

#### **paid_at & refunded_at**

- Both nullable timestamps

💡 **Why?** Know exactly when money changed hands

### **✅ Checkpoint**

Your `payments` table should have 13 columns.

---

## 6️⃣ **ATTENDANCE Table**

### **Purpose**

Track who actually showed up to classes (vs who just booked).

### **How to Create**

Table name: `attendance`

| Column Name      | Type          | Default Value        | Foreign Key            | Nullable | Description       |
| ---------------- | ------------- | -------------------- | ---------------------- | -------- | ----------------- |
| `id`             | `uuid`        | `uuid_generate_v4()` | -                      | ❌ No    | Attendance ID     |
| `booking_id`     | `uuid`        | -                    | → `bookings.id`        | ❌ No    | Which booking     |
| `schedule_id`    | `uuid`        | -                    | → `class_schedules.id` | ❌ No    | Which class       |
| `user_id`        | `uuid`        | -                    | → `auth.users`         | ❌ No    | Who attended      |
| `attended`       | `bool`        | `false`              | -                      | ❌ No    | Did they show up? |
| `check_in_time`  | `timestamptz` | `NULL`               | -                      | ✅ Yes   | When checked in   |
| `check_out_time` | `timestamptz` | `NULL`               | -                      | ✅ Yes   | When left         |
| `notes`          | `text`        | `NULL`               | -                      | ✅ Yes   | Optional notes    |
| `created_at`     | `timestamptz` | `now()`              | -                      | ❌ No    | When created      |
| `updated_at`     | `timestamptz` | `now()`              | -                      | ❌ No    | Last updated      |

### **Important Columns Explained**

#### **attended**

- Type: `bool` (true/false)
- Default: `false`

💡 **Why?** Simple flag: did they show up or not?

#### **check_in_time & check_out_time**

- Both nullable timestamps

💡 **Why?** Track exactly when they arrived and left (useful for membership validation)

### **✅ Checkpoint**

All 6 tables are now created!

---

## 🔐 **Next Step: Add Security Policies**

Now that your tables exist, we need to secure them. I'll create a separate guide for manually adding Row Level Security (RLS) policies.

Would you like me to:

1. ✅ Guide you through adding RLS policies manually
2. ✅ Show you how to add sample data
3. ✅ Create TypeScript types for these tables
4. ✅ Build API functions to query the data

Let me know what you'd like to tackle next!

---

## 🎓 **What You've Learned**

- ✅ How to create tables in Supabase
- ✅ Different column types (uuid, text, int4, numeric, bool, date, time, timestamptz, jsonb)
- ✅ Primary keys (unique identifier for each row)
- ✅ Foreign keys (links between tables)
- ✅ Default values (automatic values when inserting)
- ✅ Nullable vs required fields
- ✅ CASCADE deletion (when parent is deleted, children are too)
- ✅ Database relationships (one-to-many, one-to-one)

---

## 📊 **Visual Summary**

```
👤 auth.users (Supabase built-in)
       ↓
   profiles (your custom user data)
       ↓
   bookings ← links to both user and schedule
       ↓
   payments (tracks the money)
       ↓
   attendance (tracks who showed up)

🏋️ classes (template: "Yoga")
       ↓
   class_schedules (specific: "Monday 8am")
       ↓
   bookings (who reserved)
```

Great work! 🎉
