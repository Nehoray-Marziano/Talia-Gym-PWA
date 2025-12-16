/**
 * Admin Query Hooks
 *
 * Client-side hooks for fetching admin data from Supabase.
 * Uses the client-side Supabase client.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Database } from "@/types/database.types";

type Session = Database["public"]["Tables"]["sessions"]["Row"];
type SessionType = Database["public"]["Tables"]["session_types"]["Row"];

export interface SessionWithType extends Session {
  session_types: SessionType | null;
}

export interface Trainee {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
}

/**
 * Hook to fetch sessions for a specific date
 */
export function useSessionsByDate(date: Date) {
  const [sessions, setSessions] = useState<SessionWithType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchSessions() {
      try {
        setLoading(true);
        const supabase = createClient();

        // Calculate start and end of day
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
          .in("status", ["scheduled", "in_progress"])
          .order("start_time", { ascending: true });

        if (error) throw error;

        setSessions((data as SessionWithType[]) || []);
      } catch (err) {
        setError(err as Error);
        console.error("Error fetching sessions:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, [date]);

  return { sessions, loading, error };
}

/**
 * Hook to fetch dates that have sessions (for calendar indicators)
 */
export function useSessionDates(startDate: Date, endDate: Date) {
  const [dates, setDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDates() {
      try {
        setLoading(true);
        const supabase = createClient();

        const { data, error } = await supabase
          .from("sessions")
          .select("start_time")
          .gte("start_time", startDate.toISOString())
          .lte("start_time", endDate.toISOString())
          .in("status", ["scheduled", "in_progress"]);

        if (error) throw error;

        // Extract unique dates
        const uniqueDates = data
          .map((session) => {
            const date = new Date(session.start_time);
            return date.toISOString().split("T")[0];
          })
          .filter((date, index, self) => self.indexOf(date) === index);

        setDates(uniqueDates);
      } catch (err) {
        console.error("Error fetching session dates:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDates();
  }, [startDate, endDate]);

  return { dates, loading };
}

/**
 * Hook to fetch all trainees
 */
export function useTrainees(searchQuery: string = "") {
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchTrainees() {
      try {
        setLoading(true);
        const supabase = createClient();

        const { data, error } = await supabase
          .from("profiles")
          .select(
            `
            id,
            email,
            user_details (
              full_name,
              phone
            )
          `
          )
          .eq("role", "trainee")
          .order("email", { ascending: true });

        if (error) {
          throw error;
        }

        // Apply search filter in memory if provided
        let filteredData = data || [];

        if (searchQuery.trim()) {
          const search = searchQuery.toLowerCase();
          filteredData = filteredData.filter((profile: any) => {
            const email = profile.email?.toLowerCase() || "";
            const fullName =
              profile.user_details?.full_name?.toLowerCase() || "";
            return email.includes(search) || fullName.includes(search);
          });
        }

        // Map the structure
        const flattenedData = filteredData.map((profile: any) => ({
          id: profile.id,
          email: profile.email,
          full_name: profile.user_details?.full_name || null,
          phone: profile.user_details?.phone || null,
        }));

        setTrainees(flattenedData);
      } catch (err) {
        setError(err as Error);
        console.error("Error fetching trainees:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchTrainees();
  }, [searchQuery]);

  return { trainees, loading, error };
}

// Session data type
interface SessionData {
  id: string;
  session_id: string;
  start_time: string;
  end_time: string;
  name: string;
  name_he: string;
  status: "confirmed" | "cancelled";
  attended?: boolean;
}

/**
 * Hook to fetch a specific trainee with bookings
 */
export function useTrainee(userId: string) {
  const [trainee, setTrainee] = useState<{
    id: string;
    email: string;
    role: string;
    full_name: string | null;
    age: number | null;
    phone: string | null;
    health_status: string | null;
    health_notes: string | null;
    profile_completed: boolean;
    onboarded_at: string | null;
    upcomingSessions: SessionData[];
    pastSessions: SessionData[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchTrainee() {
      try {
        setLoading(true);
        const supabase = createClient();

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

        if (profileError) throw profileError;

        // Get upcoming sessions
        const { data: upcomingBookings } = await supabase
          .from("bookings")
          .select(
            `
            id,
            status,
            booked_at,
            sessions!inner (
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
        const { data: pastBookings } = await supabase
          .from("bookings")
          .select(
            `
            id,
            status,
            booked_at,
            attended_at,
            sessions!inner (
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

        // Transform upcoming bookings to SessionData format
        const upcomingSessionsData: SessionData[] = (
          upcomingBookings || []
        ).map((booking: any) => {
          const session = booking.sessions?.[0] || {};
          const sessionType = session.session_types?.[0] || {};
          return {
            id: booking.id,
            session_id: session.id,
            start_time: session.start_time,
            end_time: session.end_time,
            name: sessionType.name || session.name,
            name_he: sessionType.name_he || session.name_he,
            status: booking.status,
            attended: undefined,
          };
        });

        // Transform past bookings to SessionData format
        const pastSessionsData: SessionData[] = (pastBookings || []).map(
          (booking: any) => {
            const session = booking.sessions?.[0] || {};
            const sessionType = session.session_types?.[0] || {};
            return {
              id: booking.id,
              session_id: session.id,
              start_time: session.start_time,
              end_time: session.end_time,
              name: sessionType.name || session.name,
              name_he: sessionType.name_he || session.name_he,
              status: booking.status,
              attended: booking.status === "attended",
            };
          }
        );

        const traineeData = {
          id: profile.id,
          email: profile.email,
          role: profile.role,
          full_name: profile.user_details?.[0]?.full_name || null,
          age: profile.user_details?.[0]?.age || null,
          phone: profile.user_details?.[0]?.phone || null,
          health_status: profile.user_details?.[0]?.health_status || null,
          health_notes: profile.user_details?.[0]?.health_notes || null,
          profile_completed:
            profile.user_details?.[0]?.profile_completed || false,
          onboarded_at: profile.user_details?.[0]?.onboarded_at || null,
          upcomingSessions: upcomingSessionsData,
          pastSessions: pastSessionsData,
        };

        setTrainee(traineeData);
      } catch (err) {
        setError(err as Error);
        console.error("Error fetching trainee:", err);
      } finally {
        setLoading(false);
      }
    }

    if (userId) {
      fetchTrainee();
    }
  }, [userId]);

  return { trainee, loading, error };
}
