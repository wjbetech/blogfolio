import styles from "./WritingList.module.css";

const ink = "#182441";

function Spark({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
      <path className={styles.spark} fill="#ffdf68" strokeWidth="1.6" d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13Z" />
    </g>
  );
}

function CodingDesk() {
  return (
    <svg viewBox="0 0 720 300" fill="none" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>
        <pattern id="writing-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill={ink} stroke="none" />
        </pattern>
      </defs>
      <path fill="#adbdf9" stroke="none" d="M0 0h720v300H0z" />
      <circle cx="360" cy="158" r="229" fill="#c5d1ff" stroke="none" />
      <circle cx="360" cy="158" r="199" fill="url(#writing-dots)" stroke="none" opacity=".23" />
      <path d="M-10 185C83 68 160 283 291 156S589 38 727 164" strokeDasharray="7 10" strokeWidth="2.4" />
      <ellipse cx="367" cy="257" rx="221" ry="17" fill={ink} stroke="none" opacity=".16" />

      <g className={styles.window}>
        <g transform="translate(107 80) rotate(-10)">
          <rect x="4" y="6" width="148" height="105" rx="10" fill={ink} />
          <rect width="148" height="105" rx="10" fill="#fff4d2" />
          <path d="M0 24h148" />
          <path d="M14 12h.1m10 0h.1m10 0h.1" strokeWidth="5" />
          <path d="M15 42h38m-28 14h63M15 83h19" stroke="#7467c1" strokeWidth="7" />
          <path d="M66 42h32M25 70h26" stroke="#ed7655" strokeWidth="7" />
          <path d="M63 70h52" stroke="#33978c" strokeWidth="7" />
        </g>
      </g>
      <g transform="translate(248 38) rotate(-3 109 100)">
        <path d="M190 145c112-2 45 92 117 83s68-56 20-41c-34 11 30 38 61 38" />
        <rect x="32" y="12" width="203" height="193" rx="17" fill="#a793a4" />
        <path d="M190 2l35 14m-28 169 31 14" />
        <path d="M215 72v43m7-40v43m6-40v43" strokeWidth="3" />
        <rect width="207" height="194" rx="16" fill="#fff2ce" />
        <path d="M8 147h191v29q0 11-11 11H19Q8 187 8 176Z" fill="#e4ccb3" stroke="none" />
        <rect x="14" y="13" width="179" height="131" rx="17" fill="#bdadac" />
        <rect x="22" y="21" width="163" height="115" rx="20" fill="#23364b" />
        <path d="M34 53q-1-19 17-19h16" stroke="#546981" strokeWidth="6" />
        <g className={styles.face} stroke="#9ef3ce" strokeWidth="9">
          <path d="M70 64v16m67-16v16" />
          <path d="M85 95q18 22 37 0" strokeWidth="6" />
        </g>
        <path d="M21 164h20" strokeWidth="8" />
        <circle className={styles.light} cx="31" cy="164" r="3" stroke="none" fill="#8cffa7" />
        <path d="M112 167h69" strokeWidth="8" />
        <path d="M114 166h63" stroke="#7a7780" strokeWidth="2" />
      </g>
      <g transform="rotate(-3 332 249)">
        <path d="M215 223h203l33 37v10H183v-10Z" fill="#baa9a8" />
        <path d="M215 223h203l33 37H183Z" fill="#fff2ce" />
        <path d="M218 232h187M208 241h210M200 251h41m144 0h44" strokeWidth="6" strokeDasharray="9 6" strokeLinecap="butt" />
        <path d="M258 251h110" strokeWidth="6" />
        <path d="M395 232h13" strokeWidth="7" stroke="#ff7258" />
      </g>
      <g className={styles.bubble}>
        <g transform="translate(462 34) rotate(8)">
          <path d="M16 5h99q15 0 15 15v53q0 14-15 14H68l-32 22 3-22H16Q3 87 3 73V20Q3 5 16 5Z" fill={ink} />
          <path d="M13 0h99q15 0 15 15v53q0 14-15 14H65l-32 22 3-22H13Q0 82 0 68V15Q0 0 13 0Z" fill="#ff956f" />
          <path d="M42 27 27 41l15 14m41-28 15 14-15 14M70 21 56 61" strokeWidth="6" />
        </g>
      </g>
      <g className={styles.pointer}>
        <path d="M517 180l52 35-24 3-12 22Z" fill={ink} />
        <path d="M512 174l52 35-24 3-12 22Z" fill="white" />
        <path d="m503 161-6-10m2 26-12 2m36-14 7-11" strokeWidth="3" />
      </g>
      <Spark x={76} y={208} size={29} />
      <Spark x={186} y={37} size={18} />
      <Spark x={640} y={98} size={31} />
      <Spark x={606} y={221} size={16} />
      <path d="m199 193-15 9m24 3-4 12m-5-169 14 7" />
    </svg>
  );
}

