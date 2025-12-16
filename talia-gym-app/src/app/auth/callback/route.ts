import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/**
 * Auth Callback Route Handler
 *
 * This route handles the OAuth callback from Supabase Auth.
 * After a user authenticates with Google (or other providers),
 * they are redirected here with a code that we exchange for a session.
 *
 * Flow:
 * 1. User authenticates with Google
 * 2. Google redirects to this route with a code
 * 3. We exchange the code for a session
 * 4. Redirect user to the success page
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Get the actual host from the request headers (what the client used to access the server)
      const host = request.headers.get("host");
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isProduction = process.env.NODE_ENV === "production";

      // Determine protocol: always use http in development, https in production
      const protocol = isProduction
        ? request.headers.get("x-forwarded-proto") ?? "https"
        : "http";

      // Build the correct origin URL using the host header
      // This ensures we redirect to the same address the client used (e.g., 192.168.31.62:3000)
      let redirectOrigin;

      if (forwardedHost && isProduction) {
        // Production with load balancer
        redirectOrigin = `https://${forwardedHost}`;
      } else if (host) {
        // Development or direct access - use the host header
        // Replace 0.0.0.0 with localhost if present
        const cleanHost = host.replace("0.0.0.0", "localhost");
        redirectOrigin = `${protocol}://${cleanHost}`;
      } else {
        // Fallback
        const fallbackUrl = new URL(request.url);
        redirectOrigin = `${protocol}://${fallbackUrl.host}`;
      }

      return NextResponse.redirect(`${redirectOrigin}${next}`);
    }
  }

  // return the user to an error page with instructions
  // Use host header for error redirect too
  const host = request.headers.get("host");
  const isProduction = process.env.NODE_ENV === "production";
  const protocol = isProduction ? "https" : "http";
  const errorOrigin = host
    ? `${protocol}://${host.replace("0.0.0.0", "localhost")}`
    : new URL(request.url).origin;

  return NextResponse.redirect(`${errorOrigin}/auth/auth-code-error`);
}
