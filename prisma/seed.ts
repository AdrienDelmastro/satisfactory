// Remplit Item, Machine, Recipe et RecipeItem depuis src/data/game.json.
// Usage : npx prisma db seed
// Relançable sans risque : les usines et leurs lignes de production ne sont pas modifiées.
import "dotenv/config";
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { Direction, ItemType } from "../src/generated/prisma/client";
import { prisma } from "../src/lib/prisma";

type Flow = { item: string; rate: number };

type GameData = {
  gameVersion: string;
  items: Record<
    string,
    { name: string; imageUrl: string; kind: "raw" | "ingot" | "product" }
  >;
  machines: Record<string, { name: string; imageUrl: string }>;
  recipes: {
    id: string;
    name: string;
    alternate: boolean;
    machine: string;
    power: number;
    inputs: Flow[];
    outputs: Flow[];
  }[];
};

const ITEM_TYPES = {
  raw: ItemType.RAW,
  ingot: ItemType.INGOT,
  product: ItemType.PRODUCT,
};

const game: GameData = JSON.parse(
  readFileSync(new URL("../src/data/game.json", import.meta.url), "utf8"),
);

const items = Object.entries(game.items).map(([id, item]) => ({
  id,
  name: item.name,
  imageUrl: item.imageUrl,
  type: ITEM_TYPES[item.kind],
}));

const machines = Object.entries(game.machines).map(([id, machine]) => ({
  id,
  name: machine.name,
  imageUrl: machine.imageUrl,
}));

const recipes = game.recipes.map((recipe) => ({
  id: recipe.id,
  name: recipe.name,
  isAlternate: recipe.alternate,
  machineId: recipe.machine,
  power: recipe.power,
}));
const recipeIds = recipes.map(({ id }) => id);

const recipeItems = game.recipes.flatMap((recipe) => [
  ...recipe.inputs.map((flow) => ({
    recipeId: recipe.id,
    itemId: flow.item,
    direction: Direction.INPUT,
    quantity: flow.rate,
    isPrimary: false,
  })),
  // La première sortie est toujours le produit principal de la recette.
  ...recipe.outputs.map((flow, index) => ({
    recipeId: recipe.id,
    itemId: flow.item,
    direction: Direction.OUTPUT,
    quantity: flow.rate,
    isPrimary: index === 0,
  })),
]);

async function main() {
  await prisma.$transaction(
    async (tx) => {
      await tx.item.createMany({ data: items, skipDuplicates: true });
      const existingItems = new Map(
        (await tx.item.findMany()).map((item) => [item.id, item]),
      );
      for (const { id, ...data } of items) {
        const existing = existingItems.get(id);
        if (
          existing?.name !== data.name ||
          existing.imageUrl !== data.imageUrl ||
          existing.type !== data.type
        ) {
          await tx.item.update({ where: { id }, data });
        }
      }

      for (const { id, ...data } of machines) {
        await tx.machine.upsert({
          where: { id },
          create: { id, ...data },
          update: data,
        });
      }

      await tx.recipe.createMany({ data: recipes, skipDuplicates: true });
      const existingRecipes = new Map(
        (await tx.recipe.findMany()).map((recipe) => [recipe.id, recipe]),
      );
      for (const { id, ...data } of recipes) {
        const existing = existingRecipes.get(id);
        if (
          existing?.name !== data.name ||
          existing.isAlternate !== data.isAlternate ||
          existing.machineId !== data.machineId ||
          existing.power !== data.power
        ) {
          await tx.recipe.update({ where: { id }, data });
        }
      }

      await tx.recipeItem.deleteMany({
        where: { recipeId: { in: recipeIds } },
      });
      await tx.recipeItem.createMany({ data: recipeItems });
    },
    { timeout: 30_000 },
  );

  // Si Marco existe déjà, son mot de passe n'est pas réinitialisé.
  await prisma.user.upsert({
    where: { name: "Marco" },
    create: { name: "Marco", password: await bcrypt.hash("test123", 12) },
    update: {},
  });

  console.log(
    `Satisfactory ${game.gameVersion} : ${items.length} objets, ` +
      `${machines.length} machines, ${recipes.length} recettes, ${recipeItems.length} associations.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
