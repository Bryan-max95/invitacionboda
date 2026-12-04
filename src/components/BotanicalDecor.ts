export function renderCornerBotanicalSvg(position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'): string {
  return `<span class="botanical-corner botanical-corner--${position}" aria-hidden="true"></span>`;
}
export function renderFloralDividerSvg(): string {
  return '<div class="floral-divider"><div class="wedding-monogram wedding-monogram--type" aria-label="Lyndel y Bryan, 8 de enero de 2027"><span>L &amp; B</span><small>08.01.2027</small></div></div>';
}
export function renderArchBotanicalSprigSvg(): string { return ''; }
