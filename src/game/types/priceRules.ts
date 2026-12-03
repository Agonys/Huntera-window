export interface PriceRule {
  id: string;
  /** null = from 0, and also items without a price. */
  min: number | null;
  /** null = no limit. */
  max: number | null;
  color: string;
}

export interface AlertSettings {
  enabled: boolean;
  /** The rule whose minimum is the threshold; null = custom threshold. */
  ruleId: string | null;
  threshold: number | null;
  durationMs: number;
}

export interface WindowPosition {
  left: number;
  top: number;
}

export interface PriceState {
  rules: PriceRule[];
  alert: AlertSettings;
  open: boolean;
  pos: WindowPosition | null;
}
