import type { CSSProperties, ReactNode, SVGProps } from "react";
import Link from "next/link";
import { room as roomOf, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";
import { VIEW, boxes, doors, frameKept, frames, frontStep, labels, letterbox, turned, walls, type Door, type PlanRoom } from "@/plan/geometry";

/*
 * The plan of the house. One drawing serves every place it appears: the first
 * screen (large, with furniture and names), the window that opens from "Rooms"
 * and from the small plan at the top of every room, that small plan itself,
 * and the corner of the walk on the first screen.
 *
 * Every room is a link. A room's door swings open when the room is pointed at
 * or focused; a kept room's door stands open already. The walls are roughened
 * so they read as chalk.
 *
 * `turn` stands the plan on its side for a tall, narrow screen: the drawing
 * turns, and the words stay upright. `still` draws it with no links, for a
 * place where the whole plan is one button.
 */

const ORDER: PlanRoom[] = ["training", "desk", "film", "coaching", "table", "pantry", "shoutouts", "story", "spare"];

/* What is drawn in each room. Plain shapes: a plan shows things from above. */
const furniture: Record<PlanRoom, ReactNode> = {
  training: (
    <>
      <rect x="250" y="196" width="150" height="92" rx="6" />
      <circle cx="120" cy="158" r="22" />
      <path d="M104 142 q16 -30 32 0" />
      <circle cx="182" cy="176" r="15" />
      <path d="M171 165 q11 -21 22 0" />
      <path d="M86 272 H214 M96 258 V286 M108 262 V282 M192 262 V282 M204 258 V286" />
    </>
  ),
  desk: (
    <>
      <rect x="530" y="112" width="180" height="58" />
      <rect x="544" y="96" width="46" height="9" />
      <rect x="597" y="92" width="46" height="9" />
      <rect x="650" y="96" width="46" height="9" />
      <circle cx="620" cy="206" r="17" />
    </>
  ),
  film: (
    <>
      <rect x="1130" y="96" width="8" height="180" />
      {[900, 960, 1020].map((x) =>
        [112, 160, 208].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="28" height="30" rx="5" />),
      )}
    </>
  ),
  coaching: (
    <>
      <rect x="60" y="424" width="9" height="190" />
      <path d="M132 462 l16 16 m0 -16 l-16 16 M192 512 l16 16 m0 -16 l-16 16 M132 566 l16 16 m0 -16 l-16 16" />
      <circle cx="238" cy="452" r="9" />
      <circle cx="262" cy="604" r="9" />
      <path d="M156 470 C210 470 214 540 252 546 m-12 -9 l12 9 l-13 7" />
    </>
  ),
  table: (
    <>
      <rect x="450" y="466" width="200" height="84" rx="10" />
      {[480, 550, 620].map((x) => (
        <g key={x}>
          <circle cx={x} cy="448" r="11" />
          <circle cx={x} cy="568" r="11" />
        </g>
      ))}
      <rect x="378" y="358" width="92" height="58" />
      <circle cx="401" cy="377" r="9" />
      <circle cx="447" cy="377" r="9" />
      <circle cx="401" cy="400" r="9" />
      <circle cx="447" cy="400" r="9" />
    </>
  ),
  pantry: (
    <>
      <path d="M822 350 H906 M822 384 H906" />
      {[828, 846, 864, 886].map((x) => (
        <rect key={x} x={x} y="354" width="11" height="14" />
      ))}
      {[832, 852, 884].map((x) => (
        <rect key={x} x={x} y="388" width="13" height="12" />
      ))}
    </>
  ),
  /* The hall: frames on the wall, seen from above, and one more drawn dashed, for whoever comes next. */
  shoutouts: (
    <>
      {frames.map(([x, y, w, d]) => (
        <rect key={x} x={x} y={y} width={w} height={d} />
      ))}
      <rect className="plan-more" x={frameKept[0]} y={frameKept[1]} width={frameKept[2]} height={frameKept[3]} />
    </>
  ),
  story: (
    <>
      <rect x="1068" y="420" width="52" height="52" rx="8" />
      <circle cx="1036" cy="446" r="11" />
    </>
  ),
  spare: null,
};

