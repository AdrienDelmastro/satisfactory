import type { FactoryStatus } from "@/generated/prisma/enums";

export const FACTORY_NAME_MAX = 50;
export const FACTORY_DESCRIPTION_MAX = 500;

export const FACTORY_STATUS_LABELS: Record<FactoryStatus, string> = {
  UNDER_CONSTRUCTION: "En construction",
  RUNNING: "En fonctionnement",
  MAINTENANCE: "En maintenance",
};

export const FACTORY_STATUS_CLASSES: Record<FactoryStatus, string> = {
  UNDER_CONSTRUCTION: "bg-amber-400/20 text-amber-300",
  RUNNING: "bg-green-400/20 text-green-300",
  MAINTENANCE: "bg-red-400/20 text-red-300",
};
