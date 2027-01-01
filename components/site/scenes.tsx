// Drawings used for the services and the tools. Plain SVG, so they stay sharp
// at any size and cost nothing to download. Movement is CSS (see globals.css)
// and stops for people who ask for less.

const INK = "#0A0B10"
const LIME = "#C6F432"
const INDIGO = "#6B7BFF"
const PAPER = "#F2F3FA"
const MIST = "#D9DCEE"

const text = { fontFamily: "var(--font-inter), sans-serif", fontWeight: 600 }
const serif = { fontFamily: "var(--font-fraunces), serif" }

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 640 480" role="img" aria-label={label} className="block h-full w-full">
      {children}
    </svg>
  )
}

function Websites() {
  return (
    <Frame label="A website shown on a laptop screen and a phone">
      <g className="scene-float">
        <rect x="56" y="62" width="470" height="330" rx="20" fill={INK} />
        <circle cx="82" cy="86" r="6" fill={LIME} />
        <circle cx="102" cy="86" r="6" fill="#444960" />
        <circle cx="122" cy="86" r="6" fill="#444960" />
        <path d="M68 110h446v262a8 8 0 0 1-8 8H76a8 8 0 0 1-8-8z" fill={PAPER} />
        <text x="96" y="176" fontSize="46" fill={INK} style={serif}>Karibu.</text>
        <rect x="96" y="200" width="172" height="11" rx="5.5" fill={MIST} />
        <rect x="96" y="222" width="132" height="11" rx="5.5" fill={MIST} />
        <rect className="scene-press" x="96" y="254" width="122" height="42" rx="21" fill={INDIGO} />
        <text x="157" y="281" fontSize="17" textAnchor="middle" fill="#fff" style={text}>Visit us</text>
        <rect x="300" y="134" width="190" height="222" rx="14" fill={INDIGO} />
        <circle cx="432" cy="186" r="26" fill={LIME} />
        <path d="M300 306l58-70 44 46 30-32 58 66v26a14 14 0 0 1-14 14H314a14 14 0 0 1-14-14z" fill={INK} />
        <rect x="96" y="322" width="54" height="34" rx="8" fill={MIST} />
        <rect x="160" y="322" width="54" height="34" rx="8" fill={MIST} />
        <rect x="224" y="322" width="54" height="34" rx="8" fill={MIST} />
      </g>
      <g className="scene-float-slow">
        <rect x="448" y="188" width="140" height="256" rx="26" fill={INK} stroke="#fff" strokeWidth="5" />
        <rect x="460" y="202" width="116" height="228" rx="16" fill={PAPER} />
        <rect x="460" y="202" width="116" height="96" rx="16" fill={INDIGO} />
        <circle cx="545" cy="229" r="12" fill={LIME} />
        <path d="M460 288l34-36 26 26 18-18 38 36v2H460z" fill={INK} />
        <text x="472" y="332" fontSize="25" fill={INK} style={serif}>Karibu.</text>
        <rect x="472" y="346" width="84" height="8" rx="4" fill={MIST} />
        <rect x="472" y="362" width="62" height="8" rx="4" fill={MIST} />
        <rect x="472" y="386" width="92" height="30" rx="15" fill={INDIGO} />
      </g>
    </Frame>
  )
}

