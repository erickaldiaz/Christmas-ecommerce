import type { ProductMotif } from '../../types/product.ts'

type ProductArtProps = {
  motif: ProductMotif
  label: string
}

export function ProductArt({ motif, label }: ProductArtProps) {
  return (
    <svg viewBox="0 0 320 240" role="img" aria-label={label}>
      <rect width="320" height="240" fill="#f7f1ea" />
      {renderMotif(motif)}
    </svg>
  )
}

function renderMotif(motif: ProductMotif) {
  switch (motif) {
    case 'tree':
      return (
        <>
          <polygon points="160,36 104,118 216,118" fill="#1f5c40" />
          <polygon points="160,78 90,168 230,168" fill="#26724f" />
          <polygon points="160,124 78,210 242,210" fill="#1f5c40" />
          <rect x="148" y="210" width="24" height="18" fill="#8a5a32" />
          <circle cx="132" cy="150" r="6" fill="#c8102e" />
          <circle cx="188" cy="176" r="6" fill="#c4a574" />
        </>
      )
    case 'slim-tree':
      return (
        <>
          <polygon points="160,28 128,110 192,110" fill="#1f5c40" />
          <polygon points="160,78 118,168 202,168" fill="#26724f" />
          <polygon points="160,132 112,214 208,214" fill="#1f5c40" />
          <rect x="152" y="214" width="16" height="14" fill="#8a5a32" />
        </>
      )
    case 'warm-lights':
      return (
        <path
          d="M40 80c40 40 40 40 80 0s40-40 80 0 40 40 80 0 40-40 80 0"
          fill="none"
          stroke="#c4a574"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )
    case 'cool-lights':
      return (
        <path
          d="M36 120c30-36 50-36 80 0s50 36 80 0 50-36 80 0 30 36 48 8"
          fill="none"
          stroke="#d7dde6"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )
    case 'berry-wreath':
      return (
        <>
          <circle cx="160" cy="120" r="62" fill="none" stroke="#1f5c40" strokeWidth="22" />
          <circle cx="118" cy="92" r="6" fill="#c8102e" />
          <circle cx="196" cy="150" r="6" fill="#c8102e" />
          <circle cx="150" cy="176" r="6" fill="#9d0d24" />
        </>
      )
    case 'bow-wreath':
      return (
        <>
          <circle cx="160" cy="128" r="58" fill="none" stroke="#26724f" strokeWidth="20" />
          <path d="M160 78l-28-24h22l6 16 6-16h22z" fill="#c8102e" />
        </>
      )
    case 'baubles':
      return (
        <>
          <circle cx="110" cy="124" r="28" fill="#c8102e" />
          <circle cx="168" cy="108" r="24" fill="#c4a574" />
          <circle cx="214" cy="136" r="30" fill="#9d0d24" />
        </>
      )
    case 'star':
      return (
        <polygon
          points="160,42 176,104 240,104 188,140 208,202 160,164 112,202 132,140 80,104 144,104"
          fill="#c4a574"
        />
      )
    case 'runner':
      return <rect x="46" y="96" width="228" height="48" fill="#f4f4f4" stroke="#c8102e" strokeWidth="8" />
    case 'napkins':
      return (
        <>
          <rect x="78" y="70" width="70" height="70" fill="#c8102e" />
          <rect x="168" y="70" width="70" height="70" fill="#f4f4f4" stroke="#e6e6e6" />
          <rect x="124" y="124" width="70" height="70" fill="#9d0d24" />
        </>
      )
    case 'nativity':
      return (
        <>
          <polygon points="160,48 70,132 250,132" fill="#8a5a32" />
          <rect x="96" y="132" width="128" height="78" fill="#c4a574" />
          <rect x="146" y="156" width="28" height="54" fill="#f7f1ea" />
        </>
      )
    case 'figures':
      return (
        <>
          <circle cx="110" cy="108" r="16" fill="#c4a574" />
          <rect x="96" y="126" width="28" height="54" fill="#1f5c40" />
          <circle cx="160" cy="100" r="16" fill="#f4f4f4" />
          <rect x="146" y="118" width="28" height="62" fill="#c8102e" />
          <circle cx="210" cy="112" r="16" fill="#8a5a32" />
          <rect x="196" y="130" width="28" height="50" fill="#9d0d24" />
        </>
      )
  }
}
