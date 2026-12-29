"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";

export async function login(_error: string | null, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { name } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return "Nom ou mot de passe incorrect";
  }

  await createSession(user.id);
  redirect("/");
}

export async function register(_error: string | null, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const code = String(formData.get("code") ?? "");

  if (!process.env.INVITE_CODE || code !== process.env.INVITE_CODE) {
    return "Code d'invitation incorrect";
  }
  if (!name || name.length > 30) {
    return "Le nom doit faire entre 1 et 30 caractères";
  }
  if (password.length < 8) {
    return "Le mot de passe doit faire au moins 8 caractères";
  }

  let userId: string;
  try {
    const user = await prisma.user.create({
      data: { name, password: await bcrypt.hash(password, 12) },
    });
    userId = user.id;
  } catch (error) {
    // P2002 : valeur unique déjà utilisée
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return "Ce nom est déjà pris";
    }
    throw error;
  }

  await createSession(userId);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
