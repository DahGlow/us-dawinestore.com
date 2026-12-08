import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Download, FileCode2, Github, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { folderTree, projectFiles } from "@/lib/project-files";
import { createZip } from "@/lib/zip";
import { projectServerFilesFn, pushProjectToGithubFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/_authed/admin/files")({
  component: ProjectFilesPage,
});

function ProjectFilesPage() {
  const loadServerFiles = useServerFn(projectServerFilesFn);
  const pushToRepo = useServerFn(pushProjectToGithubFn);
  const [serverFiles, setServerFiles] = useState([]);
  const [pushing, setPushing] = useState(false);
  const [pushState, setPushState] = useState(null);

  useEffect(() => {
    loadServerFiles()
      .then((result) => setServerFiles(Array.isArray(result) ? result : []))
      .catch(() => setServerFiles([]));
  }, [loadServerFiles]);

  const files = useMemo(
    () => [...projectFiles(), ...serverFiles].sort((a, b) => a.path.localeCompare(b.path)),
    [serverFiles],
  );
  const tree = useMemo(() => folderTree(files), [files]);
  const [building, setBuilding] = useState(false);
  const totalKb = Math.round(files.reduce((sum, file) => sum + file.text.length, 0) / 1024);

  const download = () => {
    setBuilding(true);
    try {
      const blob = createZip(files, "DawineStore");
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "DawineStore-Project.zip";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } finally {
      setBuilding(false);
    }
  };

  const pushToGithub = async () => {
    setPushing(true);
    setPushState(null);
    try {
      const result = await pushToRepo();
      setPushState({
        message: `Pushed ${result.files} files to ${result.repo} (${result.branch}) — commit ${String(result.commit).slice(0, 7)}.`,
      });
    } catch (error) {
      setPushState({ error: true, message: error?.message || "Push failed. Please try again." });
    } finally {
      setPushing(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-black tracking-[-0.02em]">Project files</h1>
          <p className="text-[11px] text-muted-foreground">
            {files.length} files · {totalKb} KB · the live project, not a copy
          </p>
        </div>
        <button
          type="button"
          onClick={download}
          disabled={building}
          className="inline-flex h-10 items-center gap-2 bg-foreground px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-60"
        >
          {building ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Download project ZIP
        </button>
      </div>

      <section className="mt-4 flex flex-wrap items-center gap-3 border border-border bg-card p-4">
        <div className="min-w-0">
          <p className="text-[12px] font-bold">GitHub repository</p>
          <a
            href="https://github.com/DahGlow/us-dawinestore.com"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] text-muted-foreground underline-offset-2 hover:underline"
          >
            DahGlow/us-dawinestore.com
          </a>
        </div>
        <button
          type="button"
          onClick={pushToGithub}
          disabled={pushing}
          className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl bg-foreground px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-60"
        >
          {pushing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Github className="h-4 w-4" />}
          {pushing ? "Pushing…" : "Push src/ to GitHub"}
        </button>
        {pushState ? (
          <p className={`w-full text-[11px] ${pushState.error ? "text-destructive" : "text-emerald-500"}`}>
            {pushState.message}
          </p>
        ) : null}
      </section>

      <div className="mt-4 space-y-2">
        {tree.map(([folder, entries]) => (
          <section key={folder} className="border border-border bg-card">
            <header className="flex items-center gap-2 border-b border-border px-3 py-2">
              <FileCode2 className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-bold uppercase tracking-[0.1em]">{folder}</p>
              <span className="ml-auto text-[10px] text-muted-foreground">{entries.length}</span>
            </header>
            <ul className="divide-y divide-border">
              {entries.map((entry) => (
                <li key={entry.path} className="flex items-center gap-2 px-3 py-1.5">
                  <span className="truncate text-[11px]">{entry.name}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">{Math.max(1, Math.round(entry.size / 1024))} KB</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}