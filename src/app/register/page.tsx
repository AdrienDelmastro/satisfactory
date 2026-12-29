"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/action/auth";

const inputClass = "rounded border border-zinc-500 bg-transparent px-3 py-2";

export default function RegisterPage() {
  const [error, formAction, pending] = useActionState(register, null);

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <form action={formAction} className="flex w-full max-w-xs flex-col gap-4">
        <h1 className="text-2xl font-semibold">Inscription</h1>
        <label className="flex flex-col gap-1">
          Nom
          <input
            name="name"
            autoComplete="username"
            maxLength={30}
            required
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          Mot de passe (8 caractères minimum)
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          Code d&apos;invitation
          <input
            name="code"
            autoComplete="off"
            required
            className={inputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-red-500">
            {error}
          </p>
        )}
        <button
          disabled={pending}
          className="rounded bg-orange-500 px-3 py-2 font-medium text-black disabled:opacity-50"
        >
          {pending ? "Création…" : "Créer mon compte"}
        </button>
        <Link href="/login" className="text-center underline">
          J&apos;ai déjà un compte
        </Link>
      </form>
    </main>
  );
}
