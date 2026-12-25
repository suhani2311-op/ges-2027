// One drawn emblem per competition (64 x 64, stroke only). Class "a" marks the red accent strokes.
const I = {
  empresario: '<path d="M10 52h44M16 52V38h10v14M27 52V28h10v24M38 52V18h10v34"/><path class="a" d="M12 26l13-9 9 5 17-14M42 8h9v9"/>',
  million: '<path d="M8 40c0-13 9-22 24-22s24 9 24 22-9 16-24 16S8 53 8 40zM24 18l-6-11h28l-6 11"/><path class="a" d="M25 29h14M25 35h14M27 29c9 0 9 11 0 11h-2l11 10"/>',
  knight: '<path d="M18 56h30M21 50h24M22 50c0-12 10-14 10-23l-9 5-7-5c2-9 8-15 18-15V6c12 6 16 24 11 44"/><path class="a" d="M31 19h.1M44 18c3 8 3 18 1 26"/>',
  invest: '<circle cx="27" cy="27" r="19"/><path d="M41 41l15 15"/><path class="a" d="M18 22v12M18 25h.1M27 17v18M36 21v10M15 25h6v6h-6zM24 20h6v10h-6zM33 24h6v5h-6z"/>',
  ai: '<rect x="16" y="16" width="32" height="32" rx="3"/><path d="M24 16V7M32 16V7M40 16V7M24 57v-9M32 57v-9M40 57v-9M16 24H7M16 32H7M16 40H7M57 24h-9M57 32h-9M57 40h-9"/><path class="a" d="M24 40l5-16h2l5 16M26 35h8M41 24v16"/>',
  supply: '<path d="M4 44V18h32v26M36 27h12l9 10v7h-5M20 44h20M4 44h4"/><circle cx="14" cy="46" r="6"/><circle cx="46" cy="46" r="6"/><path class="a" d="M11 26h17M22 20l6 6-6 6"/>',
  lab: '<path d="M25 7h14M28 7v18L11 50c-2 4 0 7 4 7h34c4 0 6-3 4-7L36 25V7"/><path class="a" d="M19 40h26M26 48h.1M35 46h.1M33 33h.1"/>',
  more: '<path d="M32 10v44M10 32h44"/><path class="a" d="M10 18v-8h8M46 10h8v8M54 46v8h-8M18 54h-8v-8"/>'
};
export const emblem = (n) => `<svg class="em" viewBox="0 0 64 64" aria-hidden="true">${(I[n] || I.more).replace(/<(path|circle|rect) /g, '<$1 pathLength="1" ')}</svg>`;
