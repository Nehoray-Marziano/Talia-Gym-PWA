/**
 * Database Types
 *
 * Auto-generated TypeScript types for Supabase database schema.
 * Run `supabase gen types typescript --local` to regenerate.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          role: "trainee" | "admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role?: "trainee" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: "trainee" | "admin";
          created_at?: string;
          updated_at?: string;
        };
      };
      user_details: {
        Row: {
          id: string;
          user_id: string;
          full_name: string | null;
          age: number | null;
          phone: string | null;
          health_status: "healthy" | "conditional" | null;
          health_notes: string | null;
          profile_completed: boolean;
          onboarded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name?: string | null;
          age?: number | null;
          phone?: string | null;
          health_status?: "healthy" | "conditional" | null;
          health_notes?: string | null;
          profile_completed?: boolean;
          onboarded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string | null;
          age?: number | null;
          phone?: string | null;
          health_status?: "healthy" | "conditional" | null;
          health_notes?: string | null;
          profile_completed?: boolean;
          onboarded_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subscription_tiers: {
        Row: {
          id: string;
          name: string;
          name_he: string;
          credits_per_month: number;
          price: number;
          description: string | null;
          description_he: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_he: string;
          credits_per_month: number;
          price: number;
          description?: string | null;
          description_he?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_he?: string;
          credits_per_month?: number;
          price?: number;
          description?: string | null;
          description_he?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      session_packages: {
        Row: {
          id: string;
          name: string;
          name_he: string;
          credits: number;
          price: number;
          price_per_credit: number;
          description: string | null;
          description_he: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_he: string;
          credits: number;
          price: number;
          description?: string | null;
          description_he?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_he?: string;
          credits?: number;
          price?: number;
          description?: string | null;
          description_he?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          tier_id: string;
          status: "active" | "cancelled" | "expired";
          credits_remaining: number;
          start_date: string;
          current_period_start: string;
          current_period_end: string;
          next_billing_date: string | null;
          cancelled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          tier_id: string;
          status?: "active" | "cancelled" | "expired";
          credits_remaining?: number;
          start_date: string;
          current_period_start: string;
          current_period_end: string;
          next_billing_date?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          tier_id?: string;
          status?: "active" | "cancelled" | "expired";
          credits_remaining?: number;
          start_date?: string;
          current_period_start?: string;
          current_period_end?: string;
          next_billing_date?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_package_credits: {
        Row: {
          id: string;
          user_id: string;
          package_id: string;
          credits_purchased: number;
          credits_remaining: number;
          purchase_date: string;
          fully_used_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          package_id: string;
          credits_purchased: number;
          credits_remaining: number;
          purchase_date?: string;
          fully_used_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          package_id?: string;
          credits_purchased?: number;
          credits_remaining?: number;
          purchase_date?: string;
          fully_used_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      session_types: {
        Row: {
          id: string;
          name: string;
          name_he: string;
          description: string | null;
          description_he: string | null;
          color: string | null;
          icon: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_he: string;
          description?: string | null;
          description_he?: string | null;
          color?: string | null;
          icon?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_he?: string;
          description?: string | null;
          description_he?: string | null;
          color?: string | null;
          icon?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      sessions: {
        Row: {
          id: string;
          name: string;
          name_he: string;
          type_id: string;
          start_time: string;
          end_time: string;
          capacity: number;
          enrolled_count: number;
          description: string | null;
          description_he: string | null;
          location: string | null;
          status: "scheduled" | "in_progress" | "completed" | "cancelled";
          is_special: boolean;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_he: string;
          type_id: string;
          start_time: string;
          end_time: string;
          capacity: number;
          enrolled_count?: number;
          description?: string | null;
          description_he?: string | null;
          location?: string | null;
          status?: "scheduled" | "in_progress" | "completed" | "cancelled";
          is_special?: boolean;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_he?: string;
          type_id?: string;
          start_time?: string;
          end_time?: string;
          capacity?: number;
          enrolled_count?: number;
          description?: string | null;
          description_he?: string | null;
          location?: string | null;
          status?: "scheduled" | "in_progress" | "completed" | "cancelled";
          is_special?: boolean;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          user_id: string;
          session_id: string;
          status: "confirmed" | "cancelled" | "attended" | "no_show";
          credit_source: "subscription" | "package";
          subscription_id: string | null;
          package_credit_id: string | null;
          booked_at: string;
          cancelled_at: string | null;
          attended_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          session_id: string;
          status?: "confirmed" | "cancelled" | "attended" | "no_show";
          credit_source: "subscription" | "package";
          subscription_id?: string | null;
          package_credit_id?: string | null;
          booked_at?: string;
          cancelled_at?: string | null;
          attended_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          session_id?: string;
          status?: "confirmed" | "cancelled" | "attended" | "no_show";
          credit_source?: "subscription" | "package";
          subscription_id?: string | null;
          package_credit_id?: string | null;
          booked_at?: string;
          cancelled_at?: string | null;
          attended_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      credit_transactions: {
        Row: {
          id: string;
          user_id: string;
          transaction_type:
            | "package_purchase"
            | "subscription_renewal"
            | "booking_deduct"
            | "booking_refund"
            | "subscription_expiry"
            | "admin_adjustment";
          credit_source: "subscription" | "package";
          credits_change: number;
          balance_before: number;
          balance_after: number;
          reference_type: "booking" | "subscription" | "package" | null;
          reference_id: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          transaction_type:
            | "package_purchase"
            | "subscription_renewal"
            | "booking_deduct"
            | "booking_refund"
            | "subscription_expiry"
            | "admin_adjustment";
          credit_source: "subscription" | "package";
          credits_change: number;
          balance_before: number;
          balance_after: number;
          reference_type?: "booking" | "subscription" | "package" | null;
          reference_id?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          transaction_type?:
            | "package_purchase"
            | "subscription_renewal"
            | "booking_deduct"
            | "booking_refund"
            | "subscription_expiry"
            | "admin_adjustment";
          credit_source?: "subscription" | "package";
          credits_change?: number;
          balance_before?: number;
          balance_after?: number;
          reference_type?: "booking" | "subscription" | "package" | null;
          reference_id?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      admin_schedule_templates: {
        Row: {
          id: string;
          template_name: string;
          day_of_week: number;
          session_name: string;
          session_name_he: string;
          session_type_id: string;
          start_time: string;
          duration_minutes: number;
          capacity: number;
          description: string | null;
          description_he: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          template_name: string;
          day_of_week: number;
          session_name: string;
          session_name_he: string;
          session_type_id: string;
          start_time: string;
          duration_minutes: number;
          capacity: number;
          description?: string | null;
          description_he?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          template_name?: string;
          day_of_week?: number;
          session_name?: string;
          session_name_he?: string;
          session_type_id?: string;
          start_time?: string;
          duration_minutes?: number;
          capacity?: number;
          description?: string | null;
          description_he?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_user_credits: {
        Args: { p_user_id: string };
        Returns: {
          subscription_credits: number;
          package_credits: number;
          total_credits: number;
        }[];
      };
      can_cancel_booking: {
        Args: { p_booking_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
