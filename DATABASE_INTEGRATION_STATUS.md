# Database Integration - Admin Panel

## ✅ Completed Steps

### 1. Database Schema Created

- All 11 tables created in Supabase
- TypeScript types generated (`src/types/database.types.ts`)
- Server-side queries created (`src/lib/queries/admin.ts`)
- Client-side hooks created (`src/hooks/useAdminQueries.ts`)

### 2. Admin Schedule Page (`src/app/admin/page.tsx`)

**Status: ✅ COMPLETE**

- Replaced dummy data with `useSessionsByDate(selectedDate)` hook
- Added `useSessionDates()` for calendar indicators
- Implemented loading states with spinner
- Handles empty state (no sessions)
- Transforms ISO timestamps to HH:MM format
- Uses language-aware session names (name_he for Hebrew)
- Real-time clock updates for active session highlighting

### 3. Trainees List Page (`src/app/admin/trainees/page.tsx`)

**Status: ✅ COMPLETE**

- Replaced dummy data with `useTrainees(searchQuery)` hook
- Implemented loading state with spinner
- Implemented error state with error message
- Uses `trainee.full_name || trainee.email` for display
- Shows phone number when available
- Real-time search filtering

## ⚠️ Pending Work

### 4. Trainee Detail Page (`src/app/admin/trainees/[id]/page.tsx`)

**Status: 🔄 PARTIALLY COMPLETE**

**What's Done:**

- Added `useTrainee(userId)` hook
- Added loading state (spinner while fetching)
- Added error state (error message display)
- Fixed header to use `trainee.full_name || trainee.email`
- Fixed avatar initials generation

**What Needs Fixing:**
The database structure for bookings is different from dummy data:

**Dummy Data Structure:**

```typescript
{
  id: string;
  name: string; // Session type name
  date: string; // "2025-10-08"
  time: string; // "06:00 - 07:00"
  status: "confirmed" | "pending";
  attended: boolean; // for past sessions
}
```

**Real Database Structure (from bookings joined with sessions and session_types):**

```typescript
{
  id: string; // booking_id
  session_id: string;
  start_time: string; // ISO timestamp
  end_time: string; // ISO timestamp
  name: string; // session type name (English)
  name_he: string; // session type name (Hebrew)
  status: "confirmed" | "cancelled";
  attended: boolean | null;
}
```

**Required Changes:**

1. Update upcoming sessions rendering:

   - Use `session.name` or `session.name_he` based on language
   - Format date from `session.start_time` using `formatDate()`
   - Format time range: `${formatTime(session.start_time)} - ${formatTime(session.end_time)}`
   - Use `session.status` (already compatible)

2. Update past sessions rendering:

   - Use `session.name` or `session.name_he` based on language
   - Format date from `session.start_time`
   - Format time range from `start_time` and `end_time`
   - Use `session.attended` boolean

3. Add language support:
   - Import `useLanguage` hook
   - Use `language === 'he' ? session.name_he : session.name`

## Next Steps

1. **Fix Trainee Detail Page Session Rendering:**

   ```typescript
   // Add at top
   import { useLanguage } from "@/contexts/LanguageContext";

   // In component
   const { language } = useLanguage();

   // In session rendering
   {
     trainee.upcomingSessions.map((session: any) => (
       <Card key={session.id}>
         <h4>{language === "he" ? session.name_he : session.name}</h4>
         <p>{formatDate(session.start_time)}</p>
         <p>
           {formatTime(session.start_time)} - {formatTime(session.end_time)}
         </p>
         <span>
           {session.status === "confirmed" ? "Confirmed" : "Cancelled"}
         </span>
       </Card>
     ));
   }
   ```

2. **Test with Real Data:**

   - Create test user in Supabase
   - Create test sessions
   - Create test bookings
   - Verify all pages display correctly

3. **Add Session Creation UI:**
   - Form to create new sessions
   - Use `createSession()` from `lib/queries/admin.ts`
   - Integrate with weekly template system

## Database Query Reference

### Available Hooks:

- `useSessionsByDate(date: Date)` - Get sessions for a specific date
- `useSessionDates(startDate: Date, endDate: Date)` - Get dates with sessions
- `useTrainees(searchQuery: string)` - Get all trainees with optional search
- `useTrainee(userId: string)` - Get single trainee with bookings

### Return Types:

All hooks return: `{ data, loading, error }`

### Key Data Transformations:

- **Timestamps:** ISO strings → Use `formatTime()` and `formatDate()` helpers
- **Names:** Use language context → `name_he` for Hebrew, `name` for English
- **User Names:** Use `full_name || email` as fallback
- **Sessions:** Join `sessions` with `session_types` for complete info
