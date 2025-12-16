# 🇮🇱 המרה לעברית בלבד - מדריך שלבים

## מה עשינו?

המרנו את כל האפליקציה לעברית בלבד:

- ✅ **מסד נתונים** - הסרנו את כל עמודות האנגלית (name, description → name, description בעברית בלבד)
- ✅ **סקריפטי SQL** - כל הסקריפטים כעת בעברית
- ⏳ **קוד TypeScript** - טרם עודכן
- ⏳ **רכיבי React** - טרם עודכן
- ⏳ **הסרת LanguageContext** - טרם בוצעה

---

## 📋 שלבים להשלמת ההמרה

### שלב 1: מחק את כל הטבלאות ב-Supabase ✅ (אתה תעשה)

1. לך ל-Supabase Dashboard
2. Table Editor → מחק כל טבלה ידנית
3. SQL Editor → הפעל:
   ```sql
   DROP SCHEMA public CASCADE;
   CREATE SCHEMA public;
   GRANT ALL ON SCHEMA public TO postgres;
   GRANT ALL ON SCHEMA public TO public;
   ```

### שלב 2: הפעל את ה-Migration החדש (עברית בלבד)

הפעל בסדר:

1. **`002_hebrew_only.sql`** - יוצר את כל הטבלאות בעברית בלבד

   - טבלאות: profiles, user_details, subscription_tiers, session_packages, sessions, bookings, וכו'
   - נתוני בסיס: 3 סוגי אימונים, 3 רמות מנוי, 3 חבילות

2. **הפוך את עצמך למנהל:**

   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
   ```

3. **`hebrew-test-data.sql`** - יוצר אימונים לבדיקה

   - 17+ אימונים לשבוע הקרוב
   - 5 אימונים מהעבר (להיסטוריה)

4. **`hebrew-setup-trainee.sql`** - מגדיר מתאמן לבדיקה
   - עדכן את מזהה המתאמן ב-5 מקומות בסקריפט
   - יוצר פרופיל מלא + הזמנות + קרדיטים

---

## 🗂️ קבצים חדשים שנוצרו

### סקריפטי SQL (בעברית בלבד):

```
supabase/migrations/
  └── 002_hebrew_only.sql          ← Migration חדש (עברית בלבד)

supabase/
  ├── hebrew-test-data.sql          ← יצירת אימונים לבדיקה
  └── hebrew-setup-trainee.sql      ← הגדרת מתאמן עם הזמנות
```

### שינויים במבנה מסד הנתונים:

**לפני (דו-לשוני):**

```sql
CREATE TABLE session_types (
  name text NOT NULL,
  name_he text NOT NULL,
  description text,
  description_he text,
  ...
);
```

**אחרי (עברית בלבד):**

```sql
CREATE TABLE session_types (
  name text NOT NULL,        -- 'אימון קבוצתי' (עברית)
  description text,           -- 'אימון קבוצתי סטנדרטי' (עברית)
  ...
);
```

---

## ⏭️ השלבים הבאים (אני אעשה)

### 1. עדכון TypeScript Types

- `src/types/database.types.ts` - הסרת `name_he`, `description_he`
- עדכון כל הממשקים

### 2. עדכון Query Functions

- `src/lib/queries/admin.ts` - הסרת שדות אנגלית מ-SELECT
- עדכון כל הפונקציות

### 3. עדכון React Hooks

- `src/hooks/useAdminQueries.ts` - הסרת שדות אנגלית
- עדכון ממשק SessionData

### 4. עדכון React Components

- הסרת כל השימושים ב-`LanguageContext`
- החלפת טקסטים אנגליים בעברית
- הסרת מתגי שפה

### 5. מחיקת קבצים מיותרים

- `src/contexts/LanguageContext.tsx` - מחיקה מלאה
- `src/lib/translations.ts` - מחיקה מלאה

---

## 📊 השוואה: לפני ואחרי

### לפני (דו-לשוני):

```typescript
interface SessionType {
  id: string;
  name: string; // "Morning HIIT"
  name_he: string; // "אימון בוקר HIIT"
  description: string; // "High-intensity..."
  description_he: string; // "אימון אינטרוולים..."
}

// In component:
const { language, t } = useLanguage();
<h1>{language === "he" ? session.name_he : session.name}</h1>;
```

### אחרי (עברית בלבד):

```typescript
interface SessionType {
  id: string;
  name: string; // "אימון בוקר HIIT"
  description: string; // "אימון אינטרוולים..."
}

// In component:
<h1>{session.name}</h1>; // תמיד עברית!
```

---

## ✅ מה שכבר מוכן:

1. ✅ Migration חדש (`002_hebrew_only.sql`)
2. ✅ סקריפטי נתוני בדיקה בעברית (`hebrew-test-data.sql`)
3. ✅ סקריפט הגדרת מתאמן בעברית (`hebrew-setup-trainee.sql`)

## ⏳ מה שנותר לעדכן:

1. ⏳ TypeScript types
2. ⏳ Query functions
3. ⏳ React hooks
4. ⏳ React components
5. ⏳ הסרת LanguageContext

---

## 🚀 הוראות המשך

**אתה:**

1. מחק את כל הטבלאות ב-Supabase
2. הפעל `002_hebrew_only.sql`
3. הפוך את עצמך למנהל
4. הפעל `hebrew-test-data.sql`
5. עדכן `hebrew-setup-trainee.sql` עם מזהה המתאמן והפעל

**אני:**

- אעדכן את כל הקוד (TypeScript + React) להיות בעברית בלבד
- אסיר את LanguageContext
- אוודא שהכל עובד

**תגיד "המשך" כשתסיים את השלבים שלך ואני אמשיך! 🎯**
