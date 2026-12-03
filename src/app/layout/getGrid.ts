import { GRID_LAYOUTS } from '../../config/ui';
import type { Grid } from '../../shared/types';
import { settings } from '../services';

export function getGrid(): Grid {
  return GRID_LAYOUTS[settings.values.layout];
}
