"use client";

import { useEffect, useState } from "react";

interface DebugInfo {
  windowOrigin?: string;
  windowHostname?: string;
  windowHref?: string;
  envAppUrl?: string;
  envSupabaseUrl?: string;
  userAgent?: string;
}

export default function DebugPage() {
  const [info, setInfo] = useState<DebugInfo>({});

  useEffect(() => {
    setInfo({
      windowOrigin: window.location.origin,
      windowHostname: window.location.hostname,
      windowHref: window.location.href,
      envAppUrl: process.env.NEXT_PUBLIC_APP_URL,
      envSupabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      userAgent: navigator.userAgent,
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">🔍 Debug Information</h1>

      <div className="bg-gray-800 p-6 rounded-lg space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-blue-400 mb-2">
            Window Location
          </h2>
          <pre className="text-sm bg-gray-900 p-4 rounded overflow-auto">
            {JSON.stringify(info, null, 2)}
          </pre>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-green-400 mb-2">
            Expected Values
          </h2>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>
              <strong>Origin should be:</strong> http://192.168.31.63:3000
            </li>
            <li>
              <strong>Hostname should be:</strong> 192.168.31.63
            </li>
            <li>
              <strong>ENV should be:</strong> http://192.168.31.63:3000
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-yellow-400 mb-2">
            Action Items
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Check if all values show .63 (not .62)</li>
            <li>If you see .62, clear browser cache completely</li>
            <li>Close and reopen browser app</li>
            <li>Visit this page again</li>
          </ol>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-red-400 mb-2">
            Test Google Sign In
          </h2>
          <p className="text-sm mb-4">
            Click the button below. Watch where Google redirects you after
            sign-in. It should go to: http://192.168.31.63:3000/auth/callback
          </p>
          <button
            onClick={async () => {
              const { createClient } = await import("@/lib/supabase/client");
              const supabase = createClient();
              const currentOrigin = window.location.origin;

              alert(`Will redirect to: ${currentOrigin}/auth/callback`);

              await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                  redirectTo: `${currentOrigin}/auth/callback`,
                },
              });
            }}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded font-semibold"
          >
            Test Google Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
