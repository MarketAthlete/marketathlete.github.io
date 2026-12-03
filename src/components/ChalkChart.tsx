/*
 * A chart drawn in chalk. It is a drawing: the candles come from a fixed list
 * of made-up steps, the same every time, and stand for no market and no day.
 * A candle that closed up is hollow; one that closed down is filled. No red, no green.
 */
function steps(seed: number, n: number) {
  let a = seed;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: { o: number; c: number; h: number; l: number }[] = [];
  let p = 150;
  for (let i = 0; i < n; i++) {
    const drift = i < n * 0.45 ? 5 : i < n * 0.6 ? -9 : 7;
    const o = p;
    const c = Math.max(40, Math.min(250, o - drift - (rnd() - 0.5) * 34));
    out.push({ o, c, h: Math.min(o, c) - rnd() * 16, l: Math.max(o, c) + rnd() * 16 });
    p = c;
  }
  return out;
}

export default function ChalkChart({ caption }: { caption: string }) {
  const candles = steps(20261202, 34);
  return (
    <figure className="chalk-chart">
      <svg viewBox="0 0 760 290" role="img" aria-label={caption}>
        <defs>
          <filter id="chalk-chart" x="-3%" y="-3%" width="106%" height="106%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#chalk-chart)">
          <path className="chalk-level" d="M20 78 H740 M20 214 H740" />
          {candles.map((k, i) => {
            const x = 34 + i * 21;
            const top = Math.min(k.o, k.c);
            const tall = Math.max(4, Math.abs(k.o - k.c));
            return (
              <g key={i} className={k.c < k.o ? "candle up" : "candle down"}>
                <path d={`M${x} ${k.h} V${k.l}`} />
                <rect x={x - 6} y={top} width="12" height={tall} />
              </g>
            );
          })}
        </g>
      </svg>
      <figcaption className="note">{caption}</figcaption>
    </figure>
  );
}
