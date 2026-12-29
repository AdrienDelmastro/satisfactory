"use client";

import { useTransition } from "react";
import { MdDelete } from "react-icons/md";
import { deleteFactory } from "@/action/factory";

export function DeleteFactoryButton({
  id,
  name,
}: {
  id: number;
  name: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    const message = `Supprimer l'usine « ${name} » ? Ses recettes et ses machines seront supprimées aussi.`;
    if (!window.confirm(message)) return;
    startTransition(async () => {
      await deleteFactory(id);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-white/15 px-4 py-2 font-title font-medium transition-colors hover:border-red-400 hover:bg-red-400/10 hover:text-red-400 disabled:opacity-50"
    >
      <MdDelete aria-hidden className="text-xl" />
      {pending ? "Suppression…" : "Supprimer"}
    </button>
  );
}