const illustrations = {
  "build-real-life-projects": (
    <>
      <rect width="160" height="144" fill="#ffb384" stroke="none" />
      <path d="M16 120h128" />
      <g className={styles.object}>
        <path d="M31 64 77 41l48 24-46 23Z" fill="#ffeab1" />
        <path d="M31 64v35l48 24 46-24V65L79 88Z" fill="#e37551" />
        <path d="M79 88v35l46-24V65Z" fill="#a44e59" />
        <path d="M31 63 16 77l48 25 15-14 17 14 45-26-16-11-46 23Z" fill="#fff0c1" />
        <g className={styles.lift}>
          <path d="m60 70 24-24q-3-22 18-22L91 36l7 7 12-11q0 21-19 20L70 75Z" fill="#c0d1ee" />
          <path d="M86 74 51 39l-8-4-4-9 4-4 9 4 4 8 36 35Z" fill="#fff6e0" />
          <path d="m64 60 10-10 24 20-13 8Z" fill="#78baa6" />
        </g>
      </g>
      <Spark x={28} y={46} size={13} />
      <Spark x={128} y={37} size={20} />
    </>
  ),
  "cafe-hopping-in-south-korea": (
    <>
      <rect width="160" height="144" fill="#a5d6bb" stroke="none" />
      <ellipse cx="79" cy="111" rx="60" ry="13" fill="#fff2d9" />
      <ellipse cx="79" cy="110" rx="43" ry="7" fill="#d7b4a4" />
      <g className={styles.object}>
        <path d="M105 64c46-14 36 35-4 30" strokeWidth="13" />
        <path d="M105 64c46-14 36 35-4 30" stroke="#fff2d9" strokeWidth="7" />
        <path d="M30 57q3 54 41 54t42-54Z" fill="#ff9165" />
        <ellipse cx="71.5" cy="57" rx="41.5" ry="11" fill="#fff2d9" />
        <ellipse cx="72" cy="58" rx="32" ry="7" fill="#774339" stroke="none" />
        <path d="M56 81v4m29-4v4m-20 3q6 8 12 0" />
      </g>
      <path className={styles.steam} d="M57 41c9-10-10-12 0-23m18 21c12-14-10-14 2-29m13 30c9-6-3-10 3-17" stroke="white" strokeWidth="4" />
      <Spark x={25} y={35} size={16} />
      <Spark x={128} y={40} size={19} />
    </>
  ),
  "verbosity-translating-coding": (
    <>
      <rect width="160" height="144" fill="#edafc7" stroke="none" />
      <g className={styles.object}>
        <path fill="#fff5db" d="M17 35q0-10 10-10h70q10 0 10 10v37q0 10-10 10H55L32 98l2-16h-7q-10 0-10-10Z" />
        <path d="M34 42h40M34 53h55M34 64h22" strokeWidth="5" />
        <g className={styles.lift}>
          <path fill="#99b4ff" d="M61 71q0-10 10-10h62q10 0 10 10v32q0 10-10 10h-9l2 14-21-14H71q-10 0-10-10Z" />
          <path d="m88 79-10 9 10 8m27-17 10 9-10 8m-9-23-9 28" strokeWidth="4" />
        </g>
      </g>
      <Spark x={131} y={30} size={18} />
    </>
  ),
  "mechanical-keyboard-obsession": (
    <>
      <rect width="160" height="144" fill="#9ed2e9" stroke="none" />
      <path d="M75 48C62 6 128 40 116-4" />
      <g className={styles.object}>
        <g transform="rotate(-12 80 76)">
          <rect x="16" y="51" width="128" height="63" rx="8" fill="#797699" />
          <rect x="16" y="45" width="128" height="61" rx="8" fill="#fff0cc" />
          <path d="M23 59h114M23 73h114M23 87h114" strokeDasharray="10 4" strokeWidth="10" strokeLinecap="butt" />
          <path d="M47 90h60" stroke="#fff0cc" strokeWidth="13" />
          <path d="M50 89h54" strokeWidth="9" />
          <path className={styles.lift} d="M22 51h13v12H22zm96 17h18v11h-18Z" fill="#ff8862" />
        </g>
      </g>
      <Spark x={24} y={33} size={21} />
      <Spark x={125} y={116} size={17} />
    </>
  )
};

function Letter() {
  return (
    <>
      <rect width="160" height="144" fill="#f4d685" stroke="none" />
      <g className={styles.object}>
        <path d="M23 55 80 14l57 41v63H23Z" fill="#ec875e" />
        <g className={styles.lift}>
          <path d="M39 33h82v68H39Z" fill="#fff7e5" />
          <path d="M53 48h30M53 60h55M53 72h45" />
        </g>
        <path d="M23 55 80 95l57-40v63H23Z" fill="#91bcf1" />
        <path d="m23 118 57-38 57 38Z" fill="#bad4ff" />
      </g>
      <Spark x={132} y={23} size={15} />
    </>
  );
}

export default function StoryArt({ slug }: { slug: string }) {
  if (slug === "state-of-models-agentic-coding") return <CodingDesk />;
  return (
    <svg viewBox="0 0 160 144" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {illustrations[slug as keyof typeof illustrations] ?? <Letter />}
    </svg>
  );
}
