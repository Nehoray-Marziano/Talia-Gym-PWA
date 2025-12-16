# Internationalization (i18n) Implementation Guide

## Overview

This Talia Gym app now supports full internationalization with **Hebrew as the default language** and English as an option. The system automatically handles RTL (Right-to-Left) layout for Hebrew.

## Features Implemented ✅

### 1. **Translation System** (`src/lib/translations.ts`)

- Comprehensive translation keys for all UI text
- Support for Hebrew (he) and English (en)
- Type-safe translations with TypeScript
- Organized by sections: nav, auth, dashboard, bookings, profile, common, date

### 2. **Language Context Provider** (`src/contexts/LanguageContext.tsx`)

- React Context for global language state
- Default language: **Hebrew (עברית)**
- Automatic persistence to:
  - **localStorage** for quick access
  - **Supabase user metadata** for cross-device sync
- Automatic RTL/LTR switching
- Updates HTML `lang` and `dir` attributes dynamically

### 3. **Language Switcher** (Profile Page)

- Beautiful UI in the profile settings
- Two buttons to switch between Hebrew and English
- Instant language switching without page reload
- Syncs preference to backend

### 4. **RTL Support**

- Automatic RTL layout when Hebrew is selected
- LTR layout when English is selected
- Proper spacing with `gap` instead of `mr/ml` for most cases
- RTL-aware utilities: `ltr:mr-2 rtl:ml-2` where needed

### 5. **Translated Components**

All components now use the translation system:

- ✅ Bottom Navigation Bar
- ✅ Dashboard Page
- ✅ Bookings Page
- ✅ Profile Page
- ✅ Login Page
- ✅ Google Sign In Button
- ✅ Sign Out Button

## Usage

### Using Translations in Components

```tsx
"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function MyComponent() {
  const { t, language, setLanguage, isRTL } = useLanguage();

  return (
    <div>
      <h1>{t.dashboard.title}</h1>
      <p>{t.common.loading}</p>

      {/* Change language */}
      <button onClick={() => setLanguage("he")}>עברית</button>
      <button onClick={() => setLanguage("en")}>English</button>
    </div>
  );
}
```

### Adding New Translations

Edit `src/lib/translations.ts`:

```typescript
export const translations = {
  he: {
    mySection: {
      myKey: "הטקסט שלי בעברית",
    },
  },
  en: {
    mySection: {
      myKey: "My text in English",
    },
  },
} as const;
```

Then use it:

```tsx
{
  t.mySection.myKey;
}
```

## Translation Keys Structure

```typescript
{
  nav: {
    dashboard, bookings, profile
  },
  auth: {
    signIn, signOut, signInWithGoogle, signInTitle, signInSubtitle
  },
  dashboard: {
    title, subtitle,
    stats: { totalBookings, bookingsThisMonth, upcomingSessions, completedSessions },
    upcomingTitle, upcomingEmpty, upcomingEmptyDesc, viewAll
  },
  bookings: {
    title, subtitle, upcomingTitle, upcomingEmpty, upcomingEmptyDesc,
    pastTitle, pastEmpty, pastEmptyDesc, bookNew,
    status: { confirmed, pending, completed, cancelled },
    with
  },
  profile: {
    title, subtitle, accountInfo, email, memberSince,
    settings, language, languageDesc, hebrew, english,
    notifications, notificationsDesc, preferences,
    theme, themeDesc, light, dark, system
  },
  common: {
    loading, error, success, cancel, save, delete, edit,
    close, confirm, back, next, previous, search, filter,
    sort, noResults
  },
  date: {
    today, tomorrow, yesterday, thisWeek, nextWeek,
    thisMonth, nextMonth
  }
}
```

## RTL Best Practices

### ✅ DO:

```tsx
{
  /* Use gap for spacing - works in both RTL and LTR */
}
<div className="flex items-center gap-4">
  <Icon />
  <span>Text</span>
</div>;

{
  /* Use direction-specific utilities when needed */
}
<LogOut className="w-4 h-4 ltr:mr-2 rtl:ml-2" />;

{
  /* Tailwind handles text-align automatically with RTL */
}
<p className="text-left">This text aligns correctly in RTL</p>;
```

### ❌ DON'T:

```tsx
{
  /* Avoid hardcoded margin-left or margin-right */
}
<div className="ml-4">Bad</div>;

{
  /* Use gap or RTL-aware utilities instead */
}
<div className="gap-4">Good</div>;
```

## Data Persistence

### LocalStorage

- Key: `'language'`
- Value: `'he' | 'en'`
- Used for immediate language restoration on page load

### Supabase User Metadata

- Field: `user.user_metadata.language`
- Synced automatically on language change
- Loaded on app initialization
- Enables cross-device language preference sync

## Language Detection Flow

1. **On app load:**
   - Check `localStorage` for saved language
   - If not found, use default (Hebrew)
2. **After authentication:**
   - Check Supabase `user.user_metadata.language`
   - Override localStorage if found
3. **On language change:**
   - Update React state
   - Save to `localStorage`
   - Update HTML attributes (`lang`, `dir`)
   - Sync to Supabase user metadata

## Default Language

**Hebrew (עברית)** is set as the default language:

- Root HTML tag: `<html lang="he" dir="rtl">`
- LanguageContext initial state: `'he'`
- All UI text displays in Hebrew by default
- RTL layout is applied by default

## Date Formatting

The app uses locale-aware date formatting:

```typescript
const joinedDate = new Date(user.created_at).toLocaleDateString(
  language === "he" ? "he-IL" : "en-US",
  {
    year: "numeric",
    month: "long",
    day: "numeric",
  }
);
```

## Testing i18n

1. **Test Language Switching:**

   - Navigate to Profile page
   - Click Hebrew/English buttons
   - Verify all text changes immediately
   - Verify layout switches between RTL/LTR

2. **Test Persistence:**

   - Switch language
   - Refresh page → language should persist
   - Sign out and sign back in → language should persist (from Supabase)

3. **Test RTL Layout:**
   - Switch to Hebrew
   - Check that:
     - Text aligns to the right
     - Icons are on the correct side
     - Navigation flows right-to-left
     - Buttons are properly aligned

## Future Enhancements

- Add more languages (Arabic, French, etc.)
- Implement number formatting per locale
- Add currency formatting for future payment features
- Implement pluralization rules
- Add language auto-detection from browser settings

## Files Modified

### Created:

- `src/lib/translations.ts` - Translation keys
- `src/contexts/LanguageContext.tsx` - Language provider

### Modified:

- `src/app/layout.tsx` - Wrapped with LanguageProvider
- `src/app/(app)/dashboard/page.tsx` - Converted to client component with translations
- `src/app/(app)/bookings/page.tsx` - Converted to client component with translations
- `src/app/(app)/profile/page.tsx` - Converted to client component with language switcher
- `src/app/login/page.tsx` - Converted to client component with translations
- `src/components/navigation/BottomNav.tsx` - Added translations
- `src/components/auth/GoogleSignInButton.tsx` - Added translations
- `src/components/auth/SignOutButton.tsx` - Added translations with RTL support

---

**Default Language:** Hebrew (עברית) 🇮🇱  
**Supported Languages:** Hebrew, English  
**RTL Support:** ✅ Full support  
**Persistence:** ✅ localStorage + Supabase
