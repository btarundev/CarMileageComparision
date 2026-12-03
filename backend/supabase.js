
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase environment variables");
}

console.log("Supabase URL configured:", new URL(supabaseUrl).hostname);

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
