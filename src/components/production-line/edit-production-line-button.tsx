"use client";

import Image from "next/image";
import { type FormEvent, useRef, useState, useTransition } from "react";
import { MdAdd, MdDelete, MdTune } from "react-icons/md";
import { updateProductionLine } from "@/action/production-line";
import { MAX_CLOCK_SPEED, MIN_CLOCK_SPEED, getGroupPower } from "@/lib/power";

type ProductionLine = {
  id: string;
  quantity: number;
  recipeName: string;
  machineName: string;
  imageUrl: string | null;
  power: number; // MW d'une machine à 100 %
  machineGroups: { count: number; clockSpeed: number }[];
};

// Du texte et pas des nombres, pour pouvoir vider un champ pendant la saisie.
type GroupInput = { key: number; count: string; clockSpeed: string };

const inputClass =
  "rounded-lg border-2 border-white/15 bg-primary-dark px-3 py-2 outline-none focus:border-accent";

function format(value: number) {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
}

export function EditProductionLineButton({ line }: { line: ProductionLine }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nextKey = useRef(0);
  const [quantity, setQuantity] = useState("");
  const [groups, setGroups] = useState<GroupInput[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const power = groups.reduce(
    (sum, { count, clockSpeed }) =>
      sum + getGroupPower(line.power, Number(count), Number(clockSpeed)),
    0,
  );

  function toInput(group: { count: number; clockSpeed: number }): GroupInput {
    return {
      key: nextKey.current++,
      count: String(group.count),
      clockSpeed: String(group.clockSpeed),
    };
  }

  // On repart des valeurs enregistrées à chaque ouverture.
  function open() {
    setQuantity(String(line.quantity));
    setGroups(line.machineGroups.map(toInput));
    setError(null);
    dialogRef.current?.showModal();
  }

  function updateGroup(key: number, change: Partial<GroupInput>) {
    setGroups((current) =>
      current.map((group) =>
        group.key === key ? { ...group, ...change } : group,
      ),
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await updateProductionLine(
        line.id,
        Number(quantity),
        groups.map(({ count, clockSpeed }) => ({
          count: Number(count),
          clockSpeed: Number(clockSpeed),
        })),
      );
      setError(result);
      if (!result) dialogRef.current?.close();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Configurer ${line.recipeName}`}
        title="Configurer"
        className="shrink-0 cursor-pointer rounded-lg border-2 border-white/15 p-1.5 text-xl transition-colors hover:border-accent hover:text-accent"
      >
        <MdTune aria-hidden />
      </button>

      <dialog
        ref={dialogRef}
        aria-label={`Configurer ${line.recipeName}`}
        className="m-auto w-full max-w-lg rounded-2xl border-2 border-white/15 bg-primary p-6 font-title text-white backdrop:bg-black/60"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            {line.imageUrl && (
              <Image
                src={line.imageUrl}
                alt=""
                width={44}
                height={44}
                unoptimized
              />
            )}
            <div className="min-w-0">
              <h4 className="text-xl font-bold">{line.recipeName}</h4>
              <p className="text-sm text-slate-400">{line.machineName}</p>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            Quantité voulue par minute
            <input
              type="number"
              min={0}
              step="any"
              required
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={inputClass}
            />
          </label>

          <div className="flex flex-col gap-2">
            <p>Machines</p>

            <ul className="flex max-h-[30vh] flex-col gap-2 overflow-y-auto">
              {groups.map(({ key, count, clockSpeed }) => (
                <li key={key} className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    aria-label="Nombre de machines"
                    value={count}
                    onChange={(event) =>
                      updateGroup(key, { count: event.target.value })
                    }
                    className={`w-20 ${inputClass}`}
                  />
                  <span className="text-slate-400">à</span>
                  <input
                    type="number"
                    min={MIN_CLOCK_SPEED}
                    max={MAX_CLOCK_SPEED}
                    step="any"
                    required
                    aria-label="Vitesse en %"
                    value={clockSpeed}
                    onChange={(event) =>
                      updateGroup(key, { clockSpeed: event.target.value })
                    }
                    className={`w-28 ${inputClass}`}
                  />
                  <span className="text-slate-400">%</span>
                  <span className="min-w-0 flex-1 text-right text-slate-300">
                    {format(
                      getGroupPower(
                        line.power,
                        Number(count),
                        Number(clockSpeed),
                      ),
                    )}{" "}
                    MW
                  </span>
                  <button
                    type="button"
                    aria-label="Supprimer ces machines"
                    onClick={() =>
                      setGroups((current) =>
                        current.filter((group) => group.key !== key),
                      )
                    }
                    className="cursor-pointer p-1.5 text-xl text-slate-400 transition-colors hover:text-red-400"
                  >
                    <MdDelete aria-hidden />
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() =>
                setGroups((current) => [
                  ...current,
                  toInput({ count: 1, clockSpeed: 100 }),
                ])
              }
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/30 bg-white/5 px-4 py-1.5 transition-colors hover:border-accent hover:bg-white/10"
            >
              <MdAdd aria-hidden className="text-xl text-accent" />
              Ajouter des machines
            </button>
          </div>

          <div className="flex justify-between gap-4 border-t border-white/10 pt-4">
            <p>Consommation</p>
            <p className="font-bold">{format(power)} MW</p>
          </div>

          {error && (
            <p role="alert" className="text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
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
              Enregistrer
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
