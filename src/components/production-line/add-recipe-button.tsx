"use client";

import Image from "next/image";
import { type FormEvent, useRef, useState, useTransition } from "react";
import { MdAdd } from "react-icons/md";
import { addProductionLine } from "@/action/production-line";
import type { RecipeOption } from "@/lib/get-recipes";

// Pour que "beton" trouve "Béton".
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll("œ", "oe")
    .replaceAll("’", "'");
}

export function AddRecipeButton({
  factoryId,
  recipes,
}: {
  factoryId: number;
  recipes: RecipeOption[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<RecipeOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Chaque mot doit être dans le nom, peu importe l'ordre.
  const words = normalize(search).split(/\s+/);
  const results = recipes.filter(({ name }) => {
    const normalizedName = normalize(name);
    return words.every((word) => normalizedName.includes(word));
  });

  // Au survol du bouton, pour que les images soient là quand la modale s'ouvre.
  function preloadImages() {
    const urls = new Set(recipes.map(({ imageUrl }) => imageUrl));
    for (const url of urls) {
      if (url) new window.Image().src = url;
    }
  }

  function open() {
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  function select(recipe: RecipeOption | null) {
    setSelected(recipe);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const quantity = Number(new FormData(event.currentTarget).get("quantity"));

    startTransition(async () => {
      const result = await addProductionLine(factoryId, selected.id, quantity);
      setError(result);
      if (!result) dialogRef.current?.close();
    });
  }

  // Appelé aussi quand on ferme avec Échap.
  function handleClose() {
    setIsOpen(false);
    setSearch("");
    select(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        onPointerEnter={preloadImages}
        onFocus={preloadImages}
        className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-white/30 bg-white/5 px-4 py-2 font-title transition-colors hover:border-accent hover:bg-white/10"
      >
        <MdAdd aria-hidden className="text-2xl text-accent" />
        Ajouter une recette
      </button>

      <dialog
        ref={dialogRef}
        onClose={handleClose}
        aria-labelledby="add-recipe-title"
        className="m-auto w-full max-w-lg rounded-2xl border-2 border-white/15 bg-primary p-6 font-title text-white backdrop:bg-black/60"
      >
        {selected ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <h4 id="add-recipe-title" className="text-xl font-bold">
              Ajouter une recette
            </h4>
            <RecipeLabel recipe={selected} />
            <label className="flex flex-col gap-1">
              Quantité voulue par minute
              <input
                name="quantity"
                type="number"
                min={0}
                step="any"
                required
                autoFocus
                defaultValue={selected.rate}
                onFocus={(event) => event.target.select()}
                className="rounded-lg border-2 border-white/15 bg-primary-dark px-3 py-2 outline-none focus:border-accent"
              />
              <span className="text-sm text-slate-400">
                Une machine à 100 % en produit{" "}
                {selected.rate.toLocaleString("fr-FR")} / min
              </span>
            </label>
            {error && (
              <p role="alert" className="text-red-400">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => select(null)}
                className="cursor-pointer rounded-xl border-2 border-white/15 px-5 py-2 transition-colors hover:bg-white/5"
              >
                Retour
              </button>
              <button
                type="submit"
                disabled={pending}
                className="cursor-pointer rounded-xl bg-accent px-5 py-2 font-medium text-black transition-colors hover:bg-accent/85 disabled:opacity-50"
              >
                {pending ? "Ajout…" : "Ajouter"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <h4 id="add-recipe-title" className="text-xl font-bold">
              Ajouter une recette
            </h4>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher une recette…"
              aria-label="Rechercher une recette"
              autoComplete="off"
              className="rounded-lg border-2 border-white/15 bg-primary-dark px-3 py-2 outline-none focus:border-accent"
            />
            <div className="h-96 max-h-[50vh] overflow-y-auto">
              {isOpen && results.length === 0 && (
                <p className="py-2 text-slate-400">Aucune recette trouvée</p>
              )}
              {isOpen && results.length > 0 && (
                <ul className="divide-y divide-white/10">
                  {results.map((recipe) => (
                    <li key={recipe.id}>
                      <button
                        type="button"
                        onClick={() => select(recipe)}
                        className="w-full cursor-pointer rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/10"
                      >
                        <RecipeLabel recipe={recipe} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="cursor-pointer self-end rounded-xl border-2 border-white/15 px-5 py-2 transition-colors hover:bg-white/5"
            >
              Fermer
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}

function RecipeLabel({ recipe }: { recipe: RecipeOption }) {
  return (
    <span className="flex items-center gap-4">
      {recipe.imageUrl && (
        <Image
          src={recipe.imageUrl}
          alt=""
          width={36}
          height={36}
          loading="eager"
          unoptimized
        />
      )}
      <span className="min-w-0">
        <span className="block">{recipe.name}</span>
        <span className="block text-sm text-slate-400">
          {recipe.machineName}
        </span>
      </span>
    </span>
  );
}
