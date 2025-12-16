# Admin Panel Documentation

## Overview

The Talia Gym Admin Panel is a secure, dedicated section of the application for internal administrative use. It provides comprehensive tools for managing gym schedules, viewing trainees, and monitoring session attendance.

## Access

- **URL**: `/admin`
- **Temporary Access**: A purple "Admin Panel" button has been added to the main dashboard for easy development access
- **Authentication**: Currently no authentication required (will be added in future)

## Architecture

### Route Structure

```
/admin
├── layout.tsx              # Admin layout with header and tab navigation
├── page.tsx                # Today's Schedule (default view)
├── calendar/
│   └── page.tsx            # Calendar View
└── trainees/
    ├── page.tsx            # Trainees Master List
    └── [id]/
        └── page.tsx        # Trainee Detail Page
```

### Layout Features

- **Header**: Displays "Talia Admin Panel" branding
- **Tab Navigation**: Three main tabs with icons
  - Today's Schedule (Clock icon) - `/admin`
  - Calendar View (Calendar icon) - `/admin/calendar`
  - Trainees (Users icon) - `/admin/trainees`
- **Active Tab Indicator**: Green underline and color for the current tab
- **Responsive Design**: Mobile-friendly layout with proper spacing

## Pages

### 1. Today's Schedule (`/admin`)

**Purpose**: Default admin view showing all gym sessions scheduled for today

**Features**:

- Real-time date display
- Session count summary
- Live session indicator (shows which session is currently in progress with animated pulse)
- Color-coded capacity indicators:
  - Green: < 70% full
  - Orange: 70-89% full
  - Red: ≥ 90% full

**Data Displayed**:

- Session start/end times
- Session name
- Current enrollment vs capacity (e.g., "12 / 15")
- Live status indicator

**Current Implementation**:

- Uses dummy data (6 hardcoded sessions)
- Auto-updates current time every minute
- Highlights active sessions with green border

**Future Enhancements**:

- Fetch real data from Supabase `class_schedules` and `bookings` tables
- Add ability to cancel/modify sessions
- Click session to see enrolled trainees

---

### 2. Calendar View (`/admin/calendar`)

**Purpose**: Interactive calendar for viewing sessions on any date

**Features**:

- Full month calendar grid
- Month/year navigation (previous/next buttons)
- Date selection
- Visual indicators:
  - Green dot on dates with sessions
  - Green background for selected date
  - Light green for today's date
- Selected date info card showing session count

**Data Displayed**:

