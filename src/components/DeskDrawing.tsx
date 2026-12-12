/*
 * The desk, drawn in chalk from the front, as a coach would sketch it on a
 * board: the frame, the three screens, the microphone on its arm (it rises
 * over the right screen), the camera with its small light, the key light on
 * the left, the chair pulled out, and the clock on the wall at half past
 * nine, when New York opens. Under the clock hangs the sign: Erkan's mark,
 * the picture itself and not a drawing of it, lit by night. The stops' names
 * are written beside what they name.
 *
 * It is the still form of the desk at the top of the room: what a visitor
 * sees at Low heat, with less motion, saving data, without 3D, or before the
 * 3D desk is ready. It is the same desk, and it is a drawing.
 */

import { site } from "@/data/site";
import { at } from "@/util/base";

/* One centimetre is three units; the floor is at 660 and the desk's middle at 500. */
const X = (cm: number) => 500 + cm * 3;
const Y = (cm: number) => 660 - cm * 3;

function candles(x0: number, y0: number, w: number, h: number, seed: number, n: number) {
  let a = seed;
  const rnd = () => {
    a = (a * 9301 + 49297) % 233280;
    return a / 233280;
  };
  const out: { x: number; top: number; tall: number; hi: number; lo: number; up: boolean }[] = [];
  let p = 0.5;
  for (let i = 0; i < n; i += 1) {
    const c = Math.max(0.15, Math.min(0.85, p + (rnd() - 0.46) * 0.22));
    const top = Math.max(p, c);
    const bot = Math.min(p, c);
    out.push({
      x: x0 + ((i + 0.5) * w) / n,
      top: y0 + (1 - top) * h,
      tall: Math.max(2, (top - bot) * h),
      hi: y0 + (1 - Math.min(1, top + rnd() * 0.1)) * h,
      lo: y0 + (1 - Math.max(0, bot - rnd() * 0.1)) * h,
      up: c >= p,
    });
    p = c;
  }
  return out;
}

/* The sign on the wall: 36 cm across, its middle 144.5 cm up, as on the desk built in 3D. */
const SIGN = { x: X(-18), y: Y(162.5), size: 108 };

