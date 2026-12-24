"use client";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useEffect, useState } from "react";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(!!sessionStorage.getItem("token")), []);

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
      <div inert={!ok}>{children}</div>
      {!ok && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-white px-4 text-center text-[#101a33]">
          <img src="/logo.png" alt="PageSense" className="h-12 w-auto" />
          <p>Your uploads and questions are saved and visible to the admin.</p>
          <GoogleLogin onSuccess={(r) => {
            sessionStorage.setItem("token", r.credential!);
            setOk(true);
          }} />
        </div>
      )}
    </GoogleOAuthProvider>
  );
}