/* Where a word sits: on the plan as drawn, or, when the plan is turned, at its own place and turned back upright. */
function place(turn: boolean, flat: [number, number], side: [number, number]): SVGProps<SVGTextElement> {
  return turn ? { x: side[0], y: side[1], transform: `rotate(-90 ${side[0]} ${side[1]})` } : { x: flat[0], y: flat[1] };
}

function DoorLeaf({ d }: { d: Door }) {
  /* +1 or -1: which way the leaf turns from open to shut. */
  const turn = d.ox * d.cy - d.oy * d.cx;
  const openX = d.hx + d.w * d.ox;
  const openY = d.hy + d.w * d.oy;
  const shutX = d.hx + d.w * d.cx;
  const shutY = d.hy + d.w * d.cy;
  const style = { transformOrigin: `${d.hx}px ${d.hy}px`, "--shut": `${90 * turn}deg` } as CSSProperties;
  return (
    <g className="plan-door">
      <path className="plan-swing" d={`M${shutX} ${shutY} A${d.w} ${d.w} 0 0 ${turn > 0 ? 0 : 1} ${openX} ${openY}`} />
      <line className="plan-leaf" x1={d.hx} y1={d.hy} x2={openX} y2={openY} style={style} />
    </g>
  );
}

function Here({ at, label, left = false, small = false, turn }: { at: [number, number]; label: boolean; left?: boolean; small?: boolean; turn: boolean }) {
  return (
    <g className="plan-here" transform={`translate(${at[0]} ${at[1]})`}>
      <circle className="plan-here-ring" r={label ? 15 : 40} />
      <circle className="plan-here-dot" r={label ? 6.5 : 18} />
      {label ? (
        <g transform={turn ? "rotate(-90)" : undefined}>
          <text className={`plan-hand${small ? " is-small" : ""}`} x={left && !turn ? -24 : 24} y={small ? 7 : 9} textAnchor={left && !turn ? "end" : "start"}>
            {site.ui.youAreHere}
          </text>
        </g>
      ) : null}
    </g>
  );
}

/* A room: a link, or, on a still plan, only a drawing. */
function RoomShape({
  still,
  href,
  className,
  label,
  current,
  children,
}: {
  still: boolean;
  href?: string;
  className: string;
  label: string;
  current: boolean;
  children: ReactNode;
}) {
  if (still) return <g className={className}>{children}</g>;
  return href ? (
    <Link href={href} className={className} aria-label={label} aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  ) : (
    <g className={className} role="img" aria-label={label}>
      {children}
    </g>
  );
}

