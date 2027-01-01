/* =====================================================================
   REALAiiD — platform auth client (Supabase Auth on solomon-kin-platform)
   ---------------------------------------------------------------------
   Powers signin.html (sign in) and register.html (the Registry Gate).
   Requires, in order:
     1. the supabase-js v2 browser bundle (window.supabase)
     2. realaiid-config.js (window.REALAID_CONFIG)

   Before Dec 31, 2026 these pages were a local simulation: any form
   submit set localStorage REALAiID_AUTH_TOKEN to the fixed string
   "DIGITAL_HUMAN_ACTIVE" and no account existed anywhere. The wiring
   below replaces that plumbing with real platform accounts while
   preserving the legacy localStorage contract the rest of the site
   already reads:
     - REALAiID_AUTH_TOKEN  — now the session's real access token
     - REALAiID_USER_NAME   — the account's full name (basic-dashboard)
   Both are set on a successful sign-in (or a confirmed session found
   on page load) and cleared on sign-out.

   Sign-up passes the site identity in the auth user metadata —
   app_domain: "realaiid.com" — so the platform's per-domain
   confirmation-email system can brand the message for this domain
   (Neo's directive, Dec 31, 2026). The unified-customer trigger
   (migration 0009) provisions the shared customer/account rows from
   the auth user, the same as every other platform site.
   ===================================================================== */
(function () {
  "use strict";

  var cfg = window.REALAID_CONFIG || {};
  var libMissing = typeof window.supabase === "undefined";
  var keyMissing = !cfg.SUPABASE_ANON_KEY;
  var client = null;

  if (!libMissing && !keyMissing) {
    client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }

  function isConfigured() { return !!client; }

  function configProblem() {
    if (libMissing) return "The sign-in library could not be loaded. Check your connection and reload this page.";
    if (keyMissing) return "The platform is not connected on this page yet. Everything else on REALAiiD is unaffected — please check back shortly.";
    return null;
  }

  /* ---------- error wording: plain language, no raw codes ---------- */
  function friendlyError(err) {
    if (!err) return "Something went wrong. Please try again.";
    var msg = (err.message || String(err)).toString();
    var low = msg.toLowerCase();
    if (low.indexOf("invalid login credentials") !== -1) return "That email and password do not match an account. Check both and try again — or use the Registry Gate below if you are new.";
    if (low.indexOf("email not confirmed") !== -1) return "Your account exists but is not confirmed yet. Open the confirmation email we sent and follow its link, then sign in.";
    if (low.indexOf("already registered") !== -1 || low.indexOf("already been registered") !== -1) return "An account with this email already exists. Sign in instead.";
    if (low.indexOf("password should be at least") !== -1) return "Your password is too short. Use at least 8 characters.";
    if (low.indexOf("rate limit") !== -1 || low.indexOf("too many") !== -1) return "Too many attempts in a short window. Wait a minute, then try again.";
    if (low.indexOf("failed to fetch") !== -1 || low.indexOf("network") !== -1) return "The platform could not be reached. Check your connection and try again.";
    return msg;
  }

  /* ---------- legacy localStorage bridge ---------- */
  function bridgeSession(session) {
    if (!session) return;
    try {
      localStorage.setItem("REALAiID_AUTH_TOKEN", session.access_token);
      var name = (session.user && session.user.user_metadata && session.user.user_metadata.full_name) || "";
      if (name) localStorage.setItem("REALAiID_USER_NAME", name);
    } catch (e) { /* storage unavailable — session still lives in the client */ }
  }

  function clearBridge() {
    try {
      localStorage.removeItem("REALAiID_AUTH_TOKEN");
      localStorage.removeItem("REALAiID_USER_NAME");
    } catch (e) { /* nothing to clear */ }
  }

  /* ---------- auth ---------- */
  function getSession() {
    if (!client) return Promise.resolve(null);
    return client.auth.getSession().then(function (r) { return r.data.session; });
  }

  function signUp(fullName, email, password) {
    if (!client) return Promise.reject(new Error(configProblem()));
    return client.auth.signUp({
      email: email,
      password: password,
      options: {
        emailRedirectTo: cfg.CONFIRM_REDIRECT,
        data: {
          app_domain: cfg.APP_DOMAIN || "realaiid.com",
          full_name: fullName
        }
      }
    }).then(function (res) {
      if (res.error) throw res.error;
      if (res.data && res.data.session) bridgeSession(res.data.session);
      return res.data; /* { user, session } — session is null while email confirmation is pending */
    }).catch(function (err) { throw new Error(friendlyError(err)); });
  }

  function signIn(email, password) {
    if (!client) return Promise.reject(new Error(configProblem()));
    return client.auth.signInWithPassword({ email: email, password: password })
      .then(function (res) {
        if (res.error) throw res.error;
        bridgeSession(res.data.session);
        return res.data;
      }).catch(function (err) { throw new Error(friendlyError(err)); });
  }

  function signOut() {
    clearBridge();
    if (!client) return Promise.resolve();
    return client.auth.signOut();
  }

  window.REALAID_AUTH = {
    isConfigured: isConfigured,
    configProblem: configProblem,
    friendlyError: friendlyError,
    getSession: getSession,
    bridgeSession: bridgeSession,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut
  };
})();
