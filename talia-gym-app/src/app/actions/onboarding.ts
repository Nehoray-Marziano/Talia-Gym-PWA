"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

type OnboardingData = {
  full_name: string;
  age: number;
  phone: string;
  health_status: "healthy" | "conditional";
  health_notes: string | null;
};

/**
 * Complete user onboarding by saving profile details
 */
export async function completeOnboarding(data: OnboardingData) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return { error: "לא נמצא משתמש מחובר" };
    }

    // Use admin client to bypass RLS for profile creation
    const adminClient = createAdminClient();

    // First, ensure profile exists with trainee role (using admin client)
    const { error: profileError } = await adminClient
      .from("profiles")
      .upsert({
        id: user.id,
        email: user.email || "",
        role: "trainee",
        updated_at: new Date().toISOString(),
      }, {
        onConflict: "id"
      });

    if (profileError) {
      console.error("Error upserting profile:", profileError);
      return { error: "שגיאה ביצירת הפרופיל" };
    }

    // Then, upsert user_details (can use regular client since user owns this)
    const { error: detailsError } = await supabase
      .from("user_details")
      .upsert({
        user_id: user.id,
        full_name: data.full_name,
        age: data.age,
        phone: data.phone,
        health_status: data.health_status,
        health_notes: data.health_notes,
        profile_completed: true,
        onboarded_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: "user_id"
      });

    if (detailsError) {
      console.error("Error upserting user_details:", detailsError);
      return { error: "שגיאה בשמירת הפרטים" };
    }

    // Revalidate to update the profile check
    revalidatePath("/", "layout");
    
    return { success: true };
  } catch (error) {
    console.error("Onboarding error:", error);
    return { error: "אירעה שגיאה בלתי צפויה" };
  }
}

/**
 * Check if user has completed onboarding
 */
export async function checkOnboardingStatus() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return { completed: false, needsAuth: true };
    }

    // Check if user_details exists and profile_completed is true
    const { data, error } = await supabase
      .from("user_details")
      .select("profile_completed")
      .eq("user_id", user.id)
      .single();

    if (error || !data) {
      return { completed: false, needsAuth: false };
    }

    return { completed: data.profile_completed, needsAuth: false };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    return { completed: false, needsAuth: false };
  }
}
