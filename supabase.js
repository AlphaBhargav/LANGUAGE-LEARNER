
const SUPABASE_URL = "https://orohxtqpjijghhfrsxsa.supabase.co";

const SUPABASE_KEY = "sb_publishable_hq2wnMh_9h46J72CPgd5Fg_fwi9wMJ3";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase connected successfully!");

