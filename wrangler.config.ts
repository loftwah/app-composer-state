import { defineWranglerConfig } from "wrangler/experimental-config";

// The guarded release supplies its captured candidate, never a later HEAD.
export default defineWranglerConfig({
  assetsDirectory: "public",
  define: { BUILD_SHA: JSON.stringify(process.env.STATE_BUILD_SHA || "local") },
});
