/* =====================================================================
   REALAiiD — platform client configuration
   ---------------------------------------------------------------------
   Loaded by signin.html and register.html before realaiid-auth.js.
   Mirrors the shared-config pattern used by the other Solomon Kin
   platform sites (Cast AI Stars' assets/cas-config.js, AI-IPVB's
   aiipvb-config.js).

   SUPABASE_ANON_KEY is the solomon-kin-platform project's ANON /
   publishable key. That key is designed to be public: it ships in
   every browser, and all data access behind it is governed by the
   platform's row-level security (supabase/migrations 0004 + 0009 +
   0011 in solomon-kin-platform — unified customers / accounts).
   NEVER put a service_role key in this file — service_role bypasses
   RLS and belongs only in server-side secrets.

   Source of this key: the platform project's own published client
   config (castaistars-site/assets/cas-config.js), project
   "solomon-kin-platform" (ref vdppesvpnhoqxfjniplf) → Supabase
   dashboard → Project Settings → API → anon public.

   APP_DOMAIN is this site's identity on the shared platform. It is
   passed in the auth user metadata at sign-up (app_domain) so the
   platform's confirmation-email system can brand the message for
   realaiid.com, per Neo's Dec 31, 2026 directive: every site on the
   database, registration confirmed from the registrant's inbox, and
   the confirmation email customized to the domain.
   ===================================================================== */
window.REALAID_CONFIG = {
  SUPABASE_URL: "https://vdppesvpnhoqxfjniplf.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkcHBlc3ZwbmhvcXhmam5pcGxmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0MDYzODksImV4cCI6MjExMzk4MjM4OX0.Y991fJiBb8MqFxUVAiCTG-iS_AEkRZOoEG62BBVDKqU",
  APP_DOMAIN: "realaiid.com",
  /* Where the confirmation-email link lands after the registrant
     clicks it. NOTE for the platform pass: this URL must be present
     in the solomon-kin-platform project's Auth → URL Configuration
     redirect allowlist, or Supabase falls back to the project Site
     URL and the confirmation still completes, just not on this page. */
  CONFIRM_REDIRECT: "https://realaiid.com/signin.html"
};
