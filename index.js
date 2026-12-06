/**
 * 细雪冻渐 (Frost & Snow Dust) — Host entry.
 *
 * Everything user-visible — the snowfall canvas, the physically accumulated
 * snow pile, the four-corner hoarfrost, snowballs and snowmen — runs in the
 * browser client bundle (`client.js`). This Host half only exists so the
 * bundle owns a loadable plugin row; it registers no Host service or tool.
 */
export const name = 'dsh-frost-snow'

export function apply() {}
