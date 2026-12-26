import { memo, useId, type ReactNode } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { art } from '@/theme/tokens';

export const SCENES = [
  'catering',
  'sweets',
  'scooter',
  'tyre',
  'team',
  'wallet',
  'gift',
  'clipboard',
] as const;
export type Scene = (typeof SCENES)[number];

type Pair = readonly [string, string];

/**
 * Original drawn illustrations in a soft "clay" style: every shape is lit from the top left, with a
 * shine and a contact shadow. Each scene is drawn on a 120 × 120 grid and scales to any size.
 */
export const SceneArt = memo(function SceneArt({
  scene,
  size = 120,
}: {
  scene: Scene;
  size?: number;
}) {
  // Gradient ids must be unique on the page, and the web dislikes the colons in React's ids.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const kit = makeKit(uid);
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" aria-hidden>
      {DRAW[scene](kit)}
    </Svg>
  );
});

type Kit = ReturnType<typeof makeKit>;

function makeKit(uid: string) {
  const defs: ReactNode[] = [];
  /** Lit top, shaded bottom. */
  const lin = (name: string, [top, bottom]: Pair) => {
    const id = `${name}${uid}`;
    defs.push(
      <LinearGradient key={id} id={id} x1="0" y1="0" x2="0.35" y2="1">
        <Stop offset="0" stopColor={top} />
        <Stop offset="1" stopColor={bottom} />
      </LinearGradient>,
    );
    return `url(#${id})`;
  };
  /** A ball lit from the top left. */
  const ball = (name: string, [lit, shade]: Pair) => {
    const id = `${name}${uid}`;
    defs.push(
      <RadialGradient key={id} id={id} cx="35%" cy="30%" r="75%">
        <Stop offset="0" stopColor={lit} />
        <Stop offset="1" stopColor={shade} />
      </RadialGradient>,
    );
    return `url(#${id})`;
  };
  const Defined = () => <Defs>{defs}</Defs>;
  return { lin, ball, Defined };
}

const Floor = ({ y = 104, rx = 44 }: { y?: number; rx?: number }) => (
  <Ellipse cx={60} cy={y} rx={rx} ry={6} fill={art.shadow} />
);

