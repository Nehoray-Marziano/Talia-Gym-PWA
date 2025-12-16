/**
 * Admin Database Queries
 *
 * Server-side database queries for the admin panel.
 * All queries use Supabase RLS policies for security.
 */

import { createClient } from "@/lib/supabase/server";
import { Database } from "@/types/database.types";

type Session = Database["public"]["Tables"]["sessions"]["Row"];
type SessionWithType = Session & {
  session_types: Database["public"]["Tables"]["session_types"]["Row"];
};

type UserWithDetails = {
  id: string;
  email: string;
  role: string;
  full_name: string | null;
  phone: string | null;
  health_status: string | null;
  health_notes: string | null;
};

type BookingWithSession = Database["public"]["Tables"]["bookings"]["Row"] & {
  sessions: SessionWithType;
};

/**
 * Get all sessions for a specific date
 */
export async function getSessionsByDate(date: string) {
  const supabase = await createClient();

  // Calculate start and end of day in UTC
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from("sessions")
    .select(
      `
      *,
      session_types (*)
    `
    )
    .gte("start_time", startOfDay.toISOString())
    .lte("start_time", endOfDay.toISOString())
    .eq("status", "scheduled")
    .order("start_time", { ascending: true });

  if (error) {
    console.error("Error fetching sessions:", error);
    return [];
  }

  return data as SessionWithType[];
}

/**
 * Get dates that have sessions (for calendar indicators)
 */
export async function getSessionDates(startDate: string, endDate: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sessions")
    .select("start_time")
    .gte("start_time", startDate)
    .lte("start_time", endDate)
    .eq("status", "scheduled");

  if (error) {
    console.error("Error fetching session dates:", error);
    return [];
  }

  // Extract unique dates
  const dates = data.map((session) => {
    const date = new Date(session.start_time);
    return date.toISOString().split("T")[0];
  });

  return [...new Set(dates)];
}

/**
 * Get all trainees with their details
 */
export async function getTrainees() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      email,
      role,
      user_details (
        full_name,
        phone,
        health_status,
        health_notes
      )
    `
    )
    .eq("role", "trainee")
    .order("email", { ascending: true });

  if (error) {
    console.error("Error fetching trainees:", error);
    return [];
  }

  // Flatten the structure
  return data.map((profile) => ({
    id: profile.id,
    email: profile.email,
    role: profile.role,
    full_name: profile.user_details?.[0]?.full_name || null,
    phone: profile.user_details?.[0]?.phone || null,
    health_status: profile.user_details?.[0]?.health_status || null,
    health_notes: profile.user_details?.[0]?.health_notes || null,
  })) as UserWithDetails[];
}

/**
 * Get a specific trainee with full details including bookings
 */
export async function getTraineeById(userId: string) {
  const supabase = await createClient();

  // Get user profile and details
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      `
      id,
      email,
      role,
      user_details (
        full_name,
        age,
        phone,
        health_status,
        health_notes,
        profile_completed,
        onboarded_at
      )
    `
    )
    .eq("id", userId)
    .single();

  if (profileError || !profile) {
    console.error("Error fetching trainee profile:", profileError);
    return null;
  }

  // Get upcoming sessions (confirmed bookings with future dates)
  const { data: upcomingBookings, error: upcomingError } = await supabase
    .from("bookings")
    .select(
      `
      id,
      status,
      booked_at,
      sessions (
        id,
        name,
        name_he,
        start_time,
        end_time,
        capacity,
        enrolled_count,
        session_types (
          name,
          name_he,
          color
        )
      )
    `
    )
    .eq("user_id", userId)
    .eq("status", "confirmed")
    .gte("sessions.start_time", new Date().toISOString())
    .order("sessions(start_time)", { ascending: true });

  // Get past sessions
  const { data: pastBookings, error: pastError } = await supabase
    .from("bookings")
    .select(
      `
      id,
      status,
      booked_at,
      attended_at,
      sessions (
        id,
        name,
        name_he,
        start_time,
        end_time,
        session_types (
          name,
          name_he,
          color
        )
      )
    `
    )
    .eq("user_id", userId)
    .in("status", ["attended", "no_show", "cancelled"])
    .lt("sessions.start_time", new Date().toISOString())
    .order("sessions(start_time)", { ascending: false })
    .limit(20);

  if (upcomingError) {
    console.error("Error fetching upcoming bookings:", upcomingError);
  }

  if (pastError) {
    console.error("Error fetching past bookings:", pastError);
  }

  return {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    full_name: profile.user_details?.[0]?.full_name || null,
    age: profile.user_details?.[0]?.age || null,
    phone: profile.user_details?.[0]?.phone || null,
    health_status: profile.user_details?.[0]?.health_status || null,
    health_notes: profile.user_details?.[0]?.health_notes || null,
    profile_completed: profile.user_details?.[0]?.profile_completed || false,
    onboarded_at: profile.user_details?.[0]?.onboarded_at || null,
    upcomingBookings: (upcomingBookings || []) as BookingWithSession[],
    pastBookings: (pastBookings || []) as BookingWithSession[],
  };
}

/**
 * Get user's available credits
 */
export async function getUserCredits(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_user_credits", {
    p_user_id: userId,
  });

  if (error) {
    console.error("Error fetching user credits:", error);
    return {
      subscription_credits: 0,
      package_credits: 0,
      total_credits: 0,
    };
  }

  return (
    data[0] || {
      subscription_credits: 0,
      package_credits: 0,
      total_credits: 0,
    }
  );
}

/**
 * Create a new session
 */
export async function createSession(
  session: Database["public"]["Tables"]["sessions"]["Insert"]
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sessions")
    .insert(session)
    .select()
    .single();

  if (error) {
    console.error("Error creating session:", error);
    throw error;
  }

  return data;
}

/**
 * Update a session
 */
export async function updateSession(
  sessionId: string,
  updates: Database["public"]["Tables"]["sessions"]["Update"]
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sessions")
    .update(updates)
    .eq("id", sessionId)
    .select()
    .single();

  if (error) {
    console.error("Error updating session:", error);
    throw error;
  }

  return data;
}

/**
 * Delete a session
 */
export async function deleteSession(sessionId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("sessions")
    .delete()
    .eq("id", sessionId);

  if (error) {
    console.error("Error deleting session:", error);
    throw error;
  }
}

/**
 * Get all session types
 */
export async function getSessionTypes() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("session_types")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching session types:", error);
    return [];
  }

  return data;
}
