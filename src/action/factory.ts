"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { FactoryStatus } from "@/generated/prisma/enums";
import { notifyChange } from "@/lib/events";
import { FACTORY_DESCRIPTION_MAX, FACTORY_NAME_MAX } from "@/lib/factory";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function createFactory(formData: FormData) {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const status = Object.values(FactoryStatus).find(
    (value) => value === formData.get("status"),
  );

  if (!name || name.length > FACTORY_NAME_MAX) {
    return `Le nom doit faire entre 1 et ${FACTORY_NAME_MAX} caractères`;
  }
  const normalized = description.replaceAll("\r\n", "\n");
  if (normalized.length > FACTORY_DESCRIPTION_MAX) {
    return `La description doit faire au plus ${FACTORY_DESCRIPTION_MAX} caractères`;
  }
  if (!status) {
    return "Statut invalide";
  }

  const { id } = await prisma.factory.create({
    data: {
      name,
      description: normalized || null,
      status,
      managerId: user.id,
    },
  });

  revalidatePath("/");
  revalidatePath("/usines");
  revalidatePath(`/usines/${id}`);
  after(notifyChange);
  return null;
}

export async function updateFactoryStatus(id: number, status: FactoryStatus) {
  await requireUser();
  if (!Number.isInteger(id) || !Object.values(FactoryStatus).includes(status)) {
    return;
  }

  await prisma.factory.updateMany({ where: { id }, data: { status } });

  revalidatePath("/");
  revalidatePath("/usines");
  revalidatePath(`/usines/${id}`);
  after(notifyChange);
}

export async function deleteFactory(id: number) {
  await requireUser();
  if (!Number.isInteger(id)) return;

  await prisma.factory.deleteMany({ where: { id } });

  revalidatePath("/");
  revalidatePath("/usines");
  revalidatePath(`/usines/${id}`);
  after(notifyChange);
  redirect("/usines");
}