/** A four-pointed twinkle. */
const Sparkle = ({
  x,
  y,
  s,
  fill = art.white,
}: {
  x: number;
  y: number;
  s: number;
  fill?: string;
}) => (
  <Path
    d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`}
    fill={fill}
  />
);

const Shine = ({ d, width = 4 }: { d: string; width?: number }) => (
  <Path d={d} stroke={art.shine} strokeWidth={width} strokeLinecap="round" fill="none" />
);

const DRAW: Record<Scene, (kit: Kit) => ReactNode> = {
  catering: ({ lin, ball, Defined }) => {
    const plate = lin('plate', art.plate);
    const dome = ball('dome', art.steel);
    const rim = lin('rim', art.steel);
    const leaf = lin('leaf', art.leaf);
    return (
      <>
        <Floor />
        <Ellipse cx={60} cy={94} rx={52} ry={11} fill={plate} />
        <Path d="M18 88 A42 42 0 0 1 102 88 Z" fill={dome} />
        <Shine d="M32 72 Q38 56 56 50" width={5} />
        <Rect x={14} y={85} width={92} height={8} rx={4} fill={rim} />
        <Circle cx={60} cy={44} r={6} fill={dome} />
        {[42, 60, 78].map((x) => (
          <Path
            key={x}
            d={`M${x} 32 q-6 -7 0 -14 q6 -7 0 -14`}
            stroke={art.steam}
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
          />
        ))}
        <Path d="M6 96 q10 -14 24 -6 q-10 14 -24 6z" fill={leaf} />
        <Path d="M114 96 q-10 -14 -24 -6 q10 14 24 6z" fill={leaf} />
        <Sparkle x={104} y={30} s={6} />
        <Defined />
      </>
    );
  },

  sweets: ({ lin, ball, Defined }) => {
    const box = lin('box', art.pink);
    const ribbon = lin('ribbon', art.ribbon);
    const laddu = ball('laddu', art.laddu);
    const balls = [
      [48, 40],
      [72, 40],
      [36, 60],
      [60, 60],
      [84, 60],
    ] as const;
    return (
      <>
        <Floor />
        {balls.map(([cx, cy]) => (
          <G key={`${cx}-${cy}`}>
            <Circle cx={cx} cy={cy} r={13} fill={laddu} />
            {[
              [-4, -4],
              [4, -6],
              [6, 2],
              [-3, 5],
              [-7, 1],
            ].map(([dx, dy]) => (
              <Circle
                key={`${dx}${dy}`}
                cx={cx + (dx ?? 0)}
                cy={cy + (dy ?? 0)}
                r={1.3}
                fill={art.ladduDot}
              />
            ))}
          </G>
        ))}
        <Rect x={16} y={66} width={88} height={36} rx={9} fill={box} />
        <Rect x={54} y={66} width={12} height={36} fill={ribbon} />
        <Shine d="M24 74 H46" />
        <Sparkle x={104} y={28} s={6} />
        <Sparkle x={16} y={34} s={4} fill={art.ribbon[0]} />
        <Defined />
      </>
    );
  },

  scooter: ({ lin, ball, Defined }) => {
    const body = lin('body', art.mint);
    const tyre = ball('tyre', art.tyre);
    const rim = ball('rim', art.rim);
    const lamp = ball('lamp', art.ribbon);
    return (
      <>
        <Floor y={106} rx={50} />
        {[30, 92].map((cx) => (
          <G key={cx}>
            <Circle cx={cx} cy={90} r={15} fill={tyre} />
            <Circle cx={cx} cy={90} r={6.5} fill={rim} />
          </G>
        ))}
        <Path
          d="M14 86 C14 68 28 62 44 62 L66 62 C72 62 74 58 76 52 L80 34 L89 34 L85 54 C98 58 106 70 106 86 Z"
          fill={body}
        />
        <Path d="M26 58 C26 52 32 50 40 50 L60 50 C65 50 65 58 60 58 Z" fill={art.ink} />
        <Path d="M78 34 L94 28" stroke={art.ink} strokeWidth={5} strokeLinecap="round" />
        <Circle cx={94} cy={52} r={5} fill={lamp} />
        <Shine d="M26 70 Q44 64 64 66" />
        <Sparkle x={22} y={26} s={6} />
        <Sparkle x={104} y={16} s={4} />
        <Defined />
      </>
    );
  },

  tyre: ({ lin, ball, Defined }) => {
    const tyre = ball('tyre', art.tyre);
    const rim = ball('rim', art.rim);
    const hub = ball('hub', art.steel);
    const patch = lin('patch', art.patch);
    return (
      <>
        <Floor y={108} rx={38} />
        <Circle cx={60} cy={60} r={44} fill={tyre} />
        {Array.from({ length: 12 }, (_, index) => (
          <Rect
            key={index}
            x={57}
            y={17}
            width={6}
            height={10}
            rx={2}
            fill={art.tread}
            transform={`rotate(${index * 30} 60 60)`}
          />
        ))}
        <Circle cx={60} cy={60} r={30} fill={art.tread} />
        <Circle cx={60} cy={60} r={23} fill={rim} />
        <Circle cx={60} cy={60} r={7} fill={hub} />
        {[0, 72, 144, 216, 288].map((turn) => (
          <Circle
            key={turn}
            cx={60}
            cy={46}
            r={2.2}
            fill={art.tread}
            transform={`rotate(${turn} 60 60)`}
          />
        ))}
        <Rect
          x={74}
          y={18}
          width={22}
          height={14}
          rx={4}
          fill={patch}
          transform="rotate(32 85 25)"
        />
        <Shine d="M30 40 Q38 26 54 20" width={5} />
        {[46, 60, 74].map((y) => (
          <Path
            key={y}
            d={`M108 ${y - 5} q6 5 0 10`}
            stroke={art.sky[0]}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        ))}
        <Defined />
      </>
    );
  },

  team: ({ lin, ball, Defined }) => {
    const people = [
      {
        cx: 32,
        top: 54,
        s: 0.82,
        shirt: lin('shirtA', art.sky),
        skin: ball('skinA', art.skinDeep),
      },
      { cx: 88, top: 54, s: 0.82, shirt: lin('shirtB', art.coral), skin: ball('skinB', art.skin) },
      { cx: 60, top: 60, s: 1, shirt: lin('shirtC', art.violet), skin: ball('skinC', art.skin) },
    ];
    return (
      <>
        <Floor y={108} rx={52} />
        {people.map(({ cx, top, s, shirt, skin }) => {
          const r = 13 * s;
          const w = 21 * s;
          const shoulders = top + r + 4;
          return (
            <G key={cx}>
              <Path
                d={`M${cx - w} 108 C${cx - w} ${shoulders + 8} ${cx - w * 0.6} ${shoulders} ${cx} ${shoulders} C${cx + w * 0.6} ${shoulders} ${cx + w} ${shoulders + 8} ${cx + w} 108 Z`}
                fill={shirt}
              />
              <Circle cx={cx} cy={top} r={r} fill={skin} />
              <Path
                d={`M${cx - r} ${top - 1} A${r} ${r} 0 0 1 ${cx + r} ${top - 1} Q${cx + r * 0.2} ${top - r * 0.55} ${cx - r} ${top - 1}Z`}
                fill={art.hair}
              />
            </G>
          );
        })}
        <Sparkle x={60} y={22} s={7} fill={art.ribbon[0]} />
        <Sparkle x={18} y={30} s={4} />
        <Sparkle x={104} y={30} s={4} />
        <Defined />
      </>
    );
  },

  wallet: ({ lin, ball, Defined }) => {
    const body = lin('wallet', art.violet);
    const coin = lin('coin', art.gold);
    const flying = ball('fly', art.gold);
    return (
      <>
        <Floor />
        <Rect x={12} y={42} width={80} height={56} rx={13} fill={body} />
        <Rect x={58} y={58} width={40} height={26} rx={9} fill={art.violet[1]} />
        <Circle cx={72} cy={71} r={4.5} fill={art.gold[0]} />
        <Shine d="M22 52 H50" />
        {[0, 1, 2, 3].map((index) => (
          <Ellipse
            key={index}
            cx={92}
            cy={98 - index * 7}
            rx={16}
            ry={6}
            fill={coin}
            stroke={art.goldDeep}
            strokeWidth={1}
          />
        ))}
        <Circle cx={38} cy={24} r={13} fill={flying} />
        <Circle cx={38} cy={24} r={8} fill="none" stroke={art.goldDeep} strokeWidth={1.5} />
        <Sparkle x={62} y={20} s={5} />
        <Defined />
      </>
    );
  },

  gift: ({ lin, Defined }) => {
    const box = lin('gift', art.coral);
    const ribbon = lin('bow', art.ribbon);
    return (
      <>
        <Floor />
        <Rect x={24} y={58} width={72} height={44} rx={7} fill={box} />
        <Rect x={18} y={46} width={84} height={16} rx={6} fill={art.coral[0]} />
        <Rect x={54} y={46} width={12} height={56} fill={ribbon} />
        <Ellipse cx={48} cy={38} rx={13} ry={8} fill={ribbon} transform="rotate(-24 48 38)" />
        <Ellipse cx={72} cy={38} rx={13} ry={8} fill={ribbon} transform="rotate(24 72 38)" />
        <Circle cx={60} cy={43} r={5.5} fill={art.ribbon[1]} />
        <Shine d="M30 68 V90" />
        <Sparkle x={18} y={24} s={6} fill={art.ribbon[0]} />
        <Sparkle x={102} y={22} s={7} />
        <Sparkle x={106} y={60} s={4} />
        <Defined />
      </>
    );
  },

  clipboard: ({ lin, Defined }) => {
    const board = lin('board', art.sky);
    const paper = lin('paper', art.paper);
    const clip = lin('clip', art.steel);
    return (
      <>
        <Floor y={110} rx={36} />
        <Rect x={26} y={18} width={68} height={88} rx={11} fill={board} />
        <Rect x={32} y={28} width={56} height={72} rx={7} fill={paper} />
        <Rect x={45} y={12} width={30} height={13} rx={6} fill={clip} />
        {[46, 64, 82].map((y) => (
          <G key={y}>
            <Circle cx={43} cy={y} r={5.5} fill={art.check} />
            <Path
              d={`M40.5 ${y} l2 2.2 l3.6 -4`}
              stroke={art.white}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Rect x={53} y={y - 2.5} width={28} height={5} rx={2.5} fill={art.line} />
          </G>
        ))}
        <Sparkle x={104} y={26} s={6} fill={art.ribbon[0]} />
        <Defined />
      </>
    );
  },
};
