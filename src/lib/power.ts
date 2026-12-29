// Dans le jeu, la consommation augmente plus vite que la vitesse de la machine.
const POWER_EXPONENT = 1.321929;

// Limites de vitesse d'une machine dans le jeu, en %.
export const MIN_CLOCK_SPEED = 1;
export const MAX_CLOCK_SPEED = 250;

// Consommation en MW d'un groupe de machines. clockSpeed est en %.
export function getGroupPower(
  recipePower: number,
  count: number,
  clockSpeed: number,
) {
  return count * recipePower * (clockSpeed / 100) ** POWER_EXPONENT;
}
