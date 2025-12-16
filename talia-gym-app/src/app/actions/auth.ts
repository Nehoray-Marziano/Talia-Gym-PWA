"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * Sign Out Server Action
 *
 * This server action handles user sign-out.
 * It clears the Supabase session and redirects to the home page.
 *
 * @returns {Promise<void>}
 */
export async function signOut() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Error signing out:", error);
    return;
  }

  revalidatePath("/", "layout");
  redirect("/");
}
