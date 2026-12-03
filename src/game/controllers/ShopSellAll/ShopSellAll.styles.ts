interface ShopSellAllStyleNames {
  buttonClass: string;
}

export function getShopSellAllStyles({ buttonClass }: ShopSellAllStyleNames): string {
  return `
    .shop-window nav.tabs { position: relative; }
    .${buttonClass} {
      position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
      padding: 3px 10px; font: 600 12px sans-serif; cursor: pointer;
      color: #e8d9a8; background: #3a2f17; border: 1px solid #8a6d2a; border-radius: 4px;
    }
    .${buttonClass}:hover:not(:disabled) { background: #4d3e1d; }
    .${buttonClass}:disabled { opacity: .45; cursor: default; }
  `;
}
