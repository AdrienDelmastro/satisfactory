import Image from "next/image";
import { HiMiniSquare3Stack3D } from "react-icons/hi2";
import { AddRecipeButton } from "@/components/production-line/add-recipe-button";
import { DeleteProductionLineButton } from "@/components/production-line/delete-production-line-button";
import { EditProductionLineButton } from "@/components/production-line/edit-production-line-button";
import type { FactoryWithDetails } from "@/lib/get-factory";
import { getRecipes } from "@/lib/get-recipes";

export async function FactoryReceips({
  factory,
}: {
  factory: FactoryWithDetails;
}) {
  const usedIds = new Set(factory.productionLines.map((l) => l.recipeId));
  const recipes = (await getRecipes()).filter(({ id }) => !usedIds.has(id));

  return (
    <div className="flex flex-col gap-4 overflow-hidden rounded-2xl border-2 border-white/15 bg-linear-to-b from-white/6 to-white/3 w-full xl:w-1/2 p-4">
      <h4 className="flex items-center gap-3 text-xl font-bold">
        <HiMiniSquare3Stack3D
          aria-hidden
          className="shrink-0 text-2xl text-slate-400"
        />
        Objets produits
      </h4>
      {factory.productionLines.length > 0 && (
        <ul className="divide-y divide-white/10 font-title">
          {factory.productionLines.map(
            ({ id, quantity, recipe, machineGroups }) => {
              const primary = recipe.items.find((i) => i.isPrimary);
              const imageUrl = primary?.item.imageUrl ?? null;
              return (
                <li key={id} className="flex items-center gap-4 py-2">
                  {imageUrl && (
                    <Image
                      src={imageUrl}
                      alt=""
                      width={36}
                      height={36}
                      unoptimized
                    />
                  )}
                  <span className="min-w-0 flex-1">{recipe.name}</span>
                  <span className="text-slate-300">
                    {quantity.toLocaleString("fr-FR")} / min
                  </span>
                  <EditProductionLineButton
                    line={{
                      id,
                      quantity,
                      recipeName: recipe.name,
                      machineName: recipe.machine.name,
                      imageUrl,
                      power: recipe.power,
                      machineGroups: machineGroups.map(
                        ({ count, clockSpeed }) => ({ count, clockSpeed }),
                      ),
                    }}
                  />
                  <DeleteProductionLineButton
                    id={id}
                    recipeName={recipe.name}
                  />
                </li>
              );
            },
          )}
        </ul>
      )}
      <AddRecipeButton factoryId={factory.id} recipes={recipes} />
    </div>
  );
}
