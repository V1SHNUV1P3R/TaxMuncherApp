import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

// Tinbase's public, deterministic anon key for its loopback development API.
const url = "http://127.0.0.1:54321";
const anonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const demoUser = { email: "demo@example.test", password: "Sample-demo-pass1" };
const client = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

try {
  const { error } = await client.auth.signInWithPassword(demoUser);
  if (error) {
    const signup = await client.auth.signUp(demoUser);
    if (signup.error) throw signup.error;
  }
} catch (error) {
  console.error(
    "Start the local Tinbase server in terminal 1, then retry.",
    error.message,
  );
  process.exit(1);
}

console.log(`Select Sign in and use ${demoUser.email} / ${demoUser.password}`);
const appDir = fileURLToPath(new URL("../", import.meta.url));
const expo = fileURLToPath(
  new URL("../node_modules/expo/bin/cli", import.meta.url),
);
const server = spawn(
  process.execPath,
  [expo, "start", "--web", "--localhost", ...process.argv.slice(2)],
  {
    cwd: appDir,
    stdio: "inherit",
    env: {
      ...process.env,
      EXPO_OFFLINE: "1",
      EXPO_NO_DOTENV: "1",
      EXPO_PUBLIC_SUPABASE_URL: url,
      EXPO_PUBLIC_SUPABASE_KEY: anonKey,
      EXPO_PUBLIC_RECEIPT_AI_URL: "",
    },
  },
);
server.on("exit", (code) => process.exit(code ?? 1));
