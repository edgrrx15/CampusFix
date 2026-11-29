/** Botones premium: píldora de 48px, sin borde, resorte al presionar. */
const base =
  'btn-shine inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-medium whitespace-nowrap transition-[scale,background-color,color,box-shadow,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-60'

export const btnPrimary = `${base} bg-[var(--btn-bg)] text-[var(--btn-fg)] shadow-[0_8px_20px_-8px_rgb(13_17_23/0.55)] hover:shadow-[0_14px_28px_-10px_rgb(31_97_141/0.65)]`
export const btnSecondary = `${base} bg-[var(--soft)] text-ink hover:bg-[var(--soft-hover)]`

/** Trazo 1.5px junto a texto regular. */
export const icon = { strokeWidth: 1.5, 'aria-hidden': true }
