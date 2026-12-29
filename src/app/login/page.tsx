"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/action/auth";

const inputClass = "rounded border border-zinc-500 bg-transparent px-3 py-2";

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(login, null);

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <form action={formAction} className="flex w-full max-w-xs flex-col gap-4">
        <h1 className="text-2xl font-semibold">Connexion</h1>
        <label className="flex flex-col gap-1">
          Nom
          <input
            name="name"
            autoComplete="username"
            required
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          Mot de passe
          <input
            name="password"
            type="password"
            autoComplete="current-password"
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
          {pending ? "Connexion…" : "Se connecter"}
        </button>
        <Link href="/register" className="text-center underline">
          Créer un compte
        </Link>
      </form>
    </main>
  );
}