export default function Plan({
  here,
  size = "full",
  uid,
  draw = false,
  turn = false,
  still = false,
}: {
  /** The room the visitor is in, or null to mark none. */
  here: RoomId | null;
  size?: "full" | "mini";
  /** A short name, different for each plan on a page, so their chalk filters do not collide. */
  uid: string;
  /** true on the first screen only: the walls are drawn in, once. */
  draw?: boolean;
  /** Stand the plan on its side, for a tall narrow screen. */
  turn?: boolean;
  /** No links: the plan is a picture inside something that is itself pressed. */
  still?: boolean;
}) {
  const full = size === "full";
  const chalk = full ? `url(#chalk-${uid})` : undefined;
  const w = turn ? VIEW.h : VIEW.w;
  const h = turn ? VIEW.w : VIEW.h;

  return (
    <svg
      className={`plan plan-${size}${turn ? " plan-turned" : ""}`}
      viewBox={`0 0 ${w} ${h}`}
      role={still ? undefined : "group"}
      aria-label={still ? undefined : site.ui.planTitle}
      aria-hidden={still ? true : undefined}
      data-draw={draw ? "" : undefined}
    >
      {full ? (
        <defs>
          <filter id={`chalk-${uid}`} x="-3%" y="-3%" width="106%" height="106%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="3.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      ) : null}

      <g transform={turn ? `translate(${VIEW.h} 0) rotate(90)` : undefined}>
        {ORDER.map((id) => {
          const r = roomOf(id);
          const b = boxes[id];
          const lab = labels[id];
          const side = turned[id];
          const door = doors.find((d) => d.room === id);
          const cls = `plan-room${r.kept ? " is-kept" : ""}${here === id ? " is-here" : ""}`;
          const name = `${r.name}. ${r.line}${r.kept ? ` ${site.ui.kept}.` : ""}`;
          return (
            <RoomShape key={id} still={still} href={r.href} className={cls} label={name} current={here === id}>
              <rect className="plan-light" x={b.x} y={b.y} width={b.w} height={b.h} />
              {r.kept ? <rect className="plan-kept" x={b.x + 16} y={b.y + 16} width={b.w - 32} height={b.h - 32} /> : null}
              {full && furniture[id] ? (
                <g className="plan-furniture" filter={chalk}>
                  {furniture[id]}
                </g>
              ) : null}
              {full && id === "table" ? (
                <g className="plan-pilot" transform={turn ? "rotate(-90 447 372)" : undefined}>
                  <path d="M447 372 c-5 -7 -1 -11 0 -15 c1 4 5 8 0 15z" />
                  <circle cx="447" cy="377" r="3" />
                </g>
              ) : null}
              {door ? <DoorLeaf d={door} /> : null}
              {full ? (
                <text className={`plan-hand plan-name${id === "pantry" || (id === "shoutouts" && !turn) || (turn && side.small) ? " is-small" : ""}`} {...place(turn, [lab.x, lab.y], side.name)}>
                  {r.name}
                </text>
              ) : null}
              {full && r.kept ? (
                <text className="plan-hand plan-note" {...place(turn, [lab.x, lab.y + 28], [side.name[0] + 28, side.name[1]])}>
                  {site.ui.kept}
                </text>
              ) : null}
              {full && id === "pantry" ? (
                <text className="plan-hand plan-note plan-lost" {...place(turn, [lab.x, lab.y - 22], side.note ?? side.name)}>
                  {site.ui.lost}
                </text>
              ) : null}
              {here === id ? (
                /* A room with a place of its own for "You are here" when turned is a narrow one: the words are written smaller there. */
                <Here at={turn && side.here ? side.here : lab.here} label={full} left={lab.left} small={turn && !!side.here} turn={turn} />
              ) : null}
              <rect className="plan-hit" x={b.x} y={b.y} width={b.w} height={b.h} />
            </RoomShape>
          );
        })}

        <g className="plan-walls" filter={chalk}>
          {walls.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} style={{ "--i": i } as CSSProperties} />
          ))}
        </g>

        {/* Outside the front door: where a visitor arrives, and the letterbox. */}
        <RoomShape
          still={still}
          href={roomOf("door").href}
          className={`plan-room plan-step${here === "door" ? " is-here" : ""}`}
          label={`${roomOf("door").name}. ${roomOf("door").line}`}
          current={here === "door"}
        >
          {here === "door" ? (
            <Here at={frontStep} label={full} left turn={turn} />
          ) : (
            <circle className="plan-step-dot" cx={frontStep[0]} cy={frontStep[1]} r="5" />
          )}
          <rect className="plan-hit" x="470" y="704" width="150" height="52" />
        </RoomShape>
        <RoomShape
          still={still}
          href={roomOf("letterbox").href}
          className={`plan-room plan-letterbox${here === "letterbox" ? " is-here" : ""}`}
          label={`${roomOf("letterbox").name}. ${roomOf("letterbox").line}`}
          current={here === "letterbox"}
        >
          <g className="plan-furniture" filter={chalk}>
            <rect x={letterbox.x} y={letterbox.y} width={letterbox.w} height={letterbox.h} rx="3" />
            <path d={`M${letterbox.x + 5} ${letterbox.y + 6} h${letterbox.w - 10}`} />
          </g>
          {full ? (
            /* Turned, this one name runs along the outside wall, as a plan writes a name in a narrow place. */
            <text className="plan-hand plan-note" x={letterbox.x + letterbox.w + 10} y={letterbox.y + 16}>
              {roomOf("letterbox").name}
            </text>
          ) : null}
          {here === "letterbox" ? (
            <Here at={[letterbox.x + letterbox.w / 2, letterbox.y + letterbox.h / 2]} label={false} turn={turn} />
          ) : null}
          <rect className="plan-hit" x={letterbox.x - 10} y="704" width="200" height="52" />
        </RoomShape>
      </g>
    </svg>
  );
}
