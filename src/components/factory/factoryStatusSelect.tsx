"use client";

import { type ChangeEvent, useOptimistic, useTransition } from "react";
import { MdExpandMore } from "react-icons/md";
import { updateFactoryStatus } from "@/action/factory";
import type { FactoryStatus } from "@/generated/prisma/enums";
import { FACTORY_STATUS_CLASSES, FACTORY_STATUS_LABELS } from "@/lib/factory";

export function FactoryStatusSelect({
  id,
  status,
}: {
  id: number;
  status: FactoryStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [shownStatus, setShownStatus] = useOptimistic(status);

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const newStatus = event.target.value as FactoryStatus;
    startTransition(async () => {
      setShownStatus(newStatus);
      await updateFactoryStatus(id, newStatus);
    });
  }

  return (
    <div
      className={`relative rounded-xl ${FACTORY_STATUS_CLASSES[shownStatus]}`}
    >
      <select
        value={shownStatus}
        onChange={handleChange}
        disabled={pending}
        aria-label="Statut de l'usine"
        className="cursor-pointer appearance-none rounded-xl border-2 border-white/15 py-2 pr-10 pl-4 font-title font-medium outline-none focus-visible:border-accent"
      >
        {Object.entries(FACTORY_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value} className="bg-primary text-white">
            {label}
          </option>
        ))}
      </select>
      <MdExpandMore
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xl"
      />
    </div>
  );
}
