"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { MAX_CLOCK_SPEED, MIN_CLOCK_SPEED } from "@/lib/power";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const MAX_QUANTITY = 1_000_000;
const MAX_MACHINES = 10_000;
const MAX_GROUPS = 50;

const QUANTITY_ERROR = "La quantité doit être un nombre supérieur à 0";

// Les types ne protègent pas ici : le navigateur peut envoyer n'importe quoi.
function isValidQuantity(quantity: unknown) {
  return (
    typeof quantity === "number" && quantity > 0 && quantity <= MAX_QUANTITY
  );
}

// Refait les pages qui affichent la production de cette usine.
function revalidateFactory(factoryId: number) {
  revalidatePath("/");
  revalidatePath(`/usines/${factoryId}`);
}

// Ajoute une recette à une usine. Renvoie un message d'erreur, ou null si c'est bon.
export async function addProductionLine(
  factoryId: number,
  recipeId: string,
  quantity: number,
) {
  await requireUser();

  if (!Number.isInteger(factoryId) || typeof recipeId !== "string") {
    return "Recette ou usine invalide";
  }
  if (!isValidQuantity(quantity)) return QUANTITY_ERROR;

  try {
    await prisma.productionLine.create({
      data: { factoryId, recipeId, quantity },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // P2002 : valeur unique déjà utilisée
      if (error.code === "P2002") return "Cette recette est déjà dans l'usine";
      // P2003 : l'usine ou la recette n'existe plus
      if (error.code === "P2003") return "Usine ou recette introuvable";
    }
    throw error;
  }

  revalidateFactory(factoryId);
  return null;
}

// Change la quantité voulue et remplace toutes les machines de la ligne.
export async function updateProductionLine(
  id: string,
  quantity: number,
  machineGroups: { count: number; clockSpeed: number }[],
) {
  await requireUser();

  if (typeof id !== "string") return "Recette invalide";
  if (!isValidQuantity(quantity)) return QUANTITY_ERROR;
  if (!Array.isArray(machineGroups) || machineGroups.length > MAX_GROUPS) {
    return `Pas plus de ${MAX_GROUPS} lignes de machines`;
  }
  for (const group of machineGroups) {
    const count = group?.count;
    const clockSpeed = group?.clockSpeed;
    if (!Number.isInteger(count) || count < 1 || count > MAX_MACHINES) {
      return `Le nombre de machines doit être un entier entre 1 et ${MAX_MACHINES}`;
    }
    if (
      typeof clockSpeed !== "number" ||
      !(clockSpeed >= MIN_CLOCK_SPEED && clockSpeed <= MAX_CLOCK_SPEED)
    ) {
      return `La vitesse doit être entre ${MIN_CLOCK_SPEED} et ${MAX_CLOCK_SPEED} %`;
    }
  }

  let factoryId: number;
  try {
    // Un seul update : Prisma fait tout dans une transaction, ou rien.
    const line = await prisma.productionLine.update({
      where: { id },
      data: {
        quantity,
        machineGroups: {
          deleteMany: {},
          create: machineGroups.map(({ count, clockSpeed }) => ({
            count,
            clockSpeed,
          })),
        },
      },
      select: { factoryId: true },
    });
    factoryId = line.factoryId;
  } catch (error) {
    // P2025 : la ligne n'existe plus
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return "Cette recette n'est plus dans l'usine";
    }
    throw error;
  }

  revalidateFactory(factoryId);
  return null;
}

// Retire la recette de l'usine, avec ses machines.
export async function deleteProductionLine(id: string) {
  await requireUser();
  if (typeof id !== "string") return "Recette invalide";

  const line = await prisma.productionLine.findUnique({
    where: { id },
    select: { factoryId: true },
  });
  if (!line) return null; // déjà retirée par quelqu'un

  // deleteMany : pas d'erreur si elle vient juste d'être retirée.
  await prisma.productionLine.deleteMany({ where: { id } });

  revalidateFactory(line.factoryId);
  return null;
}