export default function DeskDrawing({ label, names }: { label: string; names: { screens: string; live: string; clock: string } }) {
  const mark = at(site.markPicture.clear);
  const monitors: [number, number][] = [
    [243, 406],
    [408, 592],
    [594, 757],
  ];
  const top = Y(122.4);
  const foot = Y(86);
  return (
    <svg className="sketch" viewBox="0 0 1000 700" role="img" aria-label={label}>
      <defs>
        <filter id="sketch-chalk" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      {/* The sign on the wall, under the clock: Erkan's mark as it is, never roughened into chalk. By night a soft copy lies under it, as its light. */}
      <image className="sketch-sign-glow" href={mark} x={SIGN.x} y={SIGN.y} width={SIGN.size} height={SIGN.size} aria-hidden="true" />
      <image className="sketch-sign" href={mark} x={SIGN.x} y={SIGN.y} width={SIGN.size} height={SIGN.size} />
      <g filter="url(#sketch-chalk)">
        {/* The floor. */}
        <path className="sketch-soft" d="M40 660 H960" />

        {/* The clock on the wall, at half past nine. */}
        <circle className="sketch-line" cx={X(0)} cy={Y(182)} r="45" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <path key={i} className="sketch-soft" d={`M${X(0) + Math.sin(a) * 34} ${Y(182) - Math.cos(a) * 34} L${X(0) + Math.sin(a) * 40} ${Y(182) - Math.cos(a) * 40}`} />;
        })}
        <path className="sketch-line" d={`M${X(0)} ${Y(182)} l${Math.sin((285 * Math.PI) / 180) * 22} ${-Math.cos((285 * Math.PI) / 180) * 22} M${X(0)} ${Y(182)} V${Y(182) + 32}`} />

        {/* The screens on their arm, each with its drawing. */}
        {monitors.map(([a, b], k) => (
          <g key={a}>
            <rect className="sketch-line" x={a} y={top} width={b - a} height={foot - top} rx="3" />
            <rect className="sketch-soft" x={a + 5} y={top + 5} width={b - a - 10} height={foot - top - 14} />
            {k === 2
              ? Array.from({ length: 9 }, (_, i) => {
                  const y = top + 14 + i * 9.5;
                  const len = 8 + ((i * 37) % 23);
                  return (
                    <path
                      key={i}
                      className={i >= 5 ? "sketch-line" : "sketch-soft"}
                      d={i >= 5 ? `M${(a + b) / 2 - 6} ${y} h${-len}` : `M${(a + b) / 2 + 6} ${y} h${len}`}
                    />
                  );
                })
              : candles(a + 12, top + 14, b - a - 24, foot - top - 34, 7 + k * 11, k === 1 ? 14 : 10).map((c, i) => (
                  <g key={i} className={c.up ? "sketch-hollow" : "sketch-filled"}>
                    <path d={`M${c.x} ${c.hi} V${c.lo}`} />
                    <rect x={c.x - 2.6} y={c.top} width="5.2" height={c.tall} />
                  </g>
                ))}
          </g>
        ))}
        {/* The camera on the middle screen, its lens, and its small light: the flame at the desk. */}
        <rect className="sketch-line" x={X(-4.7)} y={Y(125.9)} width="28" height="10" rx="3" />
        <circle className="sketch-soft" cx={X(0)} cy={Y(124)} r="3" />
        <circle className="sketch-flame" cx={X(3.4)} cy={Y(125)} r="2.4" />
        {/* The pilot: the middle screen's power light. */}
        <circle className="sketch-pilot" cx={X(27.6)} cy={Y(86.8)} r="1.8" />

        {/* The top, the mat's edge, and what stands on it. */}
        <rect className="sketch-line" x={X(-80)} y={Y(74)} width="480" height="8" rx="2" />
        <path className="sketch-soft" d={`M${X(-25)} ${Y(76.4)} h108 M${X(-25)} ${Y(74.3)} v-6 h108 v6`} />
        <ellipse className="sketch-soft" cx={X(27)} cy={Y(75.3)} rx="10" ry="4.5" />
        <path className="sketch-soft" d={`M${X(-46)} ${Y(74.3)} l3 -7 h30 l3 7`} />
        <path className="sketch-soft" d={`M${X(-70)} ${Y(74.3)} v-5 h44 v5`} />
        <path className="sketch-line" d={`M${X(40)} ${Y(74)} V${Y(83.5)} h25 V${Y(74)} M${X(48.3)} ${Y(81)} c12 0 12 16 0 16`} />

        {/* The frame: two legs on casters, a crossbar, the tray behind. */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <rect className="sketch-line" x={X(s * 61) - 11.5} y={Y(70.4)} width="23" height={Y(48) - Y(70.4)} />
            <rect className="sketch-line" x={X(s * 61) - 13.5} y={Y(51)} width="27" height={Y(11) - Y(51)} />
            <rect className="sketch-line" x={X(s * 61) - 10.5} y={Y(11.2)} width="21" height="13" rx="4" />
            <circle className="sketch-line" cx={X(s * 61)} cy={Y(2.6)} r="7.5" />
          </g>
        ))}
        <rect className="sketch-soft" x={X(-56)} y={Y(70.4)} width="336" height="12" />
        <path className="sketch-dashed" d={`M${X(-54)} ${Y(59)} h324 M${X(-54)} ${Y(59)} v-${3 * 9} M${X(54)} ${Y(59)} v-${3 * 9}`} />

        {/* The microphone on its arm, clamped at the back right: the arm rises over the right screen. */}
        <path className="sketch-line" d={`M${X(76)} ${Y(74)} V${Y(83)} L${X(74)} ${Y(138)} L${X(47)} ${Y(111)}`} />
        <path className="sketch-soft" d={`M${X(77.5)} ${Y(83)} L${X(75.5)} ${Y(137)} M${X(72.5)} ${Y(135)} L${X(48)} ${Y(109)}`} />
        <rect className="sketch-line" x={X(46) - 22} y={Y(112)} width="22" height="46" rx="10" transform={`rotate(28 ${X(42)} ${Y(105)})`} />
        <path className="sketch-soft" d={`M${X(46) - 21} ${Y(106)} h20 M${X(46) - 21} ${Y(103)} h20`} transform={`rotate(28 ${X(42)} ${Y(105)})`} />

        {/* Headphones on a hook at the left end. */}
        <path className="sketch-soft" d={`M${X(-82.5)} ${Y(70)} V${Y(56)}`} />
        <circle className="sketch-line" cx={X(-82.5)} cy={Y(52)} r="13" />

        {/* The key light on its pole, at the back left. */}
        <path className="sketch-line" d={`M${X(-80)} ${Y(74)} V${Y(150)}`} />
        <rect className="sketch-line" x={X(-80) - 50} y={Y(165)} width="64" height="54" rx="3" transform={`rotate(6 ${X(-86)} ${Y(156)})`} />
        <rect className="sketch-glow" x={X(-80) - 45} y={Y(163.5)} width="54" height="44" transform={`rotate(6 ${X(-86)} ${Y(156)})`} />

        {/* The chair, pulled out to the right, facing the desk. */}
        <path className="sketch-line" d="M800 520 h122 q8 0 8 8 v6 q0 8 -8 8 h-122 q-8 0 -8 -8 v-6 q0 -8 8 -8 z" />
        <path className="sketch-line" d="M906 520 C920 470 930 410 934 352 q2 -16 -12 -14 C914 400 905 460 893 520" />
        <path className="sketch-soft" d="M818 520 v-34 h70 v34 M858 542 V616 M800 626 h126" />
        {[806, 863, 920].map((x) => (
          <circle key={x} className="sketch-line" cx={x} cy="650" r="7" />
        ))}

        {/* The stops' names, written beside what they name. */}
        <text className="sketch-hand" x="40" y="318">
          {names.screens}
        </text>
        <path className="sketch-soft" d="M206 322 q18 2 34 8" />
        <text className="sketch-hand" x="790" y="262">
          {names.live}
        </text>
        <path className="sketch-soft" d="M784 262 q-60 16 -126 62" />
        <text className="sketch-hand" x="572" y="108">
          {names.clock}
        </text>
        <path className="sketch-soft" d="M566 102 q-8 4 -14 10" />
      </g>
    </svg>
  );
}
