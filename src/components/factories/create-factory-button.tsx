"use client";

import { type FormEvent, useRef, useState, useTransition } from "react";
import { MdAdd } from "react-icons/md";
import { createFactory } from "@/action/factory";
import {
  FACTORY_DESCRIPTION_MAX,
  FACTORY_NAME_MAX,
  FACTORY_STATUS_LABELS,
} from "@/lib/factory";

const inputClass =
  "rounded-lg border-2 border-white/15 bg-primary-dark px-3 py-2 outline-none focus:border-accent";

export function CreateFactoryButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    startTransition(async () => {
      const result = await createFactory(new FormData(form));
      setError(result);
      if (!result) {
        form.reset();
        dialogRef.current?.close();
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 py-2.5 font-title font-medium text-black transition-colors hover:bg-accent/85"
      >
        <MdAdd aria-hidden className="text-2xl" />
        Nouvelle usine
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="create-factory-title"
        className="m-auto w-full max-w-md rounded-2xl border-2 border-white/15 bg-primary p-6 font-title text-white backdrop:bg-black/60"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h4 id="create-factory-title" className="text-xl font-bold">
            Nouvelle usine
          </h4>
          <label className="flex flex-col gap-1">
            Nom
            <input
              name="name"
              required
              maxLength={FACTORY_NAME_MAX}
              autoComplete="off"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1">
            Description (facultative)
            <textarea
              name="description"
              rows={3}
              maxLength={FACTORY_DESCRIPTION_MAX}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1">
            Statut
            <select name="status" className={inputClass}>
              {Object.entries(FACTORY_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {error && (
            <p role="alert" className="text-red-400">
              {error}
            </p>
          )}
          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="cursor-pointer rounded-xl border-2 border-white/15 px-5 py-2 transition-colors hover:bg-white/5"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={pending}
              className="cursor-pointer rounded-xl bg-accent px-5 py-2 font-medium text-black transition-colors hover:bg-accent/85 disabled:opacity-50"
            >
              {pending ? "Création…" : "Créer"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
