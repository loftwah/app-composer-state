import test from "node:test";
import assert from "node:assert/strict";
import { verifyLiveIdentity } from "../scripts/lib/live-identity.mjs";

test("accept only the selected synthetic app and revision at the original host", async () => {
  const origin = "https://example.test";
  const sha = "b".repeat(40);
  const build = { app: "portable-ai-state", commit: sha, syntheticOnly: true };
  const verify = (request) => verifyLiveIdentity(origin, sha, request);
  assert.equal(
    await verify(async (url, options) => {
      assert.equal(url, origin + "/build.json");
      assert.equal(options.redirect, "error");
      return Response.json(build);
    }),
    true,
  );
  for (const patch of [
    { app: "other" },
    { commit: "stale" },
    { syntheticOnly: false },
    { syntheticOnly: "true" },
    { syntheticOnly: undefined },
  ]) {
    assert.equal(
      await verify(async () => Response.json({ ...build, ...patch })),
      false,
    );
  }
  assert.equal(
    await verify(async () => Response.json(build, { status: 503 })),
    false,
  );
  assert.equal(
    await verify(async () => ({
      ok: true,
      redirected: true,
      json: async () => build,
    })),
    false,
  );
  assert.equal(await verify(async () => new Response("offline")), false);
});