function WebApps() {
  const bars = [62, 96, 78, 126, 104, 150]
  return (
    <Frame label="A booking dashboard with a chart and a list of orders">
      <rect x="54" y="60" width="532" height="360" rx="22" fill={PAPER} />
      <path d="M54 82a22 22 0 0 1 22-22h72v360H76a22 22 0 0 1-22-22z" fill={INK} />
      <circle cx="101" cy="104" r="17" fill={LIME} />
      {[156, 196, 236, 276].map((y, i) => (
        <rect key={y} x="76" y={y} width="50" height="12" rx="6" fill={i === 1 ? LIME : "#3A3E52"} />
      ))}
      <text x="176" y="112" fontSize="30" fill={INK} style={serif}>Bookings</text>
      <rect x="452" y="84" width="108" height="38" rx="19" fill={INDIGO} />
      <text x="506" y="109" fontSize="16" textAnchor="middle" fill="#fff" style={text}>+ New</text>
      <path d="M176 296h384" stroke={MIST} strokeWidth="2" />
      {bars.map((h, i) => (
        <rect key={i} className="scene-grow" style={{ animationDelay: `${i * 0.12}s` }} x={184 + i * 64} y={296 - h} width="40" height={h} rx="8" fill={i === 5 ? LIME : INDIGO} />
      ))}
      {[
        { y: 318, w: 120, c: LIME, t: "Paid" },
        { y: 368, w: 92, c: MIST, t: "Open" },
      ].map((r) => (
        <g key={r.y}>
          <circle cx="194" cy={r.y + 18} r="14" fill={MIST} />
          <rect x="220" y={r.y + 12} width={r.w} height="12" rx="6" fill={INK} opacity=".8" />
          <rect x="478" y={r.y + 3} width="76" height="30" rx="15" fill={r.c} />
          <text x="516" y={r.y + 24} fontSize="16" textAnchor="middle" fill={INK} style={text}>{r.t}</text>
        </g>
      ))}
    </Frame>
  )
}

function MobileApps() {
  return (
    <Frame label="Two phones: one showing an order on a map, the other a notification">
      <g className="scene-float-slow">
        <rect x="132" y="66" width="196" height="376" rx="38" fill={INK} />
        <rect x="144" y="78" width="172" height="352" rx="28" fill={INDIGO} />
        <path d="M144 190c50-30 70 30 110 0s40-34 62-28M196 78c-10 60 30 90 14 140s20 80 10 130" stroke="#fff" strokeOpacity=".35" strokeWidth="9" fill="none" />
        <path className="scene-dash" d="M182 140C210 176 236 170 250 214S216 276 238 292" stroke={LIME} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 14" fill="none" />
        <circle cx="182" cy="140" r="11" fill={INK} stroke={LIME} strokeWidth="5" />
        <circle cx="238" cy="292" r="13" fill={LIME} />
        <path d="M144 326h172v76a28 28 0 0 1-28 28H172a28 28 0 0 1-28-28z" fill={PAPER} />
        <text x="164" y="362" fontSize="21" fill={INK} style={serif}>On the way</text>
        <rect x="164" y="380" width="132" height="30" rx="15" fill={LIME} />
        <text x="230" y="401" fontSize="15" textAnchor="middle" fill={INK} style={text}>Track order</text>
      </g>
      <g className="scene-float">
        <rect x="312" y="34" width="196" height="376" rx="38" fill={INK} stroke="#fff" strokeWidth="5" />
        <rect x="324" y="46" width="172" height="352" rx="28" fill={PAPER} />
        <text x="410" y="124" fontSize="50" textAnchor="middle" fill={INK} style={serif}>9:41</text>
        <rect x="342" y="262" width="136" height="52" rx="14" fill={MIST} />
        <rect x="342" y="324" width="136" height="52" rx="14" fill={MIST} />
        <circle cx="368" cy="288" r="13" fill={INDIGO} />
        <circle cx="368" cy="350" r="13" fill={INK} />
        <rect x="390" y="282" width="70" height="11" rx="5.5" fill={INK} opacity=".7" />
        <rect x="390" y="344" width="54" height="11" rx="5.5" fill={INK} opacity=".7" />
      </g>
      <g className="scene-pop">
        <rect x="292" y="158" width="288" height="80" rx="22" fill={LIME} />
        <rect x="308" y="174" width="48" height="48" rx="14" fill={INK} />
        <path d="M321 199l8 8 15-17" stroke={LIME} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="372" y="194" fontSize="19" fill={INK} style={text}>Order confirmed</text>
        <text x="372" y="218" fontSize="17" fill={INK} opacity=".75" style={{ ...text, fontWeight: 500 }}>Arriving at 14:30</text>
      </g>
    </Frame>
  )
}

