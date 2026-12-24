// One drawn emblem per competition and per benefit (64 x 64, stroke only). Class "a" marks the red accent strokes.
const I = {
  empresario: '<path d="M10 52h44M16 52V38h10v14M27 52V28h10v24M38 52V18h10v34"/><path class="a" d="M12 26l13-9 9 5 17-14M42 8h9v9"/>',
  million: '<path d="M8 40c0-13 9-22 24-22s24 9 24 22-9 16-24 16S8 53 8 40zM24 18l-6-11h28l-6 11"/><path class="a" d="M25 29h14M25 35h14M27 29c9 0 9 11 0 11h-2l11 10"/>',
  knight: '<path d="M18 56h30M21 50h24M22 50c0-12 10-14 10-23l-9 5-7-5c2-9 8-15 18-15V6c12 6 16 24 11 44"/><path class="a" d="M31 19h.1M44 18c3 8 3 18 1 26"/>',
  invest: '<circle cx="27" cy="27" r="19"/><path d="M41 41l15 15"/><path class="a" d="M18 22v12M18 25h.1M27 17v18M36 21v10M15 25h6v6h-6zM24 20h6v10h-6zM33 24h6v5h-6z"/>',
  ai: '<rect x="16" y="16" width="32" height="32" rx="3"/><path d="M24 16V7M32 16V7M40 16V7M24 57v-9M32 57v-9M40 57v-9M16 24H7M16 32H7M16 40H7M57 24h-9M57 32h-9M57 40h-9"/><path class="a" d="M24 40l5-16h2l5 16M26 35h8M41 24v16"/>',
  supply: '<path d="M4 44V18h32v26M36 27h12l9 10v7h-5M20 44h20M4 44h4"/><circle cx="14" cy="46" r="6"/><circle cx="46" cy="46" r="6"/><path class="a" d="M11 26h17M22 20l6 6-6 6"/>',
  lab: '<path d="M25 7h14M28 7v18L11 50c-2 4 0 7 4 7h34c4 0 6-3 4-7L36 25V7"/><path class="a" d="M19 40h26M26 48h.1M35 46h.1M33 33h.1"/>',
  more: '<path d="M32 10v44M10 32h44"/><path class="a" d="M10 18v-8h8M46 10h8v8M54 46v8h-8M18 54h-8v-8"/>',
  bridge: '<path d="M4 44h56M18 54V14M46 54V14M4 34c8-2 12-10 14-20 4 24 24 24 28 0 2 10 6 18 14 20"/><path class="a" d="M25 44V30M32 44V32M39 44V30"/>',
  podium: '<path d="M16 28h32l-4 12H20zM26 40l-2 16h16l-2-16"/><path class="a" d="M32 28V16M28 8h8v8h-8zM12 14c-3 4-3 8 0 12M52 14c3 4 3 8 0 12"/>',
  rocket: '<path d="M32 5c10 8 13 20 10 36H22C19 25 22 13 32 5zM22 30l-9 9v11l9-6M42 30l9 9v11l-9-6"/><path class="a" d="M27 48c0 6 2 8 5 11 3-3 5-5 5-11M28 23a4 4 0 1 0 8 0 4 4 0 1 0-8 0"/>',
  hands: '<path d="M4 20l12-4 14 5 6-3 12 2 12-4M4 42h8l15 11c3 2 6 0 6-3 3 2 7 0 6-4 4 1 6-2 5-5 3 0 5-3 3-6L36 24"/><path class="a" d="M36 24l-10 9c-4 2-7-2-5-5l9-7M47 35l13 5"/>',
  trophy: '<path d="M18 8h28v14c0 10-5 17-14 17s-14-7-14-17zM32 39v9M22 56h20M25 48h14v8H25z"/><path class="a" d="M18 13H7c0 11 4 16 12 17M46 13h11c0 11-4 16-12 17M32 15v14M27 19l5-4"/>',
  bulb: '<path d="M22 42c0-6-8-9-8-20a18 18 0 0 1 36 0c0 11-8 14-8 20zM24 49h16M27 56h10"/><path class="a" d="M26 24l6 6 6-6M32 30v12"/>'
};
export const emblem = (n) => `<svg class="em" viewBox="0 0 64 64" aria-hidden="true">${(I[n] || I.more).replace(/<(path|circle|rect) /g, '<$1 pathLength="1" ')}</svg>`;
