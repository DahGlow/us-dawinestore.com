import { projectFiles } from "@/lib/project-files";
import { serverSourceFiles } from "@/lib/project-files.server";

const REPO = "DahGlow/us-dawinestore.com";

async function github(token, path, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "DawineStore-Admin",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const raw = await response.text();
  let payload = null;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const reason =
      response.status === 404
        ? `GitHub could not open ${REPO}. Check that the repository exists and your account can write to it.`
        : payload?.message || `GitHub responded with HTTP ${response.status}.`;
    throw Object.assign(new Error(reason), { status: response.status });
  }

  return payload;
}

function collectFiles() {
  const files = new Map();
  for (const file of [...projectFiles(), ...serverSourceFiles()]) {
    if (file.path.startsWith("src/") || file.path.startsWith("base44/")) files.set(file.path, file);
  }
  return [...files.values()].sort((a, b) => a.path.localeCompare(b.path));
}

export async function pushProjectToGithub(base44) {
  const connection = await base44.connectors.getConnection("github").catch(() => null);
  const token = connection?.accessToken;
  if (!token) {
    throw Object.assign(new Error("Connect your GitHub account first, then push again."), { status: 400 });
  }

  const repo = await github(token, `/repos/${REPO}`);
  const branch = repo?.default_branch || "main";

  let parentSha = null;
  let baseTree = null;
  try {
    const ref = await github(token, `/repos/${REPO}/git/ref/heads/${branch}`);
    parentSha = ref?.object?.sha || null;
    if (parentSha) {
      const parent = await github(token, `/repos/${REPO}/git/commits/${parentSha}`);
      baseTree = parent?.tree?.sha || null;
    }
  } catch (error) {
    if (error.status !== 404 && error.status !== 409) throw error;
  }

  const files = collectFiles();
  if (!files.length) throw Object.assign(new Error("No project files to push."), { status: 400 });

  const createTree = (entries) =>
    github(token, `/repos/${REPO}/git/trees`, {
      method: "POST",
      body: { ...(baseTree ? { base_tree: baseTree } : {}), tree: entries },
    });

  let tree = null;
  try {
    tree = await createTree(
      files.map((file) => ({ path: file.path, mode: "100644", type: "blob", content: file.text })),
    );
  } catch {
    // Older GitHub API behaviour: blobs must exist before the tree references them.
    const entries = [];
    for (let index = 0; index < files.length; index += 8) {
      const chunk = files.slice(index, index + 8);
      const created = await Promise.all(
        chunk.map(async (file) => {
          const blob = await github(token, `/repos/${REPO}/git/blobs`, {
            method: "POST",
            body: { content: file.text, encoding: "utf-8" },
          });
          return { path: file.path, mode: "100644", type: "blob", sha: blob.sha };
        }),
      );
      entries.push(...created);
    }
    tree = await createTree(entries);
  }

  const commit = await github(token, `/repos/${REPO}/git/commits`, {
    method: "POST",
    body: {
      message: `Sync DawineStore project — ${files.length} files from the admin dashboard`,
      tree: tree.sha,
      parents: parentSha ? [parentSha] : [],
    },
  });

  if (parentSha) {
    await github(token, `/repos/${REPO}/git/refs/heads/${branch}`, {
      method: "PATCH",
      body: { sha: commit.sha, force: false },
    });
  } else {
    await github(token, `/repos/${REPO}/git/refs`, {
      method: "POST",
      body: { ref: `refs/heads/${branch}`, sha: commit.sha },
    });
  }

  return {
    repo: REPO,
    branch,
    files: files.length,
    commit: commit.sha,
    url: `https://github.com/${REPO}/tree/${branch}`,
  };
}