import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function releaseFixture(action, initialAction = "") {
  const root = mkdtempSync(join(tmpdir(), "state-release-source-"));
  const workspace = join(root, "workspace");
  const bin = join(root, "bin");
  const marker = join(root, "uploaded.json");
  mkdirSync(workspace);
  mkdirSync(bin);
  const git = (args) =>
    execFileSync("git", args, {
      cwd: workspace,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  try {
    copyFileSync(
      new URL("../deploy.mjs", import.meta.url),
      join(workspace, "deploy.mjs"),
    );
    // The real deploy imports the vendored release clock; copy the exact module
    // so the fixture still runs the actual guarded script with only check/build/
    // provider IO replaced.
    mkdirSync(join(workspace, "scripts", "lib"), { recursive: true });
    copyFileSync(
      new URL("../scripts/lib/release-timing.mjs", import.meta.url),
      join(workspace, "scripts", "lib", "release-timing.mjs"),
    );
    copyFileSync(
      new URL("../scripts/lib/live-identity.mjs", import.meta.url),
      join(workspace, "scripts", "lib", "live-identity.mjs"),
    );
    writeFileSync(join(workspace, "package.json"), '{"type":"module"}');
    writeFileSync(
      join(workspace, ".gitignore"),
      "dist/\n.release/\n.cloudflare/\n",
    );
    writeFileSync(
      join(workspace, "wrangler.config.ts"),
      "export default {assetsDirectory:'public'};",
    );
    writeFileSync(
      join(workspace, "cloudflare.config.ts"),
      '{"name":"fictional-state","main":"worker.ts","assets":{"directory":"public"}}',
    );
    writeFileSync(
      join(workspace, "worker.ts"),
      "// Fictional release fixture only.\n",
    );
    mkdirSync(join(workspace, "public"));
    writeFileSync(
      join(workspace, "public/example.json"),
      '{"name":"Fictional Mira"}',
    );
    git(["init", "-b", "main"]);
    git(["config", "user.name", "Fictional fixture"]);
    git(["config", "user.email", "fixture@example.test"]);
    git(["remote", "add", "origin", "https://github.com/fictional/state.git"]);
    git(["add", "."]);
    git(["commit", "-m", "Fictional fixture base"]);
    const base = git(["rev-parse", "HEAD"]);
    git(["commit", "--allow-empty", "-m", "Fictional reviewed candidate"]);
    const sha = git(["rev-parse", "HEAD"]);
    git(["update-ref", "refs/remotes/origin/main", sha]);
    // Run the actual deploy script and Git; only check/build/provider IO is replaced.
    writeFileSync(
      join(bin, "pnpm"),
      `#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import {appendFileSync,writeFileSync,mkdirSync} from 'node:fs';
const git=args=>execFileSync('git',args,{stdio:'ignore'});
const action=process.env.RELEASE_FIXTURE_ACTION;
if(process.argv[2]==='check') { console.log('fixture:check'); process.exit(0); }
if(process.argv[3]==='build') {
  if(process.argv.slice(2).join(' ') !== 'cf build --mode production' || process.env.STATE_BUILD_SHA !== process.env.RELEASE_FIXTURE_SHA) process.exit(21);
  const dir='.cloudflare/output/v1/workers/default/bundle';
  mkdirSync(dir,{recursive:true});
  writeFileSync(dir+'/worker.js',JSON.stringify(action==='stale-bundle'?'wrong':process.env.STATE_BUILD_SHA));
  process.exit(0);
}
if(process.argv.includes('--dry-run')) {
  const expected = ['cf','deploy','--prebuilt','--no-provision','--message','Carry / forward '+process.env.RELEASE_FIXTURE_SHA,'--dry-run'];
  if (JSON.stringify(expected)!==JSON.stringify(process.argv.slice(2))) process.exit(20);
  console.log('fixture:build');
  if(action==='source') appendFileSync('worker.ts','// Changed during build.\\n');
  if(action==='hidden-target') { git(['update-index','--assume-unchanged','cloudflare.config.ts']); appendFileSync('cloudflare.config.ts',' '); }
  if(action==='hidden-bundler') { git(['update-index','--assume-unchanged','wrangler.config.ts']); appendFileSync('wrangler.config.ts',' '); }
  if(action==='hidden-asset') { git(['update-index','--assume-unchanged','public/example.json']); appendFileSync('public/example.json',' '); }
  if(action==='skip-asset') { git(['update-index','--skip-worktree','public/example.json']); appendFileSync('public/example.json',' '); }
  if(action==='head') git(['reset','--hard',process.env.RELEASE_FIXTURE_BASE]);
  if(action==='origin') git(['update-ref','refs/remotes/origin/main',process.env.RELEASE_FIXTURE_BASE]);
  if(action==='branch') git(['switch','-c','other']);
  if(action==='advance') { git(['commit','--allow-empty','-m','Unreviewed movement']); const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(); git(['update-ref','refs/remotes/origin/main',sha]); }
  process.exit(0);
}
writeFileSync(process.env.RELEASE_FIXTURE_MARKER,JSON.stringify(process.argv.slice(2)));
console.error('FICTIONAL_UPLOAD_BOUNDARY');
process.exit(19);
`,
      { mode: 0o755 },
    );
    if (initialAction) {
      git(["update-index", "--assume-unchanged", initialAction]);
      writeFileSync(
        join(workspace, initialAction),
        "// Initially hidden edit.\n",
      );
    }
    const result = spawnSync(process.execPath, ["deploy.mjs"], {
      cwd: workspace,
      env: {
        PATH: bin + ":" + process.env.PATH,
        HOME: root,
        RELEASE_FIXTURE_ACTION: action,
        RELEASE_FIXTURE_BASE: base,
        RELEASE_FIXTURE_SHA: sha,
        RELEASE_FIXTURE_MARKER: marker,
      },
      encoding: "utf8",
      timeout: 20000,
    });
    return {
      ...result,
      sha,
      uploaded: existsSync(marker)
        ? JSON.parse(readFileSync(marker, "utf8"))
        : null,
      status: git(["status", "--porcelain"]),
    };
  } finally {
    rmSync(root, { recursive: true });
  }
}

for (const action of [
  "source",
  "hidden-target",
  "hidden-bundler",
  "hidden-asset",
  "skip-asset",
  "head",
  "origin",
  "branch",
  "advance",
]) {
  test(`release refuses ${action} movement during build before provider upload`, () => {
    const result = releaseFixture(action);
    assert.match(result.stdout, /fixture:check\nfixture:build/);
    assert.equal(result.uploaded, null, result.stderr);
    assert.match(result.stderr, /reviewed workspace changed/i);
    if (action.startsWith("hidden-") || action === "skip-asset")
      assert.equal(result.status, "");
  });
}

test("release refuses initially hidden source before verification or provider upload", () => {
  const result = releaseFixture("", "worker.ts");
  assert.equal(result.status, "");
  assert.equal(result.stdout, "");
  assert.equal(result.uploaded, null, result.stderr);
  assert.match(result.stderr, /reviewed workspace changed/i);
});

test("unchanged reviewed source reaches only the fictional upload boundary with its original SHA and config", () => {
  const result = releaseFixture("");
  assert.match(result.stdout, /fixture:check\nfixture:build/);
  assert.match(result.stderr, /FICTIONAL_UPLOAD_BOUNDARY/);
  assert.deepEqual(result.uploaded, [
    "cf",
    "deploy",
    "--prebuilt",
    "--no-provision",
    "--message",
    "Carry / forward " + result.sha,
  ]);
});

test("a stale prebuilt Worker never reaches the upload boundary", () => {
  const result = releaseFixture("stale-bundle");
  assert.equal(result.uploaded, null, result.stderr);
  assert.match(result.stderr, /Prebuilt Worker does not match/);
});
