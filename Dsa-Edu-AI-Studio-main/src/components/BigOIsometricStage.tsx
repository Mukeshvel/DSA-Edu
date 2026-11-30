import { motion } from 'motion/react';
import { BigOStepSpec } from '../data/bigONotationSteps';

interface BigOIsometricStageProps {
  stepSpec: BigOStepSpec;
  onJumpToStep: (stepNumber: number) => void;
}

const COS30 = 0.8660254;
const SIN30 = 0.5;
const SCALE = 20.5;
const OX = 145;
const OY = 350;

function iso(u: number, v: number, z: number): [number, number] {
  const x = OX + (u + v) * COS30 * SCALE;
  const y = OY + (u - v) * SIN30 * SCALE - z * SCALE;
  return [x, y];
}

function pts(coords: [number, number][]): string {
  return coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

interface BoxProps {
  u0: number;
  v0: number;
  z0: number;
  du: number;
  dv: number;
  dz: number;
  topFill: string;
  leftFill: string;
  rightFill: string;
  stroke: string;
  strokeWidth?: number;
}

function IsoBox({
  u0,
  v0,
  z0,
  du,
  dv,
  dz,
  topFill,
  leftFill,
  rightFill,
  stroke,
  strokeWidth = 1.25,
}: BoxProps) {
  const t1 = iso(u0, v0, z0 + dz);
  const t2 = iso(u0 + du, v0, z0 + dz);
  const t3 = iso(u0 + du, v0 + dv, z0 + dz);
  const t4 = iso(u0, v0 + dv, z0 + dz);

  const b1 = iso(u0, v0, z0);
  const b2 = iso(u0 + du, v0, z0);
  const b3 = iso(u0 + du, v0 + dv, z0);

  return (
    <g>
      {/* Top Face */}
      <polygon
        points={pts([t1, t2, t3, t4])}
        fill={topFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Front-Left Face (along +u) */}
      <polygon
        points={pts([t1, t2, b2, b1])}
        fill={leftFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Front-Right Face (along +v) */}
      <polygon
        points={pts([t2, t3, b3, b2])}
        fill={rightFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </g>
  );
}

function MiniCube({
  u,
  v,
  z,
  highlighted,
  isDark,
}: {
  u: number;
  v: number;
  z: number;
  highlighted: boolean;
  isDark: boolean;
}) {
  const topFill = highlighted
    ? isDark
      ? '#FFF7F4'
      : '#FAF7F2'
    : isDark
      ? '#374151'
      : '#F2EFE9';

  const leftFill = highlighted
    ? '#EEAE9B'
    : isDark
      ? '#27303F'
      : '#DED9D0';

  const rightFill = highlighted
    ? 'url(#iso-hatch-terracotta)'
    : isDark
      ? '#1F2937'
      : '#CEC8BE';

  const stroke = highlighted
    ? isDark
      ? '#18181B'
      : '#292524'
    : isDark
      ? '#4B5563'
      : '#9CA3AF';

  return (
    <IsoBox
      u0={u}
      v0={v}
      z0={z}
      du={0.72}
      dv={0.72}
      dz={0.44}
      topFill={topFill}
      leftFill={leftFill}
      rightFill={rightFill}
      stroke={stroke}
      strokeWidth={highlighted ? 1.15 : 0.9}
    />
  );
}

export function BigOIsometricStage({ stepSpec, onJumpToStep }: BigOIsometricStageProps) {
  const svgW = 740;
  const svgH = 485;
  const tier = stepSpec.activeTier;

  // Determine input-only phase vs 4-tier comparison phase
  const isInputPhase = tier === 'input-2' || tier === 'input-4' || tier === 'input-8';
  const inputCount = tier === 'input-2' ? 2 : tier === 'input-4' ? 4 : 8;

  // Generate subtle isometric diamond background grid lines (30deg and -30deg)
  const gridLines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const stepPx = 36;
  for (let offset = -520; offset <= 1200; offset += stepPx) {
    // Down-right (+30 deg)
    gridLines.push({
      x1: offset,
      y1: 0,
      x2: offset + svgH / Math.tan(Math.PI / 6),
      y2: svgH,
    });
    // Up-right (-30 deg)
    gridLines.push({
      x1: offset,
      y1: svgH,
      x2: offset + svgH / Math.tan(Math.PI / 6),
      y2: 0,
    });
  }

  // Helper to get skewed text matrix on front-left (+u) isometric wall
  const leftWallTextTransform = (u: number, v: number, z: number) => {
    const [tx, ty] = iso(u, v, z);
    // +u moves right by 0.866 and down by 0.5 => slope dy/dx = 0.5 / 0.866 = 0.57735
    return `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) matrix(0.866, 0.5, 0, 1, 0, 0)`;
  };

  // Helper to get skewed text matrix on top horizontal plane along +u
  const topPlaneTextTransform = (u: number, v: number, z: number) => {
    const [tx, ty] = iso(u, v, z);
    return `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) matrix(0.866, 0.5, -0.866, 0.5, 0, 0)`;
  };

  const renderCallout = (
    anchor: [number, number],
    badgePos: [number, number],
    label: string,
    active: boolean,
    onClick?: () => void
  ) => {
    const bw = Math.max(66, label.length * 7.4 + 18);
    const bh = 28;
    return (
      <g onClick={onClick} className={onClick ? 'cursor-pointer' : undefined}>
        <line
          x1={anchor[0]}
          y1={anchor[1]}
          x2={badgePos[0]}
          y2={badgePos[1]}
          stroke={active ? '#D15A3E' : '#8C857B'}
          strokeWidth={1.3}
        />
        <circle
          cx={anchor[0]}
          cy={anchor[1]}
          r={3.2}
          fill={active ? '#D15A3E' : '#1C1917'}
        />
        <rect
          x={badgePos[0] - bw / 2}
          y={badgePos[1] - bh / 2}
          width={bw}
          height={bh}
          rx={7}
          fill={active ? '#D15A3E' : '#FAF8F4'}
          stroke={active ? '#B8442A' : '#DCD6CC'}
          strokeWidth={1.2}
        />
        <text
          x={badgePos[0]}
          y={badgePos[1] + 4.5}
          textAnchor="middle"
          className={`font-sans text-xs font-semibold ${
            active ? 'fill-white' : 'fill-[#3D3934]'
          }`}
        >
          {label}
        </text>
      </g>
    );
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#FAF8F3] shadow-[0_1px_3px_rgba(28,25,23,0.04)] dark:border-slate-800 dark:bg-[#0F172A]">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label={stepSpec.headline}
      >
        <defs>
          <pattern
            id="iso-hatch-terracotta"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <rect width="7" height="7" fill="#FAF8F3" />
            <line x1="0" y1="0" x2="0" y2="7" stroke="#D15A3E" strokeWidth="3.2" />
          </pattern>

          <pattern
            id="iso-hatch-stone"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <rect width="7" height="7" fill="#ECE8DF" />
            <line x1="0" y1="0" x2="0" y2="7" stroke="#C8C1B6" strokeWidth="2.5" />
          </pattern>
        </defs>

        {/* Isometric Diamond Grid Background */}
        <g className="opacity-65 dark:opacity-20">
          {gridLines.map((ln, idx) => (
            <line
              key={idx}
              x1={ln.x1}
              y1={ln.y1}
              x2={ln.x2}
              y2={ln.y2}
              stroke="#E6E1D6"
              strokeWidth={1}
            />
          ))}
        </g>

        {/* PHASE A: Steps 1–3 (Growing input n = 2 -> 4 -> 8) */}
        {isInputPhase && (() => {
          const uStart = 4.5 - inputCount / 2;
          const slabLen = inputCount + 0.8;
          return (
            <motion.g
              key={`input-${inputCount}`}
              initial={{ opacity: 0.7, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <IsoBox
                u0={uStart}
                v0={5.0}
                z0={0}
                du={slabLen}
                dv={2.0}
                dz={1.55}
                topFill="#FAF8F4"
                leftFill="#1C1917"
                rightFill="url(#iso-hatch-terracotta)"
                stroke="#1C1917"
                strokeWidth={1.6}
              />
              <text
                transform={leftWallTextTransform(uStart + slabLen / 2, 5.0, 0.55)}
                textAnchor="middle"
                className="fill-white font-sans text-[13px] font-bold"
              >
                Input (n = {inputCount})
              </text>

              {Array.from({ length: inputCount }, (_, i) => (
                <MiniCube
                  key={i}
                  u={uStart + 0.4 + i}
                  v={5.65}
                  z={1.55}
                  highlighted={true}
                  isDark={false}
                />
              ))}

              {renderCallout(
                iso(uStart + slabLen / 2, 6.4, 2.0),
                [iso(uStart + slabLen / 2, 6.4, 2.0)[0], 86],
                `n = ${inputCount}`,
                true
              )}
            </motion.g>
          );
        })()}

        {/* PHASE B: Steps 4–7 (All 4 Isometric Complexity Pedestals) */}
        {!isInputPhase && (
          <g>
            {/* 4. O(n²) Massive Back Pedestal */}
            {(() => {
              const active = tier === 'O(n²)';
              const visible = tier === 'O(n²)';
              // Show subtle outline preview even before step 7? In step 7 it's full; in steps 4-6 show subtle stone ghost or reveal at step 7
              // Looking at Byte-Sized Algorithms, earlier slabs appear as you step, and by step 7 all 4 are visible!
              // Even better: show all 4 pedestals in muted stone once unlocked, and allow clicking any pedestal!
              return (
                <motion.g
                  initial={{ opacity: 0.45 }}
                  animate={{ opacity: visible ? 1 : 0.45 }}
                  transition={{ duration: 0.28 }}
                  onClick={() => onJumpToStep(7)}
                  className="cursor-pointer"
                >
                  <IsoBox
                    u0={0.0}
                    v0={5.2}
                    z0={0}
                    du={8.9}
                    dv={8.9}
                    dz={2.35}
                    topFill={active ? '#FAF8F4' : '#ECE8DF'}
                    leftFill={active ? '#1C1917' : '#C9C3B8'}
                    rightFill={active ? 'url(#iso-hatch-terracotta)' : '#DBD5CB'}
                    stroke={active ? '#1C1917' : '#9B9489'}
                    strokeWidth={active ? 1.8 : 1.2}
                  />
                  <text
                    transform={leftWallTextTransform(4.45, 5.2, 0.95)}
                    textAnchor="middle"
                    className={`font-sans text-[14px] font-bold ${
                      active ? 'fill-white' : 'fill-[#57524A]'
                    }`}
                  >
                    O(n²)
                  </text>

                  {/* 8 x 8 = 64 Mini-Cubes (Back-to-front painter's order: high v -> low v, low u -> high u) */}
                  {Array.from({ length: 8 }, (_, rowIdx) => {
                    const vIndex = 7 - rowIdx; // back (highest v) first
                    return Array.from({ length: 8 }, (_, colIdx) => (
                      <MiniCube
                        key={`grid-${vIndex}-${colIdx}`}
                        u={0.55 + colIdx * 1.0}
                        v={5.75 + vIndex * 1.0}
                        z={2.35}
                        highlighted={active}
                        isDark={false}
                      />
                    ));
                  })}

                  {/* n = 8 Top Badge */}
                  {active &&
                    renderCallout(
                      iso(4.5, 13.5, 2.8),
                      [380, 62],
                      'n = 8',
                      true
                    )}

                  {/* 64 steps Right Badge */}
                  {renderCallout(
                    iso(8.9, 9.7, 1.2),
                    [620, 240],
                    '64 steps',
                    active,
                    () => onJumpToStep(7)
                  )}
                </motion.g>
              );
            })()}

            {/* 3. O(n) Linear Pedestal (8 cubes) */}
            {(() => {
              const active = tier === 'O(n)';
              return (
                <g onClick={() => onJumpToStep(6)} className="cursor-pointer">
                  <IsoBox
                    u0={0.0}
                    v0={2.5}
                    z0={0}
                    du={8.9}
                    dv={2.0}
                    dz={1.45}
                    topFill={active ? '#FAF8F4' : '#ECE8DF'}
                    leftFill={active ? '#1C1917' : '#CBC5BA'}
                    rightFill={active ? 'url(#iso-hatch-terracotta)' : '#DDD7CD'}
                    stroke={active ? '#1C1917' : '#9B9489'}
                    strokeWidth={active ? 1.7 : 1.2}
                  />
                  <text
                    transform={topPlaneTextTransform(4.5, 4.15, 1.48)}
                    textAnchor="middle"
                    className={`font-sans text-[12px] font-bold ${
                      active ? 'fill-[#1C1917]' : 'fill-[#78716A]'
                    }`}
                  >
                    O(n)
                  </text>

                  {Array.from({ length: 8 }, (_, i) => (
                    <MiniCube
                      key={`lin-${i}`}
                      u={0.55 + i * 1.0}
                      v={2.8}
                      z={1.45}
                      highlighted={active}
                      isDark={false}
                    />
                  ))}

                  {renderCallout(
                    iso(8.9, 3.3, 0.7),
                    [500, 326],
                    '8 steps',
                    active,
                    () => onJumpToStep(6)
                  )}
                </g>
              );
            })()}

            {/* 2. O(log n) Logarithmic Pedestal (3 cubes) */}
            {(() => {
              const active = tier === 'O(log n)';
              return (
                <g onClick={() => onJumpToStep(5)} className="cursor-pointer">
                  <IsoBox
                    u0={2.2}
                    v0={0.35}
                    z0={0}
                    du={4.2}
                    dv={1.55}
                    dz={0.95}
                    topFill={active ? '#FAF8F4' : '#ECE8DF'}
                    leftFill={active ? '#1C1917' : '#CBC5BA'}
                    rightFill={active ? 'url(#iso-hatch-terracotta)' : '#DDD7CD'}
                    stroke={active ? '#1C1917' : '#9B9489'}
                    strokeWidth={active ? 1.7 : 1.2}
                  />
                  <text
                    transform={leftWallTextTransform(3.2, 0.35, 0.36)}
                    textAnchor="middle"
                    className={`font-sans text-[11px] font-bold ${
                      active ? 'fill-white' : 'fill-[#6D675E]'
                    }`}
                  >
                    O(log n)
                  </text>

                  {Array.from({ length: 3 }, (_, i) => (
                    <MiniCube
                      key={`log-${i}`}
                      u={2.75 + i * 1.05}
                      v={0.75}
                      z={0.95}
                      highlighted={active}
                      isDark={false}
                    />
                  ))}

                  {renderCallout(
                    iso(6.4, 1.0, 0.45),
                    [414, 376],
                    '3 steps',
                    active,
                    () => onJumpToStep(5)
                  )}
                </g>
              );
            })()}

            {/* 1. O(1) Constant Pedestal (1 cube) */}
            {(() => {
              const active = tier === 'O(1)';
              return (
                <g onClick={() => onJumpToStep(4)} className="cursor-pointer">
                  <IsoBox
                    u0={3.3}
                    v0={-1.35}
                    z0={0}
                    du={1.85}
                    dv={1.3}
                    dz={0.62}
                    topFill={active ? '#FAF8F4' : '#ECE8DF'}
                    leftFill={active ? '#1C1917' : '#CBC5BA'}
                    rightFill={active ? 'url(#iso-hatch-terracotta)' : '#DDD7CD'}
                    stroke={active ? '#1C1917' : '#9B9489'}
                    strokeWidth={active ? 1.7 : 1.2}
                  />
                  <text
                    transform={leftWallTextTransform(4.2, -1.35, 0.22)}
                    textAnchor="middle"
                    className={`font-sans text-[11px] font-bold ${
                      active ? 'fill-white' : 'fill-[#6D675E]'
                    }`}
                  >
                    O(1)
                  </text>

                  <MiniCube u={3.85} v={-1.05} z={0.62} highlighted={active} isDark={false} />

                  {renderCallout(
                    iso(5.15, -0.7, 0.3),
                    [332, 424],
                    '1 step',
                    active,
                    () => onJumpToStep(4)
                  )}
                </g>
              );
            })()}
          </g>
        )}
      </svg>
    </div>
  );
}