function Software() {
  return (
    <Frame label="A crowded spreadsheet replaced by one clear stock screen">
      <g transform="rotate(-5 230 230)">
        <rect x="42" y="66" width="390" height="310" rx="10" fill="#fff" />
        {Array.from({ length: 9 }, (_, r) =>
          Array.from({ length: 6 }, (_, c) => (
            <rect key={`${r}-${c}`} x={54 + c * 62} y={80 + r * 32} width="54" height="24" rx="3" fill={(r * 5 + c * 3) % 7 === 0 ? "#FFB4A8" : (r + c) % 4 === 0 ? "#FCE58B" : "#E7E9F3"} />
          )),
        )}
      </g>
      <g className="scene-float">
        <rect x="262" y="120" width="330" height="304" rx="24" fill={INK} />
        <text x="290" y="172" fontSize="30" fill="#fff" style={serif}>Stock</text>
        <circle cx="558" cy="162" r="13" fill={LIME} className="scene-pulse" />
        {[
          { n: "Cement", v: 0.82, c: LIME },
          { n: "Paint", v: 0.55, c: INDIGO },
          { n: "Timber", v: 0.24, c: "#FF8A73" },
        ].map((row, i) => (
          <g key={row.n}>
            <text x="290" y={222 + i * 62} fontSize="19" fill="#fff" style={text}>{row.n}</text>
            <rect x="290" y={234 + i * 62} width="274" height="14" rx="7" fill="#2A2D3D" />
            <rect className="scene-fill" style={{ animationDelay: `${i * 0.2}s` }} x="290" y={234 + i * 62} width={274 * row.v} height="14" rx="7" fill={row.c} />
          </g>
        ))}
      </g>
    </Frame>
  )
}

function Ai() {
  return (
    <Frame label="A question answered from the highlighted line of a document">
      <g transform="rotate(-4 190 240)">
        <rect x="58" y="58" width="270" height="356" rx="14" fill={PAPER} />
        <text x="86" y="112" fontSize="26" fill={INK} style={serif}>Contract</text>
        {[136, 158, 180].map((y, i) => (
          <rect key={y} x="86" y={y} width={[208, 190, 150][i]} height="10" rx="5" fill={MIST} />
        ))}
        <rect className="scene-mark" x="78" y="208" width="224" height="40" rx="6" fill={LIME} />
        <rect x="86" y="215" width="206" height="10" rx="5" fill={INK} />
        <rect x="86" y="232" width="138" height="10" rx="5" fill={INK} />
        {[270, 292, 314, 336, 358].map((y, i) => (
          <rect key={y} x="86" y={y} width={[196, 208, 170, 204, 120][i]} height="10" rx="5" fill={MIST} />
        ))}
      </g>
      <path className="scene-dash" d="M306 226C356 222 330 300 372 306" stroke={LIME} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 13" fill="none" />
      <g>
        <path d="M344 104h210a26 26 0 0 1 26 26v34a26 26 0 0 1-26 26H344a26 26 0 0 1-26-26v-34a26 26 0 0 1 26-26z" fill={INDIGO} />
        <text x="344" y="142" fontSize="20" fill="#fff" style={text}>When does our</text>
        <text x="344" y="168" fontSize="20" fill="#fff" style={text}>contract end?</text>
      </g>
      <g className="scene-pop">
        <rect x="356" y="256" width="240" height="116" rx="26" fill="#fff" />
        <text x="382" y="304" fontSize="30" fill={INK} style={serif}>31 March.</text>
        <text x="382" y="340" fontSize="18" fill={INK} opacity=".7" style={{ ...text, fontWeight: 500 }}>Found on page 4</text>
      </g>
    </Frame>
  )
}

function Automation() {
  const steps = [
    { x: 120, y: 120, a: "Form", b: "arrives" },
    { x: 450, y: 120, a: "Saved to", b: "records" },
    { x: 450, y: 350, a: "Team", b: "notified" },
    { x: 120, y: 350, a: "Reply", b: "sent" },
  ]
  return (
    <Frame label="A form arrives, is saved, the team is told and a reply goes out, in a loop">
      <rect x="120" y="120" width="380" height="230" rx="60" fill="none" stroke={INK} strokeWidth="6" />
      <rect className="scene-run" x="120" y="120" width="380" height="230" rx="60" fill="none" stroke={LIME} strokeWidth="14" strokeLinecap="round" pathLength="100" strokeDasharray="7 93" />
      {steps.map((s, i) => (
        <g key={s.a} transform={`translate(${s.x - 70} ${s.y - 58})`}>
          <rect width="190" height="116" rx="26" fill={i === 3 ? LIME : i % 2 ? PAPER : INK} />
          <text x="26" y="52" fontSize="27" fill={i === 0 || i === 2 ? "#fff" : INK} style={serif}>{s.a}</text>
          <text x="26" y="84" fontSize="27" fill={i === 0 || i === 2 ? "#fff" : INK} style={serif}>{s.b}</text>
        </g>
      ))}
    </Frame>
  )
}

