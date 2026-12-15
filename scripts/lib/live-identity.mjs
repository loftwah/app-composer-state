export async function verifyLiveIdentity(origin, sha, request = fetch) {
  try {
    const response = await request(origin + "/build.json", {
      redirect: "error",
      headers: { "User-Agent": "Mozilla/5.0 (AppComposer verification)" },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok || response.redirected) return false;
    const build = await response.json();
    return (
      build?.app === "portable-ai-state" &&
      build.commit === sha &&
      build.syntheticOnly === true
    );
  } catch {
    return false;
  }
}
