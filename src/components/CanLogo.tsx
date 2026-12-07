"use client";

import React, { useEffect, useRef } from "react";
import { rig } from "@/lib/rig";

interface CanLogoProps {
  className?: string;
  size?: number;
  liquidLevel?: number;
  color?: string;
  showWordmark?: boolean;
}

export function CanLogo({
  className = "",
  size = 44,
  liquidLevel = 0.72,
  color = "var(--accent)",
  showWordmark = true,
}: CanLogoProps) {
  const wave1Ref = useRef<SVGPathElement>(null);
  const wave2Ref = useRef<SVGPathElement>(null);

  // Forever liquid slosh simulation
  useEffect(() => {
    let raf = 0;
    let angle = 0;
    let angVel = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const target = Math.max(-0.35, Math.min(0.35, rig.smoothVel * 0.00025));
      const stiffness = 36;
      const damping = 5.5;
      angVel += ((target - angle) * stiffness - angVel * damping) * dt;
      angle += angVel * dt;

      const baseY = 120 - liquidLevel * 76;
      const tilt = angle * 18;
      const w1 = `M 12 ${baseY - tilt} Q 34 ${baseY - 5 - tilt * 0.4} 50 ${baseY} T 88 ${baseY + tilt} L 88 128 L 12 128 Z`;
      const w2 = `M 12 ${baseY + 4 + tilt * 0.7} Q 34 ${baseY + 8} 50 ${baseY + 3} T 88 ${baseY + 4 - tilt * 0.7} L 88 128 L 12 128 Z`;

      if (wave1Ref.current) wave1Ref.current.setAttribute("d", w1);
      if (wave2Ref.current) wave2Ref.current.setAttribute("d", w2);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [liquidLevel]);

  const clipId = React.useId();

  return (
    <svg
      viewBox="0 0 100 140"
      width={size}
      height={size * 1.4}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M 22 24 L 78 24 L 84 36 L 84 118 Q 84 126 74 126 L 26 126 Q 16 126 16 118 L 16 36 Z" />
        </clipPath>
      </defs>

      {/* Clipped interior */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="14" y="20" width="72" height="110" fill="#f2ece1" />
        <rect x="14" y="20" width="72" height="110" fill={color} opacity="0.22" />
        <path ref={wave2Ref} fill="#f59e0b" opacity="0.55" />
        <path ref={wave1Ref} fill="#fbbf24" opacity="0.88" />

        {/* 9 rising bubbles */}
        {[24, 34, 46, 56, 68, 76, 39, 61, 50].map((bx, i) => (
          <circle
            key={i}
            cx={bx}
            cy={70 + ((i * 19) % 45)}
            r={1.6 + (i % 3) * 0.7}
            fill="#ffffff"
            opacity="0.7"
          />
        ))}

        {/* Bottom band */}
        <rect x="14" y="114" width="72" height="14" fill="#16120e" opacity="0.16" />
        {/* White shine bar */}
        <rect x="22" y="34" width="6" height="82" rx="3" fill="#ffffff" opacity="0.55" />
      </g>

      {/* Can outline */}
      <path
        d="M 22 24 L 78 24 L 84 36 L 84 118 Q 84 126 74 126 L 26 126 Q 16 126 16 118 L 16 36 Z"
        fill="none"
        stroke="#16120e"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Lid strip */}
      <rect
        x="21"
        y="18"
        width="58"
        height="7"
        rx="3.5"
        fill="#d9dde2"
        stroke="#16120e"
        strokeWidth="3.5"
      />
      {/* Pull tab */}
      <path
        d="M 44 18 L 44 10 Q 50 7 56 10 L 56 18"
        fill="none"
        stroke="#16120e"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Curved opening slot */}
      <path
        d="M 35 28 Q 50 32 65 28"
        fill="none"
        stroke="#16120e"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {showWordmark && (
        <g transform="translate(50, 74) rotate(-8)">
          {/* Thick paper stroke underneath */}
          <text
            x="0"
            y="-4"
            textAnchor="middle"
            className="font-logo"
            fontSize="15"
            fontWeight="700"
            stroke="#f2ece1"
            strokeWidth="5.5"
            strokeLinejoin="round"
            fill="#f2ece1"
          >
            Namma
          </text>
          <text
            x="0"
            y="12"
            textAnchor="middle"
            className="font-logo"
            fontSize="11.5"
            fontWeight="700"
            stroke="#f2ece1"
            strokeWidth="5"
            strokeLinejoin="round"
            fill="#f2ece1"
          >
            Juice Can
          </text>
          {/* Coloured fill on top */}
          <text
            x="0"
            y="-4"
            textAnchor="middle"
            className="font-logo"
            fontSize="15"
            fontWeight="700"
            fill={color}
          >
            Namma
          </text>
          <text
            x="0"
            y="12"
            textAnchor="middle"
            className="font-logo"
            fontSize="11.5"
            fontWeight="700"
            fill="#e9a800"
          >
            Juice Can
          </text>
        </g>
      )}
    </svg>
  );
}
