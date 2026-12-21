"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/lib/LanguageContext";

type CountryNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  lx: number;
  ly: number;
  anchor: "start" | "middle" | "end";
  isHub?: boolean;
  arcControl?: [number, number];
};

const HUB_X = 904;
const HUB_Y = 354;

const PRESENCE_COUNTRIES: CountryNode[] = [
  {
    id: "uae",
    label: "UAE",
    x: HUB_X,
    y: HUB_Y,
    lx: 964,
    ly: 342,
    anchor: "start",
    isHub: true,
  },
  {
    id: "uk",
    label: "UK",
    x: 646,
    y: 224,
    lx: 602,
    ly: 165,
    anchor: "end",
    arcControl: [765, 195],
  },
  {
    id: "bahrain",
    label: "Bahrain",
    x: 882,
    y: 338,
    lx: 810,
    ly: 235,
    anchor: "end",
    arcControl: [890, 336],
  },
  {
    id: "qatar",
    label: "Qatar",
    x: 890,
    y: 346,
    lx: 908,
    ly: 268,
    anchor: "start",
    arcControl: [898, 338],
  },
  {
    id: "ksa",
    label: "KSA",
    x: 858,
    y: 362,
    lx: 802,
    ly: 374,
    anchor: "end",
    arcControl: [880, 344],
  },
  {
    id: "oman",
    label: "Oman",
    x: 914,
    y: 374,
    lx: 924,
    ly: 442,
    anchor: "start",
    arcControl: [918, 358],
  },
  {
    id: "sudan",
    label: "Sudan",
    x: 804,
    y: 412,
    lx: 748,
    ly: 468,
    anchor: "end",
    arcControl: [840, 398],
  },
  {
    id: "uzbekistan",
    label: "Uzbekistan",
    x: 948,
    y: 255,
    lx: 985,
    ly: 188,
    anchor: "start",
    arcControl: [912, 290],
  },
  {
    id: "india",
    label: "India",
    x: 990,
    y: 378,
    lx: 1046,
    ly: 408,
    anchor: "start",
    arcControl: [956, 334],
  },
  {
    id: "china",
    label: "China",
    x: 1110,
    y: 295,
    lx: 1165,
    ly: 262,
    anchor: "start",
    arcControl: [1018, 272],
  },
];

export default function PresenceWorldMap() {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div className="presence-map-showcase" dir="ltr">
      <div className="presence-map-inner">
        <Image
          src="/images/presence-world-map.webp"
          alt={t("Skill Tech Global Presence Map")}
          width={1438}
          height={789}
          className="presence-map-base-img"
          priority
        />

        <svg
          viewBox="0 0 1438 789"
          className="presence-map-overlay"
          role="img"
          aria-label={t("Skill Tech Global Presence Map")}
        >
          <defs>
            <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="badgeShadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="4"
                floodColor="#0c1b47"
                floodOpacity="0.34"
              />
            </filter>
          </defs>

          {/* Glowing curved connection arcs from UAE hub to all other 9 countries */}
          {PRESENCE_COUNTRIES.filter((c) => !c.isHub && c.arcControl).map((c) => {
            const [cx, cy] = c.arcControl!;
            const d = `M ${HUB_X} ${HUB_Y} Q ${cx} ${cy} ${c.x} ${c.y}`;
            const isHighlighted = activeId === c.id || activeId === "uae";
            const isDimmed = activeId !== null && !isHighlighted;
            return (
              <g
                key={`arc-${c.id}`}
                style={{ opacity: isDimmed ? 0.28 : 1, transition: "opacity 0.22s ease" }}
              >
                <path
                  d={d}
                  fill="none"
                  stroke={isHighlighted ? "#ff6bb5" : "#38bdf8"}
                  strokeWidth={isHighlighted ? 4 : 2.6}
                  strokeOpacity={isHighlighted ? 0.95 : 0.78}
                  filter="url(#arcGlow)"
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={isHighlighted ? 1.8 : 1.2}
                  strokeDasharray="7 7"
                  className="presence-arc-flow"
                />
              </g>
            );
          })}

          {/* Crisp leader lines from country dot to label pill */}
          {PRESENCE_COUNTRIES.map((c) => {
            const isHighlighted = activeId === c.id;
            return (
              <line
                key={`leader-${c.id}`}
                x1={c.x}
                y1={c.y}
                x2={c.lx}
                y2={c.ly}
                stroke={c.isHub || isHighlighted ? "#e5097f" : "#ffffff"}
                strokeWidth={c.isHub || isHighlighted ? 2.4 : 1.8}
                strokeOpacity={0.92}
              />
            );
          })}

          {/* Country nodes (glowing dot + high-contrast readable pill label) */}
          {PRESENCE_COUNTRIES.map((c) => {
            const isActive = activeId === c.id;
            const isDimmed = activeId !== null && !isActive && !c.isHub;
            const labelText = c.label;
            const charWidth = 14;
            const pillW = Math.max(76, labelText.length * charWidth + 36);
            const pillH = 38;
            const pillX =
              c.anchor === "start"
                ? c.lx
                : c.anchor === "end"
                ? c.lx - pillW
                : c.lx - pillW / 2;
            const pillY = c.ly - pillH / 2;

            const isMagenta = Boolean(c.isHub || isActive);

            return (
              <g
                key={c.id}
                className="presence-node"
                onMouseEnter={() => setActiveId(c.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => setActiveId((prev) => (prev === c.id ? null : c.id))}
                style={{
                  cursor: "pointer",
                  opacity: isDimmed ? 0.5 : 1,
                  transition: "opacity 0.22s ease",
                }}
              >
                {/* Outer pulse / glow ring */}
                {c.isHub ? (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={22}
                    fill="#e5097f"
                    fillOpacity={0.32}
                    className="presence-hub-pulse"
                  />
                ) : (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isActive ? 16 : 11.5}
                    fill={isActive ? "#e5097f" : "#38bdf8"}
                    fillOpacity={0.32}
                  />
                )}

                {/* Marker Dot */}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={c.isHub ? 9 : isActive ? 8 : 6.2}
                  fill={isMagenta ? "#e5097f" : "#38bdf8"}
                  stroke="#ffffff"
                  strokeWidth={2.6}
                />

                {/* High-Contrast Pill Label */}
                <g filter="url(#badgeShadow)">
                  <rect
                    x={pillX}
                    y={pillY}
                    width={pillW}
                    height={pillH}
                    rx={19}
                    fill={isMagenta ? "#e5097f" : "#ffffff"}
                    stroke={isMagenta ? "#ffffff" : "#3351a3"}
                    strokeWidth={2.2}
                  />
                  {/* Small accent dot inside white pills */}
                  {!isMagenta && (
                    <circle
                      cx={pillX + 15}
                      cy={pillY + pillH / 2}
                      r={4.5}
                      fill="#e5097f"
                    />
                  )}
                  <text
                    x={isMagenta ? pillX + pillW / 2 : pillX + pillW / 2 + 6}
                    y={pillY + pillH / 2 + 1}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isMagenta ? "#ffffff" : "#1e3a8a"}
                    fontSize="20"
                    fontWeight="700"
                    fontFamily="Poppins, system-ui, sans-serif"
                    letterSpacing="0.4"
                  >
                    {labelText}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
