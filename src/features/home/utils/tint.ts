import { withAlpha } from '@/constants/colors';
import { TINT_ALPHA } from '@/features/home/constants/home-glass.constants';

/** Fill + border for an icon tile tinted from one accent color. */
export function tintTile(color: string): { backgroundColor: string; borderColor: string } {
  return {
    backgroundColor: withAlpha(color, TINT_ALPHA.fill),
    borderColor: withAlpha(color, TINT_ALPHA.border),
  };
}
