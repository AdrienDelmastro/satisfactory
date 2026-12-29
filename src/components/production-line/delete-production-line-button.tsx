"use client";

import { useTransition } from "react";
import { MdDelete } from "react-icons/md";
import { deleteProductionLine } from "@/action/production-line";

export function DeleteProductionLineButton({
  id,
  recipeName,
}: {
  id: string;
  recipeName: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(`Retirer « ${recipeName} » de l'usine ?`)) return;
    startTransition(async () => {
      await deleteProductionLine(id);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={`Retirer ${recipeName}`}
      title="Retirer"
      className="shrink-0 cursor-pointer rounded-lg border-2 border-white/15 p-1.5 text-xl transition-colors hover:border-red-400 hover:text-red-400 disabled:opacity-50"
    >
      <MdDelete aria-hidden />
    </button>
  );
}
