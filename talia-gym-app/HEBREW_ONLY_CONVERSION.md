# Hebrew-Only Conversion Summary

## ✅ Completed Files

1. **src/app/layout.tsx** - Removed LanguageProvider, hardcoded Hebrew/RTL
2. **src/components/auth/GoogleSignInButton.tsx** - Hebrew button text
3. **src/components/auth/SignOutButton.tsx** - Hebrew button text
4. **src/components/navigation/BottomNav.tsx** - Hebrew navigation labels
5. **src/app/login/page.tsx** - All Hebrew text
6. **src/lib/hebrew.ts** - Created Hebrew constants file for easy import

## 🔄 Files Needing Conversion

### Option 1: Use Hebrew Constants (Recommended)

Replace `const { t } = useLanguage()` with `import { hebrew } from "@/lib/hebrew"` and use `hebrew.` instead of `t.`

### Option 2: Inline Hebrew Text

Replace all `{t.xxx.yyy}` with direct Hebrew strings.

## Files to Update:

### Trainee App Pages:

- ✅ src/app/(app)/dashboard/page.tsx - Replace `useLanguage` import with `import { hebrew }`, change `t.` to `hebrew.`
- ✅ src/app/(app)/bookings/page.tsx - Same as above
- ✅ src/app/(app)/bookings/new/page.tsx - Same as above
- ✅ src/app/(app)/profile/page.tsx - Remove language switcher section entirely, convert rest

### Admin Pages:

- ✅ src/app/admin/layout.tsx - Replace `useLanguage` with `import { hebrew }`
- ✅ src/app/admin/page.tsx - Same as above
- ✅ src/app/admin/trainees/[id]/page.tsx - Remove `language` usage

## Automated Conversion Steps:

For each file listed above:

1. Remove: `import { useLanguage } from "@/contexts/LanguageContext";`
2. Add: `import { hebrew } from "@/lib/hebrew";`
3. Remove: `const { t, language, setLanguage, isRTL } = useLanguage();` (or any variation)
4. Find/Replace: `t\.` → `hebrew.`
5. Remove any `language` variable usage (it was only for getting session names which are now Hebrew-only in DB)

## Files to Delete:

- src/contexts/LanguageContext.tsx
- src/lib/translations.ts

## Final Steps:

1. Test all pages load without errors
2. Verify all text displays in Hebrew
3. Confirm no English text remains
4. Delete the old context and translations files
