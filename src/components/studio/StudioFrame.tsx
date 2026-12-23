"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MediaVault, saveToVault, type VaultFolderView, type VaultItemView } from "./MediaVault";
import { formatBytes, VAULT_MAX_BYTES } from "@/lib/vault";

type VaultFile = { file: File; source: "design" | "video" };
const EDITOR = "/dashboard/studio/assets/video.html";

// Reads one item of a `tapshop:vault-save` message; anything malformed is dropped.
function vaultFile(x: unknown): VaultFile | null {
  if (!x || typeof x !== "object") return null;
  const { blob, name } = x as { blob?: unknown; name?: unknown };
  if (!(blob instanceof Blob) || blob.size === 0 || blob.size > VAULT_MAX_BYTES) return null;
  if (typeof name !== "string" || !name.trim()) return null;
  return { file: new File([blob], name.trim().slice(0, 200), { type: blob.type || "application/octet-stream" }), source: "video" };
}

// The static video editor runs in an iframe so its CSS and global scripts stay out of the app.
// Keep src stable: remounting the iframe drops unsaved in-memory edits, so the Media Vault is
// shown beside it (with the iframe hidden) rather than replacing it.
export function StudioFrame({ vault, folders, startInVault = false }: { vault: VaultItemView[]; folders: VaultFolderView[]; startInVault?: boolean }) {
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement>(null);
  const [view, setView] = useState<"studio" | "vault">(startInVault ? "vault" : "studio");
  const [saving, setSaving] = useState<{ text: string; done?: boolean; error?: boolean } | null>(null);
  // Files just saved show in the Vault straight away, without waiting for the page data to refresh.
  const [justSaved, setJustSaved] = useState<VaultItemView[]>([]);
  const items = useMemo(() => [...justSaved.filter((s) => !vault.some((v) => v.id === s.id)), ...vault], [justSaved, vault]);
  // Name of the editor pop-up that "⌂ Start" would close, while we ask first.
  const [leaving, setLeaving] = useState<{ name: string; kept: boolean } | null>(null);
  // The editor says tapshop:studio-ready once its scripts have run; a file picked before that waits here.
  const ready = useRef(false);
  const pending = useRef<unknown>(null);
  const shared = useRef<File[]>([]);

  // Once the page data has a file, stop holding it here, or deleting it later would bring it back.
  useEffect(() => setJustSaved((old) => old.filter((s) => !vault.some((v) => v.id === s.id))), [vault]);

  // The header's Start / Media Vault buttons switch views without reloading the editor.
  useEffect(() => {
    function onSwitch(e: Event) {
      const to = (e as CustomEvent<string>).detail;
      if (to === "vault") openVault();
      else if (to === "studio") setView("studio");
      else if (to === "start") {
        // A maker or other pop-up open in the editor (like Build My Video With AI) asks before it closes.
        const open = openDialogs();
        // Build My Video keeps its answers and clips while the page is open, so reopening carries on.
        if (open.length) setLeaving({ name: dialogName(open[0]), kept: open[0].id === "agDialog" });
        else goStart();
      }
    }
    window.addEventListener("mytapcut:view", onSwitch);
    return () => window.removeEventListener("mytapcut:view", onSwitch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function editorDoc() {
    try {
      return frame.current?.contentDocument ?? null;
    } catch {
      return null;
    }
  }

  function openDialogs() {
    return [...(editorDoc()?.querySelectorAll<HTMLDialogElement>("dialog[open]") ?? [])];
  }

  // The pop-up's own heading, without its leading emoji, for "Leave Build My Video With AI?".
  function dialogName(d: HTMLDialogElement) {
    const label = d.getAttribute("aria-labelledby");
    const head = (label && d.ownerDocument.getElementById(label)) || d.querySelector("h1, h2, h3");
    const text = (head?.textContent ?? "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
    return text.slice(0, 60) || "this window";
  }

  // Same-origin iframe: call the editor's own "⌂ Start". Before it has loaded, it opens on the start screen anyway.
  function goStart(closeDialogs = false) {
    setLeaving(null);
    setView("studio");
    if (closeDialogs) openDialogs().forEach((d) => d.close());
    try {
      (frame.current?.contentWindow as (Window & { veShowStart?: () => void }) | null)?.veShowStart?.();
    } catch {}
  }

  // Videos shared from the phone's gallery (installed app, public/sw.js): taken once, then put on the timeline.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("shared") || !("caches" in window)) return;
    window.history.replaceState(null, "", window.location.pathname);
    (async () => {
      const box = await caches.open("mytapcut-shared");
      const files: File[] = [];
      for (const key of await box.keys()) {
        const res = await box.match(key);
        if (res) files.push(new File([await res.blob()], decodeURIComponent(res.headers.get("x-name") ?? "Shared video"), { type: res.headers.get("content-type") ?? "video/mp4" }));
      }
      await caches.delete("mytapcut-shared");
      shared.current = files;
      if (ready.current) addShared();
    })().catch(() => {});
  }, []);

  function addShared() {
    if (!shared.current.length) return;
    const files = shared.current;
    shared.current = [];
    setView("studio");
    (frame.current?.contentWindow as (Window & { veAddShared?: (f: File[]) => void }) | null)?.veAddShared?.(files);
  }

  function openVault() {
    setView("vault");
    router.refresh();
  }

  async function store(files: VaultFile[]) {
    if (!files.length) return;
    try {
      const progress = (done: number, percent?: number) => setSaving({ text: files.length > 1 ? `Saving ${done} of ${files.length} to your Media Vault…` : `Saving to your Media Vault…${percent === undefined ? "" : ` ${percent}%`}` });
      progress(0);
      const saved = await saveToVault(files, progress, null, vault.reduce((n, i) => n + i.size, 0));
      const now = new Date().toISOString();
      setJustSaved((old) => [
        ...saved.flatMap((s) => {
          const f = files.find((x) => x.file.name === s.name);
          return f ? [{ ...s, size: f.file.size, contentType: f.file.type || "application/octet-stream", source: f.source, folderId: null, createdAt: now }] : [];
        }),
        ...old,
      ]);
      setSaving({ text: `Saved ${files.length} ${files.length === 1 ? "file" : "files"} to your Media Vault`, done: true });
      router.refresh();
    } catch (e) {
      setSaving({ text: e instanceof Error ? e.message : "Couldn't save to the Media Vault", done: true, error: true });
    }
  }

  useEffect(() => {
    // Only trust messages from our own editor iframe, in the shapes version 1 defines.
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data;
      if (!d || d.version !== 1) return;
      if (d.type === "tapshop:studio-ready") {
        ready.current = true;
        if (pending.current) frame.current?.contentWindow?.postMessage(pending.current, window.location.origin);
        pending.current = null;
        addShared();
        return;
      }
      if (d.type === "tapshop:open-vault") return openVault();
      if (d.type === "tapshop:vault-changed") return router.refresh();
      if (d.type === "tapshop:vault-save" && Array.isArray(d.items)) {
        const files = d.items.slice(0, 200).map(vaultFile).filter((f: VaultFile | null): f is VaultFile => !!f);
        if (!files.length && d.items.length) setSaving({ text: `That file is over the ${formatBytes(VAULT_MAX_BYTES)} limit`, done: true, error: true });
        store(files);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "Use in editor": the editor fetches the file by id, so the server still checks it belongs to this account.
  function useInEditor(item: VaultItemView) {
    setView("studio");
    const message = { type: "tapshop:vault-import", version: 1, item: { id: item.id, name: item.name, kind: item.kind, contentType: item.contentType } };
    if (ready.current) frame.current?.contentWindow?.postMessage(message, window.location.origin);
    else pending.current = message;
  }

  return (
    <>
      <iframe
        ref={frame}
        title="MyTapCut video editor"
        src={EDITOR}
        sandbox="allow-scripts allow-same-origin allow-downloads allow-forms allow-modals"
        allow="camera; microphone"
        data-editor-open={view === "studio" ? "" : undefined}
        // Fills the screen under the header exactly (dvh follows the browser's own bars), so the page itself never scrolls.
        className={`h-[calc(100dvh-var(--hdr)-var(--note,0px))] w-full bg-white md:h-[calc(100dvh-var(--hdr)-var(--note,0px)-1rem)] md:rounded-xl md:border md:border-neutral-200 [@media(max-height:520px)]:h-[calc(100dvh-var(--hdr)-var(--note,0px))] [@media(max-height:520px)]:rounded-none [@media(max-height:520px)]:border-0 ${view === "studio" ? "block" : "hidden"}`}
      />
      {view === "vault" && <MediaVault items={items} folders={folders} onBack={() => setView("studio")} onUse={useInEditor} />}
      {leaving && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setLeaving(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="leave-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h2 id="leave-title" className="text-lg font-bold">Leave {leaving.name}?</h2>
            <p className="mt-1 text-sm text-neutral-600">
              It will close and you&apos;ll go to the start page.{leaving.kept && " What you've done so far is kept, so you can open it again and carry on."}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" autoFocus className="btn-secondary" onClick={() => setLeaving(null)}>Stay</button>
              <button type="button" className="btn" onClick={() => goStart(true)}>Leave</button>
            </div>
          </div>
        </div>
      )}
      {saving && (
        <div role="status" data-saving={saving.done ? undefined : ""} className={`fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-xl ${saving.error ? "bg-red-600 text-white" : "bg-neutral-900 text-white"}`}>
          <span className="flex-1">{saving.text}</span>
          {saving.done && !saving.error && view !== "vault" && (
            <button type="button" className="rounded-lg bg-white/20 px-2.5 py-1" onClick={() => { setSaving(null); openVault(); }}>Open</button>
          )}
          {saving.done && <button type="button" aria-label="Dismiss" className="text-lg leading-none opacity-80" onClick={() => setSaving(null)}>×</button>}
        </div>
      )}
    </>
  );
}