/** One scene per service id, with the colour it sits on. */
export const scenes: Record<string, { bg: string; Scene: () => JSX.Element }> = {
  websites: { bg: LIME, Scene: Websites },
  "web-apps": { bg: "#A9B3FF", Scene: WebApps },
  "mobile-apps": { bg: "#FFC9B8", Scene: MobileApps },
  software: { bg: LIME, Scene: Software },
  ai: { bg: "#23264A", Scene: Ai },
  automation: { bg: INDIGO, Scene: Automation },
}

// ---- Tools ---------------------------------------------------------------

function Small({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 180" aria-hidden className="block h-full w-full">
      {children}
    </svg>
  )
}

const wave = [14, 30, 52, 38, 70, 96, 64, 44, 82, 108, 74, 40, 62, 90, 58, 30, 48, 72, 36, 18]

/** `qr` is the path of a real code that opens our site (see tool-visual.tsx). */
export function ToolScene({ slug, qr, qrSize = 25, own }: { slug: string; qr?: string; qrSize?: number; own?: boolean }) {
  switch (slug) {
    case "sticker-generator":
      return (
        <Small>
          <g transform="rotate(-4 160 90)">
            <rect x="38" y="22" width="244" height="136" rx="16" fill="#fff" />
            <text x="60" y="84" fontSize="30" fontStyle="italic" fill="#5061F0" style={serif}>{own ? "your" : "kindy"}</text>
            <text x="60" y="114" fontSize="28" fill={INK} style={{ ...text, fontWeight: 800 }}>{own ? "Logo" : "Tech"}</text>
            <path d="M156 40v100" stroke={MIST} strokeWidth="2" strokeDasharray="4 6" />
            {qr && <path d={qr} fill={INK} transform={`translate(170 41) scale(${98 / qrSize})`} shapeRendering="crispEdges" />}
          </g>
        </Small>
      )
    case "audio-compressor":
      return (
        <Small>
          {wave.map((h, i) => (
            <rect key={i} className="scene-wave" style={{ animationDelay: `${i * -0.13}s` }} x={22 + i * 14} y={90 - h / 2} width="8" height={h} rx="4" fill={i < 11 ? LIME : "#fff"} />
          ))}
        </Small>
      )
    case "mp3-to-mp4":
      return (
        <Small>
          <rect x="62" y="20" width="196" height="118" rx="14" fill="#FFC9B8" />
          <circle cx="212" cy="54" r="15" fill="#FF8A73" />
          <path d="M62 112l52-46 38 34 26-20 80 44a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14z" fill={INK} />
          <circle cx="160" cy="78" r="25" fill={LIME} />
          <path d="M153 66l20 12-20 12z" fill={INK} />
          <rect x="62" y="152" width="196" height="7" rx="3.5" fill="#fff" opacity=".3" />
          <rect className="scene-fill" x="62" y="152" width="112" height="7" rx="3.5" fill={LIME} />
        </Small>
      )
    case "youtube-listener":
      return (
        <Small>
          <path d="M92 180V48a28 28 0 0 1 28-28h80a28 28 0 0 1 28 28v132z" fill={INK} />
          <text x="160" y="76" fontSize="32" textAnchor="middle" fill="#fff" style={serif}>21:05</text>
          <rect x="106" y="96" width="108" height="70" rx="14" fill="#2A2D45" />
          <rect x="118" y="108" width="84" height="6" rx="3" fill="#fff" opacity=".3" />
          <rect className="scene-fill" x="118" y="108" width="50" height="6" rx="3" fill={LIME} />
          <path d="M134 130v22l-14-11zM186 130v22l14-11z" fill="#fff" />
          <circle cx="160" cy="141" r="15" fill={LIME} />
          <path d="M156 134v14M164 134v14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </Small>
      )
    case "pdf-reader":
      return (
        <Small>
          <path d="M160 40c-30-18-76-18-112-8v112c36-10 82-8 112 10 30-18 76-20 112-10V32c-36-10-82-10-112 8z" fill="#fff" />
          <path d="M160 40v114" stroke={MIST} strokeWidth="3" />
          {[60, 78, 96, 114].map((y, i) => (
            <path key={y} d={`M66 ${y}c26-5 52-3 ${i === 3 ? 44 : 76} 5M178 ${y + 5}c24-8 50-10 ${i === 3 ? 40 : 76} -5`} stroke={INK} strokeOpacity=".28" strokeWidth="5" strokeLinecap="round" fill="none" />
          ))}
          <path className="scene-page" d="M160 40c30-18 76-18 112-8v112c-36-10-82-8-112 10z" fill={LIME} />
        </Small>
      )
    case "study-notes":
      return (
        <Small>
          <rect x="74" y="34" width="186" height="116" rx="16" fill="#fff" opacity=".35" transform="rotate(7 160 90)" />
          <rect x="66" y="30" width="186" height="116" rx="16" fill="#fff" transform="rotate(-3 160 90)" />
          <g transform="rotate(-3 160 90)">
            <text x="84" y="70" fontSize="19" fill={INK} style={serif}>What is osmosis?</text>
            <rect className="scene-mark" x="82" y="88" width="136" height="16" rx="4" fill={LIME} />
            <rect x="86" y="92" width="126" height="8" rx="4" fill={INK} opacity=".75" />
            <rect x="86" y="114" width="92" height="8" rx="4" fill={MIST} />
          </g>
        </Small>
      )
    case "saver":
      return (
        <Small>
          <path d="M104 0h112v104a18 18 0 0 1-18 18h-76a18 18 0 0 1-18-18z" fill={INK} />
          <path d="M114 0h92v100a12 12 0 0 1-12 12h-68a12 12 0 0 1-12-12z" fill="#FFC9B8" />
          <path d="M150 34l28 17-28 17z" fill={INK} />
          <path d="M160 92v52M140 126l20 20 20-20" stroke={INK} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M160 92v52M140 126l20 20 20-20" stroke={LIME} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M74 140v22a10 10 0 0 0 10 10h152a10 10 0 0 0 10-10v-22" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
        </Small>
      )
    // A map of days where the finished ones draw a tick.
    case "codeme": {
      const tick = new Set(["2,2", "3,3", "4,2", "5,1", "6,0", "3,4", "4,3", "5,2", "6,1", "2,3"])
      return (
        <Small>
          {Array.from({ length: 45 }, (_, i) => {
            const [c, r] = [Math.floor(i / 5), i % 5]
            return <rect key={i} x={18 + c * 32} y={11 + r * 32} width="27" height="27" rx="7" fill={tick.has(`${c},${r}`) ? "#39D65F" : "#2D3246"} />
          })}
        </Small>
      )
    }
    // A chat window with its scaffolding still up.
    case "askdit":
      return (
        <Small>
          <path d="M62 14v152M258 14v152M46 50h228M46 134h228" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M62 134l34-84M258 134l-34-84" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity=".45" />
          <path d="M92 34h136a14 14 0 0 1 14 14v72a14 14 0 0 1-14 14h-86l-24 22v-22H92a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z" fill="#fff" />
          <rect x="98" y="56" width="96" height="10" rx="5" fill={INK} opacity=".8" />
          <rect x="98" y="76" width="66" height="10" rx="5" fill={INK} opacity=".25" />
          <rect x="98" y="102" width="124" height="14" rx="7" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="6 6" />
          <path d="M206 150l36-36 14 14-36 36-18 4z" fill="#FF8A73" />
        </Small>
      )
    default:
      return null
  }
}

export const toolColour: Record<string, string> = {
  codeme: "#11141F",
  "sticker-generator": "#8792FF",
  "audio-compressor": "#23264A",
  "mp3-to-mp4": "#5061F0",
  "youtube-listener": "#FFC9B8",
  "pdf-reader": "#23264A",
  "study-notes": LIME,
  saver: "#8792FF",
  askdit: LIME,
}

/** Tiles whose colour needs dark text. */
export const lightTools = new Set(["sticker-generator", "youtube-listener", "study-notes"])
