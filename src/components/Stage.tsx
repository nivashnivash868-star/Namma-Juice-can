"use client";

import React from "react";

interface StageProps {
  id?: string;
  heightVh: number;
  back?: React.ReactNode;
  front?: React.ReactNode;
  className?: string;
  dark?: boolean;
}

export function Stage({
  id,
  heightVh,
  back,
  front,
  className = "",
  dark = false,
}: StageProps) {
  return (
    <section
      id={id}
      data-stage={id}
      data-dark={dark ? "true" : "false"}
      className={`stage-section ${className}`}
      style={{ height: `${heightVh}vh` }}
    >
      <div className="stage-back">{back}</div>
      {front && <div className="stage-front">{front}</div>}
    </section>
  );
}
