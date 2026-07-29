// push-to-github.js
// Pushes all project files to GitHub using the REST API — no git install needed.

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';

const REPO = 'lalithmadhavvarma/-Fridge-to-Recipe';
const BRANCH = 'main';
const PROJECT_DIR = 'c:\\Users\\lalit\\OneDrive\\Desktop\\flam project';

// ── Ask for token ─────────────────────────────────────────────────────────────
const TOKEN = process.argv[2];
if (!TOKEN) {
  console.error('Usage: node push-to-github.js <GITHUB_PERSONAL_ACCESS_TOKEN>');
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: 'application/vnd.github+json',
  'Content-Type': 'application/json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'fridge-to-recipe-pusher',
};

// ── Files to include (skip node_modules, .env, dist, test files) ──────────────
const SKIP = new Set([
  'node_modules', '.env', 'dist', 'test-api.js', 'list-models.js',
  'push-to-github.js', '.git',
]);

function getAllFiles(dir, base = dir) {
  const results = [];
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    const rel = relative(base, full).replace(/\\/g, '/');
    if (statSync(full).isDirectory()) {
      results.push(...getAllFiles(full, base));
    } else {
      results.push({ path: rel, full });
    }
  }
  return results;
}

async function api(method, endpoint, body) {
  const res = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`GitHub API ${method} ${endpoint} → ${res.status}: ${json.message}`);
  return json;
}

async function main() {
  console.log(`\n🚀 Pushing to https://github.com/${REPO}\n`);

  // 1. Get (or create) the default branch SHA
  let baseSha, baseTree;
  try {
    const ref = await api('GET', `/repos/${REPO}/git/ref/heads/${BRANCH}`);
    baseSha = ref.object.sha;
    const commit = await api('GET', `/repos/${REPO}/git/commits/${baseSha}`);
    baseTree = commit.tree.sha;
    console.log(`✅ Found branch "${BRANCH}" at ${baseSha.slice(0,7)}`);
  } catch {
    // Branch doesn't exist — create from scratch
    console.log(`⚠️  Branch "${BRANCH}" not found, will create it`);
    baseSha = null;
    baseTree = null;
  }

  // 2. Collect all files
  const files = getAllFiles(PROJECT_DIR);
  console.log(`📁 Found ${files.length} files to push\n`);

  // 3. Create blobs for each file
  const treeItems = [];
  for (const { path, full } of files) {
    process.stdout.write(`   Uploading: ${path}...`);
    const content = readFileSync(full);
    const isText = !path.match(/\.(png|jpg|jpeg|gif|ico|woff|woff2|ttf|eot|svg)$/i);

    const blob = await api('POST', `/repos/${REPO}/git/blobs`, {
      content: isText ? content.toString('utf8') : content.toString('base64'),
      encoding: isText ? 'utf-8' : 'base64',
    });

    treeItems.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
    console.log(' ✓');
  }

  // 4. Create a new tree
  console.log('\n🌳 Creating tree...');
  const treeBody = { tree: treeItems };
  if (baseTree) treeBody.base_tree = baseTree;
  const newTree = await api('POST', `/repos/${REPO}/git/trees`, treeBody);

  // 5. Create a commit
  console.log('💾 Creating commit...');
  const commitBody = {
    message: '🍳 Add Fridge-to-Recipe app\n\nReact + Express + Groq (LLaMA) recipe generator',
    tree: newTree.sha,
    author: { name: 'Fridge to Recipe', email: 'auto@fridge-to-recipe.app', date: new Date().toISOString() },
  };
  if (baseSha) commitBody.parents = [baseSha];
  const newCommit = await api('POST', `/repos/${REPO}/git/commits`, commitBody);

  // 6. Update (or create) the branch reference
  console.log(`🔗 Updating branch "${BRANCH}"...`);
  try {
    await api('PATCH', `/repos/${REPO}/git/refs/heads/${BRANCH}`, {
      sha: newCommit.sha,
      force: true,
    });
  } catch {
    await api('POST', `/repos/${REPO}/git/refs`, {
      ref: `refs/heads/${BRANCH}`,
      sha: newCommit.sha,
    });
  }

  console.log(`\n✅ Done! View your repo at:\n   https://github.com/${REPO}\n`);
}

main().catch(err => { console.error('\n❌ Failed:', err.message); process.exit(1); });
