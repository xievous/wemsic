import './eko.css';

/** Eko's expressions, drawn on the visor. */
export type EkoFace =
  | 'happy'
  | 'neutral'
  | 'sleepy'
  | 'focused'
  | 'whoa'
  | 'starry'
  | 'oops'
  | 'love'
  | 'fire';

/** Eko's dance moves; each one animates a different mix of parts. */
export type EkoMove =
  | 'sway'
  | 'bob'
  | 'pump'
  | 'step'
  | 'jump'
  | 'robot'
  | 'roof'
  | 'scratch'
  | 'slump'
  | 'hype';

export const EKO_INK = '#14213F';
export const EKO_CYAN = '#00BFD8';
const INK = EKO_INK;
const CYAN = EKO_CYAN;
const EQ_BARS = [
  { x: 74, color: '#00BFD8', delay: 0 },
  { x: 90, color: '#16C79A', delay: -0.3 },
  { x: 106, color: '#FFB020', delay: -0.12 },
  { x: 122, color: '#2DB7FF', delay: -0.42 },
];

/**
 * The wemsic mascot: a visor robot, drawn in SVG and animated in CSS. The
 * move and face are data attributes, so switching them never remounts it.
 * With `desk`, Eko stands behind a DJ desk; with `entrance`, it slides in
 * once when it mounts; `onDark` adds a light outline so the blue body stands
 * out on the navy game cards. Decorative only, so it's hidden from screen readers.
 */
export function Eko({
  face = 'happy',
  move = 'bob',
  desk = false,
  entrance = false,
  onDark = false,
}: {
  face?: EkoFace;
  move?: EkoMove;
  desk?: boolean;
  entrance?: boolean;
  onDark?: boolean;
}) {
  const className = ['eko', entrance && 'eko-entrance', onDark && 'eko-on-dark']
    .filter(Boolean)
    .join(' ');
  return (
    <svg
      className={className}
      viewBox="0 0 200 232"
      aria-hidden="true"
      focusable="false"
      data-face={face}
      data-move={move}
    >
      {!desk && (
        <ellipse
          className="eko-shadow"
          style={{ transformOrigin: '100px 226px' }}
          cx="100"
          cy="226"
          rx="46"
          ry="7"
          fill="rgba(0,0,0,0.28)"
        />
      )}
      <g className="eko-rig" style={{ transformOrigin: '100px 222px' }}>
        <g className="eko-leg-l" style={{ transformOrigin: '85px 196px' }}>
          <rect x="80" y="194" width="10" height="18" rx="4" fill="#2348C9" />
          <rect x="72" y="209" width="24" height="12" rx="6" fill="#E9F2FF" />
        </g>
        <g className="eko-leg-r" style={{ transformOrigin: '115px 196px' }}>
          <rect x="110" y="194" width="10" height="18" rx="4" fill="#2348C9" />
          <rect x="104" y="209" width="24" height="12" rx="6" fill="#E9F2FF" />
        </g>
        <g className="eko-arm-l" style={{ transformOrigin: '38px 122px' }}>
          <rect x="31" y="118" width="14" height="46" rx="7" fill="#6C5CE7" />
        </g>
        <g className="eko-arm-r" style={{ transformOrigin: '162px 122px' }}>
          <rect x="155" y="118" width="14" height="46" rx="7" fill="#6C5CE7" />
        </g>
        <g className="eko-head" style={{ transformOrigin: '100px 100px' }}>
          <line
            x1="100"
            y1="70"
            x2="100"
            y2="48"
            stroke="#6C5CE7"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {face === 'fire' && (
            <path
              className="eko-flicker"
              style={{ transformOrigin: '100px 46px' }}
              d="M100 26 C106 33 108 39 105 44 C103 47 97 47 95 44 C92 39 95 33 100 26 Z"
              fill="#FF6A2B"
            />
          )}
          <circle className="eko-antenna" cx="100" cy="42" r="7" />
          <path
            d="M66 104 A34 34 0 0 1 134 104 Z"
            fill="#E9F2FF"
            stroke="#3A6BFF"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="74" y="77" width="52" height="20" rx="10" fill={INK} />
          <Face face={face} />
        </g>
        <rect x="52" y="96" width="96" height="102" rx="18" fill="#3A6BFF" />
        <rect x="64" y="116" width="72" height="60" rx="11" fill={INK} />
        {EQ_BARS.map((b) => (
          <rect
            key={b.x}
            className="eko-eq"
            style={{ transformOrigin: `${b.x + 5}px 168px`, animationDelay: `${b.delay}s` }}
            x={b.x}
            y="128"
            width="10"
            height="40"
            rx="4"
            fill={b.color}
          />
        ))}
      </g>
      {desk && <DjDesk />}
    </svg>
  );
}

