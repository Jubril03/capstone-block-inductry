import type { ProductCategory } from '../data/catalog';

interface DiagramProps {
  className?: string;
  dark?: boolean;
  label?: string;
}

export function HeroMasonryWall({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 330"
      className={className}
      role="img"
      aria-label="Architectural elevation of staggered sandcrete block courses topped by Capstone blue course"
    >
      <defs>
        <linearGradient id="concreteLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAFAF8" />
          <stop offset="100%" stopColor="#E6E2D9" />
        </linearGradient>
        <linearGradient id="concreteMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EFECE5" />
          <stop offset="100%" stopColor="#DAD5CA" />
        </linearGradient>
        <linearGradient id="capstoneBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B5EA8" />
          <stop offset="100%" stopColor="#113F73" />
        </linearGradient>
      </defs>

      {/* Plinth foundation shadow */}
      <rect x="28" y="294" width="364" height="12" fill="#0A1C2E" opacity="0.12" />
      <rect x="24" y="286" width="372" height="10" fill="#0A1C2E" />

      {/* Course 1 (bottom) - 3 full blocks */}
      <g>
        <rect x="34" y="230" width="112" height="50" fill="url(#concreteMid)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="154" y="230" width="112" height="50" fill="url(#concreteLight)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="274" y="230" width="112" height="50" fill="url(#concreteMid)" stroke="#0A1C2E" strokeWidth="1.75" />
      </g>

      {/* Course 2 (running bond offset) */}
      <g>
        <rect x="34" y="174" width="52" height="50" fill="url(#concreteLight)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="94" y="174" width="112" height="50" fill="url(#concreteMid)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="214" y="174" width="112" height="50" fill="url(#concreteLight)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="334" y="174" width="52" height="50" fill="url(#concreteMid)" stroke="#0A1C2E" strokeWidth="1.75" />
      </g>

      {/* Course 3 */}
      <g>
        <rect x="34" y="118" width="112" height="50" fill="url(#concreteMid)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="154" y="118" width="112" height="50" fill="url(#concreteLight)" stroke="#0A1C2E" strokeWidth="1.75" />
        <rect x="274" y="118" width="112" height="50" fill="url(#concreteMid)" stroke="#0A1C2E" strokeWidth="1.75" />
      </g>

      {/* Course 4 (Capstone cobalt course settling in place) */}
      <g>
        <rect
          x="34"
          y="62"
          width="112"
          height="50"
          fill="url(#capstoneBlue)"
          stroke="#0A1C2E"
          strokeWidth="1.75"
          className="capstone-settle"
        />
        <rect
          x="154"
          y="62"
          width="112"
          height="50"
          fill="url(#capstoneBlue)"
          stroke="#0A1C2E"
          strokeWidth="1.75"
          className="capstone-settle-2"
        />
        <rect
          x="274"
          y="62"
          width="112"
          height="50"
          fill="url(#capstoneBlue)"
          stroke="#0A1C2E"
          strokeWidth="1.75"
          className="capstone-settle-3"
        />
      </g>

      {/* Scale callout bar */}
      <line x1="34" y1="36" x2="146" y2="36" stroke="#144B8A" strokeWidth="1.25" />
      <line x1="34" y1="31" x2="34" y2="41" stroke="#144B8A" strokeWidth="1.25" />
      <line x1="146" y1="31" x2="146" y2="41" stroke="#144B8A" strokeWidth="1.25" />
      <text x="90" y="26" textAnchor="middle" fill="#466584" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
        450 mm standard unit
      </text>

      <text x="386" y="26" textAnchor="end" fill="#466584" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
        10 blocks / m²
      </text>
    </svg>
  );
}

export function SolidBlockDiagram({ className = '', dark = false, label = '150 / 225 mm' }: DiagramProps) {
  const stroke = dark ? '#E2E8F0' : '#0A1C2E';
  const accent = dark ? '#7FA8D6' : '#144B8A';
  const fillFace = dark ? 'rgba(255,255,255,0.08)' : '#F5F3EE';
  const fillSide = dark ? 'rgba(255,255,255,0.16)' : '#DDD8CE';
  const muted = dark ? '#94A3B8' : '#525E6B';

  return (
    <svg
      viewBox="0 0 300 175"
      className={className}
      role="img"
      aria-label="Solid sandcrete block isometric view"
    >
      <polygon points="44,56 96,28 256,28 204,56" fill={fillFace} stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
      <rect x="44" y="56" width="160" height="78" fill={fillFace} stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
      <polygon points="204,56 256,28 256,106 204,134" fill={fillSide} stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />

      <text x="124" y="158" textAnchor="middle" fill={muted} fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">
        450 mm × 225 mm · {label}
      </text>
      <line x1="208" y1="20" x2="260" y2="20" stroke={accent} strokeWidth="1.1" />
      <text x="234" y="14" textAnchor="middle" fill={accent} fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
        Full solid
      </text>
    </svg>
  );
}

export function HollowBlockDiagram({ className = '', dark = false, label = 'Twin core' }: DiagramProps) {
  const stroke = dark ? '#E2E8F0' : '#0A1C2E';
  const accent = dark ? '#7FA8D6' : '#144B8A';
  const fillFace = dark ? 'rgba(255,255,255,0.08)' : '#F5F3EE';
  const fillVoid = dark ? '#0A1C2E' : '#CFC9BE';
  const fillSide = dark ? 'rgba(255,255,255,0.16)' : '#DDD8CE';
  const muted = dark ? '#94A3B8' : '#525E6B';

  return (
    <svg
      viewBox="0 0 300 175"
      className={className}
      role="img"
      aria-label="Twin-core hollow sandcrete block isometric view"
    >
      <polygon points="44,58 96,30 256,30 204,58" fill={fillFace} stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
      <rect x="44" y="58" width="160" height="76" fill={fillFace} stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />
      <polygon points="204,58 256,30 256,106 204,134" fill={fillSide} stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" />

      <polygon points="74,50 98,37 138,37 114,50" fill={fillVoid} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="148,50 172,37 212,37 188,50" fill={fillVoid} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />

      <text x="124" y="158" textAnchor="middle" fill={muted} fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">
        450 mm × 225 mm · {label}
      </text>
      <text x="180" y="18" textAnchor="middle" fill={accent} fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
        Twin cavity
      </text>
    </svg>
  );
}

export function WellRingDiagram({ className = '', dark = false }: DiagramProps) {
  const stroke = dark ? '#E2E8F0' : '#0A1C2E';
  const accent = dark ? '#8BB8EA' : '#144B8A';
  const ringBody = dark ? 'rgba(255,255,255,0.09)' : '#E5E1D8';
  const boreFill = dark ? '#081524' : '#F3F1EC';
  const muted = dark ? '#94A3B8' : '#525E6B';

  return (
    <svg
      viewBox="0 0 320 205"
      className={className}
      role="img"
      aria-label="Plan and section of steel-reinforced well ring with interlocking seat lip"
    >
      {/* Concentric plan */}
      <circle cx="94" cy="100" r="56" fill={ringBody} stroke={stroke} strokeWidth="1.75" />
      <circle cx="94" cy="100" r="46" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx="94" cy="100" r="36" fill={boreFill} stroke={stroke} strokeWidth="1.75" />

      <line x1="38" y1="24" x2="150" y2="24" stroke={accent} strokeWidth="1.1" />
      <line x1="38" y1="19" x2="38" y2="29" stroke={accent} strokeWidth="1.1" />
      <line x1="150" y1="19" x2="150" y2="29" stroke={accent} strokeWidth="1.1" />
      <text x="94" y="16" textAnchor="middle" fill={accent} fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
        Ø outer collar
      </text>

      <text x="94" y="97" textAnchor="middle" fill={muted} fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
        Ø 900 mm
      </text>
      <text x="94" y="110" textAnchor="middle" fill={muted} fontSize="9" fontFamily="Plus Jakarta Sans, sans-serif">
        internal bore
      </text>

      {/* Cutaway section */}
      <path d="M196 42 L212 42 L212 36 L220 36 L220 154 L196 154 Z" fill={ringBody} stroke={stroke} strokeWidth="1.5" />
      <path d="M272 36 L280 36 L280 42 L296 42 L296 154 L272 154 Z" fill={ringBody} stroke={stroke} strokeWidth="1.5" />
      <line x1="208" y1="48" x2="208" y2="146" stroke={accent} strokeWidth="1.2" strokeDasharray="4 2" />
      <line x1="284" y1="48" x2="284" y2="146" stroke={accent} strokeWidth="1.2" strokeDasharray="4 2" />
      <line x1="246" y1="28" x2="246" y2="164" stroke={muted} strokeWidth="1" strokeDasharray="5 3" opacity="0.55" />

      <text x="246" y="184" textAnchor="middle" fill={muted} fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
        Interlocking lip · 900 mm H
      </text>
    </svg>
  );
}

export function ProductDiagram({
  category,
  className = '',
  dark = false,
  label,
}: {
  category: ProductCategory;
  className?: string;
  dark?: boolean;
  label?: string;
}) {
  if (category === 'hollow') {
    return <HollowBlockDiagram className={className} dark={dark} label={label} />;
  }
  if (category === 'ring') {
    return <WellRingDiagram className={className} dark={dark} label={label} />;
  }
  return <SolidBlockDiagram className={className} dark={dark} label={label} />;
}
