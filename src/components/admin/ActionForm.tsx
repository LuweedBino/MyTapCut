"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { FormState } from "@/app/actions/auth";
import { Note } from "@/components/AccountForms";
import { Submit } from "@/components/Submit";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/** A form with its button and the answer from the server. `clear` empties it once it worked. */
export function ActionForm({ action, button, pending, look = "btn", clear, className = "space-y-3", children }: { action: Action; button: string; pending?: string; look?: string; clear?: boolean; className?: string; children?: ReactNode }) {
  const [state, run] = useActionState<FormState, FormData>(action, undefined);
  return (
    // React resets a form after its action; Kept puts back what was typed.
    <Kept state={state} run={run} clear={clear} className={className}>
      {children}
      <Note state={state} />
      <Submit className={look} pendingText={pending}>{button}</Submit>
    </Kept>
  );
}

function Kept({ state, run, clear, className, children }: { state: FormState; run: (form: FormData) => void; clear?: boolean; className: string; children: ReactNode }) {
  const form = useRef<HTMLFormElement>(null);
  const typed = useRef<FormData | null>(null);
  useEffect(() => {
    if (!form.current || !typed.current || (state?.ok && clear)) return;
    for (const el of form.current.elements) {
      if (!(el instanceof HTMLInputElement) || !el.name || el.type === "hidden") continue;
      if (el.type === "checkbox") el.checked = typed.current.has(el.name);
      else el.value = String(typed.current.get(el.name) ?? "");
    }
  }, [state, clear]);
  return (
    <form
      ref={form}
      className={className}
      action={(data) => {
        typed.current = data;
        run(data);
      }}
    >
      {children}
    </form>
  );
}

/** A button that asks "are you sure?" in a pop-up before it does anything. */
export function AskFirst({ label, look = "btn-secondary", title, text, ...form }: { label: string; look?: string; title: string; text: string } & Parameters<typeof ActionForm>[0]) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={look} onClick={() => box.current?.showModal()}>{label}</button>
      <dialog
        ref={box}
        aria-label={title}
        onClick={(e) => e.target === box.current && box.current.close()}
        className="neu-pop m-auto w-[calc(100%-2rem)] max-w-sm rounded-[30px] p-0 text-(--ink) backdrop:bg-[var(--veil,#3b1a248c)]"
      >
        <div className="p-6">
          <h2 className="text-xl font-black">{title}</h2>
          <p className="mb-4 mt-1 text-sm text-neutral-600">{text}</p>
          <ActionForm {...form} className="flex flex-col gap-3" />
          <button type="button" className="btn-secondary mt-3 w-full" onClick={() => box.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
