// Public connection coordinates, not administrator credentials.
// Keep browser and server on the same database, independent of old Cloud env vars.
export const SUPABASE_PROJECT_REF = "aidlaxsshzbfnrhhegxe";
export const SUPABASE_URL = "https://aidlaxsshzbfnrhhegxe.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3hsaIy3GG3PaXRld57Ii5A_zboLm0js";
export const GOOGLE_SIGN_IN_ENABLED = false; // Enable only after configuring Google in this Supabase project.
export function getBackendConfig() {
  return { url: SUPABASE_URL, key: SUPABASE_PUBLISHABLE_KEY };
}
