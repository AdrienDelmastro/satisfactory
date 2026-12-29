const POWER_EXPONENT = 1.321929;

export const MIN_CLOCK_SPEED = 1;
export const MAX_CLOCK_SPEED = 250;

export function getGroupPower(
  recipePower: number,
  count: number,
  clockSpeed: number,
) {
  return count * recipePower * (clockSpeed / 100) ** POWER_EXPONENT;
}