/** A white card-style desk with two platters and a fader, matching the site's cards. */
function DjDesk() {
  return (
    <g>
      <ellipse cx="100" cy="227" rx="78" ry="4" fill="rgba(20,33,63,0.12)" />
      <rect
        x="22"
        y="178"
        width="156"
        height="46"
        rx="16"
        fill="#FFFFFF"
        stroke="rgba(20,33,63,0.08)"
        strokeWidth="1.5"
      />
      <circle cx="62" cy="201" r="13" fill="rgba(58,107,255,0.12)" />
      <circle cx="62" cy="201" r="4" fill="#3A6BFF" />
      <circle cx="138" cy="201" r="13" fill="rgba(58,107,255,0.12)" />
      <circle cx="138" cy="201" r="4" fill="#3A6BFF" />
      <rect x="90" y="198.5" width="20" height="5" rx="2.5" fill="rgba(58,107,255,0.25)" />
    </g>
  );
}

// Eyes sit on the visor: the left one centred at x 90, the right at x 110, both at y 87.
function Face({ face }: { face: EkoFace }) {
  switch (face) {
    case 'happy':
      return (
        <>
          <Stroke d="M85 90 L90 84 L95 90" />
          <Stroke d="M105 90 L110 84 L115 90" />
        </>
      );
    case 'neutral':
      return (
        <g className="eko-blink" style={{ transformOrigin: '100px 87px' }}>
          <rect x="86.5" y="82" width="7" height="10" rx="3.5" fill={CYAN} />
          <rect x="106.5" y="82" width="7" height="10" rx="3.5" fill={CYAN} />
        </g>
      );
    case 'sleepy':
      return (
        <>
          <Stroke d="M85 86 Q90 91 95 86" />
          <Stroke d="M105 86 Q110 91 115 86" />
          <text
            className="eko-zz"
            x="124"
            y="70"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="11"
            fill="#9FB4FF"
          >
            z
          </text>
        </>
      );
    case 'focused':
      return (
        <>
          <rect x="85" y="86" width="10" height="3.2" rx="1.6" fill={CYAN} />
          <rect x="105" y="86" width="10" height="3.2" rx="1.6" fill={CYAN} />
        </>
      );
    case 'whoa':
      return (
        <g className="eko-blink" style={{ transformOrigin: '100px 87px' }}>
          <circle cx="90" cy="87" r="4.6" stroke={CYAN} strokeWidth="2.6" fill="none" />
          <circle cx="110" cy="87" r="4.6" stroke={CYAN} strokeWidth="2.6" fill="none" />
        </g>
      );
    case 'starry':
      return (
        <>
          <Star cx={90} cy={87} r={6.5} />
          <Star cx={110} cy={87} r={6.5} />
        </>
      );
    case 'oops':
      return (
        <>
          <Stroke d="M86 83 L94 87 L86 91" />
          <Stroke d="M114 83 L106 87 L114 91" />
          <path className="eko-drop" d="M123 66 Q127 72 123 75 Q119 72 123 66 Z" fill="#9FDBFF" />
        </>
      );
    case 'love':
      return (
        <>
          <Heart cx={90} cy={87} />
          <Heart cx={110} cy={87} />
        </>
      );
    case 'fire':
      return (
        <>
          <path d="M83 80 L95 84" stroke="#FF5470" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M117 80 L105 84" stroke="#FF5470" strokeWidth="2.6" strokeLinecap="round" />
          <FlameEye cx={90} />
          <FlameEye cx={110} />
        </>
      );
  }
}

/** A four-point sparkle centred on (cx, cy); Eko's starry eyes. */
export function starPath(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

/** A small heart centred on (cx, cy); Eko's love eyes. */
export function heartPath(cx: number, cy: number): string {
  return `M${cx} ${cy + 4.5} C${cx - 8} ${cy - 1} ${cx - 4.5} ${cy - 7.5} ${cx} ${cy - 3} C${cx + 4.5} ${cy - 7.5} ${cx + 8} ${cy - 1} ${cx} ${cy + 4.5} Z`;
}

function Stroke({ d }: { d: string }) {
  return (
    <path
      d={d}
      stroke={CYAN}
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Star({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <path
      className="eko-twinkle"
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      d={starPath(cx, cy, r)}
      fill="#FFB020"
    />
  );
}

/** A flickering flame for an eye, centred on x = cx: the final round's fire eyes. */
function FlameEye({ cx }: { cx: number }) {
  return (
    <g className="eko-flicker" style={{ transformOrigin: `${cx}px 94px` }}>
      <path
        d={`M${cx} 81 C${cx + 4} 85 ${cx + 5} 89 ${cx + 3} 92 C${cx + 2} 94 ${cx - 2} 94 ${cx - 3} 92 C${cx - 5} 89 ${cx - 4} 85 ${cx} 81 Z`}
        fill="#FF6A2B"
      />
      <path
        d={`M${cx} 86 C${cx + 2} 88 ${cx + 2.5} 90 ${cx + 1.6} 91.6 C${cx + 1} 92.4 ${cx - 1} 92.4 ${cx - 1.6} 91.6 C${cx - 2.4} 90 ${cx - 2} 88 ${cx} 86 Z`}
        fill="#FFD23F"
      />
    </g>
  );
}

function Heart({ cx, cy }: { cx: number; cy: number }) {
  return (
    <path
      className="eko-pulse"
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      d={heartPath(cx, cy)}
      fill="#FF6B9A"
    />
  );
}
