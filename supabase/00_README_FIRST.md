# ⚠️ IMPORTANT: Before Running Test Data Scripts

## Step 0: Make Yourself Admin FIRST!

Before you can run the test data scripts, you need at least one admin user in your database.

### Option 1: Make your existing user an admin

1. **Sign up** through your app (if you haven't already)
2. **Go to Supabase SQL Editor**
3. **Run this command** (replace with your email):

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'your@email.com';
```

4. **Verify it worked:**

```sql
SELECT email, role FROM profiles WHERE role = 'admin';
```

You should see your email with role = 'admin'

### Option 2: Create a new admin user

1. **Go to Supabase Dashboard** → Authentication → Add User
2. **Create user:**
   - Email: `admin@yourgym.com`
   - Password: `AdminPass123!`
   - Auto-confirm: **ON**
3. **Make them admin:**

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'admin@yourgym.com';
```

## ✅ Now You're Ready!

Once you have at least one admin user, you can run:

1. `test-data-setup.sql` - Creates all the sessions
2. `quick-test-setup.sql` - Sets up a test trainee with bookings

---

**Why is this needed?**

The `sessions` table requires a `created_by` field that references an admin user. Without an admin user, the scripts will fail with an error: "No admin user found!"