- Interactive calendar grid
- Sessions list for selected date (same format as Today's Schedule)
- Session time, name, and capacity

**Current Implementation**:

- Uses dummy data for October 2025
- Can navigate between months
- Shows sessions for Oct 6, 7, and 10

**Future Enhancements**:

- Fetch real data from Supabase
- Add ability to create new sessions
- Show instructor information
- Filter by session type

---

### 3. Trainees Master List (`/admin/trainees`)

**Purpose**: Searchable directory of all registered gym members

**Features**:

- Real-time search functionality
- Filters by name or email
- Shows result count
- Click any trainee to view details

**Data Displayed**:

- Trainee avatar (initials in colored circle)
- Full name
- Email address
- Visual hover effects with right arrow

**Current Implementation**:

- 15 dummy trainees
- Instant search with no delay
- Clean card-based layout

**Future Enhancements**:

- Fetch from Supabase `profiles` table
- Add pagination for large lists
- Sort options (name, join date, activity)
- Filter by membership status
- Bulk actions (send message, export)

---

### 4. Trainee Detail Page (`/admin/trainees/[id]`)

**Purpose**: Comprehensive view of individual trainee information and session history

**Features**:

- Back to list navigation
- Profile header with avatar and contact info
- Statistics cards:
  - Upcoming sessions count
  - Attendance rate percentage
- Two-column layout for upcoming and past sessions

**Data Displayed**:
**Profile Section**:

- Name and avatar
- Email (clickable mailto link)
- Phone number (clickable tel link)

**Upcoming Sessions**:

- Session name, date, time
- Status badge (Confirmed/Pending)
- Clock icon with green accent

**Past Sessions**:

- Session name, date, time
- Attendance status (Attended/Missed)
- Check/X icon with color coding
- Used to calculate attendance rate

**Current Implementation**:

- Detailed data for trainees ID 1 (Sarah Cohen) and 2 (David Levi)
- Fallback data for unknown IDs
- Master-detail navigation pattern

**Future Enhancements**:

- Fetch from Supabase `bookings` and `attendance` tables
- Add ability to manually mark attendance
- Send reminder emails
- View payment history
- Add notes about trainee
- Show membership details

---

## Design System

### Colors

- **Primary**: Emerald (Green) - `emerald-500/600`
- **Success**: Green - Session confirmed, attended
- **Warning**: Orange - High capacity
- **Error**: Red - Missed sessions, full capacity
- **Info**: Blue - Statistics
- **Neutral**: Gray scale for text and backgrounds

### Components Used

- `Card` - Container for content sections
- `Button` - Actions and navigation
- Standard icons from `lucide-react`

### Typography

- Headers: Bold, large (2xl-3xl)
- Body: Regular weight
- Labels: Small, medium weight
- Stats: Large, bold

### Spacing

- Consistent 6-unit spacing between sections
- 4-unit spacing within cards
- Responsive padding (4-8 units)

---

## Data Model (Future Supabase Integration)

### Today's Schedule & Calendar View

**Tables Needed**:

```sql
-- class_schedules: Scheduled sessions
SELECT
  cs.id,
  c.name as session_name,
  cs.start_time,
  cs.end_time,
  cs.max_capacity,
  COUNT(b.id) as enrolled_count
FROM class_schedules cs
JOIN classes c ON cs.class_id = c.id
LEFT JOIN bookings b ON b.schedule_id = cs.id
WHERE cs.date = CURRENT_DATE
GROUP BY cs.id, c.name, cs.start_time, cs.end_time, cs.max_capacity
ORDER BY cs.start_time;
```

### Trainees List

**Tables Needed**:

```sql
-- profiles: User information
SELECT
  id,
  full_name,
  email
FROM profiles
WHERE role = 'user'
ORDER BY full_name;
```

### Trainee Detail

**Tables Needed**:

```sql
-- Upcoming sessions
SELECT
  b.id,
  c.name,
  cs.date,
  cs.start_time,
  cs.end_time,
  b.status
FROM bookings b
JOIN class_schedules cs ON b.schedule_id = cs.id
JOIN classes c ON cs.class_id = c.id
WHERE b.user_id = :userId
  AND cs.date >= CURRENT_DATE
ORDER BY cs.date, cs.start_time;

-- Past sessions with attendance
SELECT
  b.id,
  c.name,
  cs.date,
  cs.start_time,
  cs.end_time,
  a.attended
FROM bookings b
JOIN class_schedules cs ON b.schedule_id = cs.id
JOIN classes c ON cs.class_id = c.id
LEFT JOIN attendance a ON a.booking_id = b.id
WHERE b.user_id = :userId
  AND cs.date < CURRENT_DATE
ORDER BY cs.date DESC, cs.start_time DESC;
```

---

## Security Considerations

### Current State (Development)

- No authentication or authorization
- All routes publicly accessible
- Dummy data only

### Production Requirements

1. **Authentication**:
   - Add middleware to check if user is admin
   - Redirect non-admins to dashboard
2. **Authorization**:
   - Create `role` column in profiles table
   - Check for `admin` or `staff` role
3. **Audit Logging**:
   - Log all admin actions
   - Track who viewed/modified what
4. **Rate Limiting**:
   - Prevent abuse of search and list endpoints

---

## Testing Checklist

### Navigation

- [ ] Dashboard admin button links to `/admin`
- [ ] Tab navigation works between all three sections
- [ ] Active tab indicator shows correctly
- [ ] Back button on trainee detail page works

### Today's Schedule

- [ ] Sessions display in chronological order
- [ ] Current time updates every minute
- [ ] Active session highlights with green border
- [ ] Capacity colors change based on percentage

### Calendar View

- [ ] Can navigate between months
- [ ] Today's date shows highlighted
- [ ] Can select any date
- [ ] Dates with sessions show green dot
- [ ] Sessions list updates when date changes

### Trainees List

- [ ] Search filters by name
- [ ] Search filters by email
- [ ] Result count updates
- [ ] Can click trainee to view details

### Trainee Detail

- [ ] Shows correct trainee information
- [ ] Upcoming sessions display
- [ ] Past sessions display
- [ ] Attendance rate calculates correctly
- [ ] Contact links work (mailto, tel)

---

## Next Steps

1. **Database Integration**:

   - Replace dummy data with Supabase queries
   - Implement proper data fetching with loading states
   - Add error handling

2. **Authentication**:

   - Add admin role checking
   - Protect admin routes
   - Add logout functionality in admin header

3. **Enhanced Features**:

   - Add ability to create/edit sessions
   - Manual attendance marking
   - Export reports (CSV, PDF)
   - Email notifications to trainees
   - Session capacity warnings

4. **Performance**:

   - Implement pagination for large lists
   - Add caching for calendar data
   - Optimize search with debouncing

5. **Mobile Optimization**:

   - Test on various screen sizes
   - Improve touch targets
   - Optimize calendar for mobile

6. **Analytics Dashboard**:
   - Add overview page with key metrics
   - Revenue tracking
   - Popular session times
   - Member growth charts
