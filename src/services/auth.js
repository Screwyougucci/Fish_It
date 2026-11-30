import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { isSupabaseConfigured, supabase } from "./supabase";

WebBrowser.maybeCompleteAuthSession();

function requireBackend() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Accounts are not connected yet. Add the Supabase environment settings and database setup first.");
  }
}

export async function registerWithEmail({ username, email, password }) {
  requireBackend();
  const cleanUsername = username.trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
    throw new Error("Username must be 3–20 characters and use only letters, numbers, or underscores.");
  }
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { username: cleanUsername } }
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail({ email, password }) {
  requireBackend();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  });
  if (error) throw error;
  return data;
}

async function ensureProfile(user) {
  if (!user?.id) return;
  const requested = user.user_metadata?.username || user.email?.split("@")[0] || "learner";
  const safe = requested.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 14) || "learner";
  const username = safe + "_" + user.id.slice(0, 4);
  const { error } = await supabase.from("profiles").upsert({ id: user.id, username }, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw error;
}
export async function signInWithGoogle() {
  requireBackend();
  const redirectTo = Linking.createURL("auth/callback");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true }
  });
  if (error) throw error;
  if (!data?.url) throw new Error("Google sign-in did not return an authorization URL.");
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success" || !result.url) {
    throw new Error("Google sign-in was cancelled or could not be completed.");
  }
  const parsed = Linking.parse(result.url);
  const params = parsed.queryParams || {};
  if (params.code) {
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(String(params.code));
    if (exchangeError) throw exchangeError;
    await ensureProfile(data.user);
    return data;
  }
  const access_token = params.access_token;
  const refresh_token = params.refresh_token;
  if (!access_token || !refresh_token) {
    throw new Error("Sign-in callback did not contain a session. Check the Supabase redirect URL configuration.");
  }
  const { data: sessionData, error: sessionError } = await supabase.auth.setSession({ access_token: String(access_token), refresh_token: String(refresh_token) });
  if (sessionError) throw sessionError;
  await ensureProfile(sessionData.user);
  return sessionData;
}

export async function signOut() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
