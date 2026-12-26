import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ForegroundPose, ShadowMetaphor } from "../types";

interface StickFigureLayerProps {
  color: string;
  shadowColor?: string;
  foregroundPose: ForegroundPose;
  shadowMetaphor: ShadowMetaphor;
  sceneFrame: number;
  sceneDurationFrames: number;
}

interface DustParticle {
  xPercent: number;
  startYPercent: number;
  size: number;
  speed: number;
  opacity: number;
  driftAmp: number;
  phase: number;
}

const DUST_PARTICLES: DustParticle[] = [
  { xPercent: 12, startYPercent: 88, size: 3.5, speed: 0.22, opacity: 0.18, driftAmp: 10, phase: 0.4 },
  { xPercent: 21, startYPercent: 72, size: 2.5, speed: 0.16, opacity: 0.14, driftAmp: 8, phase: 1.2 },
  { xPercent: 29, startYPercent: 94, size: 4.5, speed: 0.26, opacity: 0.24, driftAmp: 14, phase: 2.1 },
  { xPercent: 36, startYPercent: 61, size: 3.0, speed: 0.19, opacity: 0.16, driftAmp: 9, phase: 3.0 },
  { xPercent: 44, startYPercent: 82, size: 5.0, speed: 0.24, opacity: 0.22, driftAmp: 12, phase: 0.9 },
  { xPercent: 52, startYPercent: 49, size: 2.8, speed: 0.15, opacity: 0.13, driftAmp: 7, phase: 4.2 },
  { xPercent: 59, startYPercent: 91, size: 4.0, speed: 0.28, opacity: 0.26, driftAmp: 11, phase: 1.7 },
  { xPercent: 67, startYPercent: 68, size: 3.2, speed: 0.21, opacity: 0.19, driftAmp: 13, phase: 2.8 },
  { xPercent: 74, startYPercent: 85, size: 4.8, speed: 0.25, opacity: 0.25, driftAmp: 10, phase: 5.1 },
  { xPercent: 82, startYPercent: 56, size: 2.6, speed: 0.17, opacity: 0.15, driftAmp: 8, phase: 0.7 },
  { xPercent: 88, startYPercent: 77, size: 3.8, speed: 0.23, opacity: 0.21, driftAmp: 12, phase: 3.6 },
  { xPercent: 16, startYPercent: 38, size: 3.0, speed: 0.18, opacity: 0.14, driftAmp: 9, phase: 4.8 },
  { xPercent: 25, startYPercent: 29, size: 4.2, speed: 0.20, opacity: 0.20, driftAmp: 11, phase: 2.3 },
  { xPercent: 39, startYPercent: 43, size: 2.5, speed: 0.14, opacity: 0.12, driftAmp: 6, phase: 5.6 },
  { xPercent: 63, startYPercent: 34, size: 3.6, speed: 0.22, opacity: 0.17, driftAmp: 10, phase: 1.1 },
  { xPercent: 79, startYPercent: 41, size: 5.2, speed: 0.27, opacity: 0.28, driftAmp: 14, phase: 3.9 },
  { xPercent: 91, startYPercent: 25, size: 3.1, speed: 0.19, opacity: 0.16, driftAmp: 8, phase: 2.5 },
  { xPercent: 8, startYPercent: 53, size: 4.0, speed: 0.21, opacity: 0.20, driftAmp: 12, phase: 4.4 },
];

function darkenHexColor(hex: string, factor = 0.58): string {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return hex;
  }
  const r = Math.round(parseInt(clean.slice(0, 2), 16) * factor);
  const g = Math.round(parseInt(clean.slice(2, 4), 16) * factor);
  const b = Math.round(parseInt(clean.slice(4, 6), 16) * factor);
  return `#${r.toString(16).padStart(2, "0")}${g
    .toString(16)
    .padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function renderShadowMetaphor(
  metaphor: ShadowMetaphor,
  fill: string
): React.ReactNode {
  switch (metaphor) {
    case "looming_giant":
      return (
        <g fill={fill}>
          <circle cx="200" cy="72" r="42" />
          <path d="M120 130 C120 112 280 112 280 130 L254 326 L146 326 Z" />
          <path d="M120 136 C86 148 68 210 74 286 C76 300 100 300 104 284 L118 186 Z" />
          <path d="M280 136 C314 148 332 210 326 286 C324 300 300 300 296 284 L282 186 Z" />
        </g>
      );

    case "watching_eye":
      return (
        <g fill={fill}>
          <path
            fillRule="evenodd"
            d="M36 180 C94 98 306 98 364 180 C306 262 94 262 36 180 Z M200 130 A50 50 0 1 0 200 230 A50 50 0 1 0 200 130 Z"
          />
          <circle cx="200" cy="180" r="23" />
        </g>
      );

    case "crowd_watching":
      return (
        <g fill={fill}>
          <circle cx="58" cy="152" r="19" />
          <path d="M32 180 C32 168 84 168 84 180 L80 314 L36 314 Z" />
          <circle cx="126" cy="130" r="22" />
          <path d="M96 162 C96 148 156 148 156 162 L150 320 L102 320 Z" />
          <circle cx="200" cy="112" r="25" />
          <path d="M164 146 C164 130 236 130 236 146 L228 326 L172 326 Z" />
          <circle cx="274" cy="130" r="22" />
          <path d="M244 162 C244 148 304 148 304 162 L298 320 L250 320 Z" />
          <circle cx="342" cy="152" r="19" />
          <path d="M316 180 C316 168 368 168 368 180 L364 314 L320 314 Z" />
        </g>
      );

    case "heavy_weight":
      return (
        <g fill={fill}>
          {/* Crisp hanging chain/rope links */}
          <rect x="195" y="14" width="10" height="24" rx="5" />
          <path
            fillRule="evenodd"
            d="M190 46 A10 14 0 1 1 210 46 L210 64 A10 14 0 1 1 190 64 Z M195 49 L195 61 A5 7 0 1 0 205 61 L205 49 A5 7 0 1 0 195 49 Z"
          />
          {/* Sharp top handle ring */}
          <path
            fillRule="evenodd"
            d="M168 94 A32 32 0 1 1 232 94 A32 32 0 1 1 168 94 Z M184 94 A16 16 0 1 0 216 94 A16 16 0 1 0 184 94 Z"
          />
          {/* Heavy trapezoidal weight / anvil */}
          <path
            fillRule="evenodd"
            d="M116 120 L284 120 L322 274 C324 286 314 296 302 296 L98 296 C86 296 76 286 78 274 Z M148 160 L252 160 L258 176 L142 176 Z"
          />
        </g>
      );

    case "windup_key":
      return (
        <g fill={fill} transform="rotate(-18 200 185)">
          <rect x="184" y="166" width="32" height="154" rx="14" />
          <rect x="174" y="294" width="52" height="18" rx="9" />
          <path
            fillRule="evenodd"
            d="M122 116 A54 54 0 1 1 200 162 A54 54 0 1 1 122 116 Z M132 116 A28 28 0 1 0 184 134 A28 28 0 1 0 132 116 Z"
          />
          <path
            fillRule="evenodd"
            d="M200 116 A54 54 0 1 1 278 162 A54 54 0 1 1 200 116 Z M216 116 A28 28 0 1 0 268 134 A28 28 0 1 0 216 116 Z"
          />
        </g>
      );

    case "empty_wallet":
      return (
        <g fill={fill}>
          {/* Folded wallet body with sharp open slot cutout */}
          <g transform="rotate(-12 190 215)">
            {/* Back flap */}
            <path d="M74 136 C74 122 86 110 100 110 L268 92 C282 90 294 102 294 116 L294 148 L74 148 Z" />
            {/* Main folded pocket with clasp & empty slot */}
            <path
              fillRule="evenodd"
              d="M72 146 L298 146 C310 146 320 156 320 168 L320 268 C320 280 310 290 298 290 L94 290 C82 290 72 280 72 268 Z M102 174 L288 174 L288 202 L102 202 Z M264 218 L320 218 L320 246 L264 246 C256 246 250 240 250 232 C250 224 256 218 264 218 Z"
            />
          </g>
          {/* Escaping bill silhouette */}
          <g transform="rotate(18 242 92)">
            <path
              fillRule="evenodd"
              d="M198 66 L286 66 L286 116 L198 116 Z M242 77 A14 14 0 1 0 242 105 A14 14 0 1 0 242 77 Z"
            />
          </g>
          {/* Tiny escaping coins & motion lines */}
          <circle cx="152" cy="76" r="13" />
          <circle cx="326" cy="116" r="10" />
          <rect x="174" y="102" width="6" height="28" rx="3" transform="rotate(-14 177 116)" />
          <rect x="292" y="122" width="6" height="24" rx="3" transform="rotate(24 295 134)" />
        </g>
      );

    case "rising_stairs":
      return (
        <g fill={fill}>
          <path d="M44 334 L44 282 L106 282 L106 230 L168 230 L168 178 L230 178 L230 126 L292 126 L292 74 L356 74 L356 334 Z" />
        </g>
      );

    case "reaching_arms":
      return (
        <g fill={fill}>
          <path d="M16 118 L150 156 C164 160 168 176 156 184 L132 196 L16 150 Z" />
          <path d="M16 216 L160 222 C174 223 178 242 164 250 L136 258 L16 248 Z" />
          <path d="M384 110 L250 152 C236 156 232 172 244 180 L270 192 L384 142 Z" />
          <path d="M384 210 L240 218 C226 219 222 238 236 246 L264 254 L384 242 Z" />
        </g>
      );
  }
}

function renderForegroundPose(
  pose: ForegroundPose,
  fill: string,
  headTiltDeg: number
): React.ReactNode {
  switch (pose) {
    case "standing_calm":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg} 120 72)`}>
            <circle cx="120" cy="68" r="26" />
          </g>
          <path d="M96 106 C96 98 144 98 144 106 L138 214 C138 220 102 220 102 214 Z" />
          <path d="M96 108 C84 114 78 158 82 204 C83 212 94 212 95 204 L98 134 Z" />
          <path d="M144 108 C156 114 162 158 158 204 C157 212 146 212 145 204 L142 134 Z" />
          <path d="M104 212 L117 212 L113 324 C112 332 98 332 98 324 Z" />
          <path d="M123 212 L136 212 L142 324 C142 332 128 332 127 324 Z" />
        </g>
      );

    case "looking_phone":
      return (
        <g fill={fill}>
          <g transform={`rotate(${14 + headTiltDeg} 120 78)`}>
            <circle cx="124" cy="76" r="26" />
          </g>
          <path d="M96 110 C96 102 142 102 142 110 L137 214 L103 214 Z" />
          <path d="M98 114 L84 166 C82 174 88 180 96 180 L132 174 C138 173 138 162 130 162 L102 165 L110 124 Z" />
          <path d="M140 114 L152 162 C154 170 148 176 140 176 L124 172 L124 160 L138 162 L130 124 Z" />
          <rect
            x="130"
            y="142"
            width="14"
            height="28"
            rx="3"
            transform="rotate(14 137 156)"
          />
          <path d="M104 212 L117 212 L114 324 C114 332 100 332 100 324 Z" />
          <path d="M123 212 L136 212 L140 324 C140 332 126 332 126 324 Z" />
        </g>
      );

    case "head_down":
      return (
        <g fill={fill}>
          <g transform={`rotate(${22 + headTiltDeg} 124 94)`}>
            <circle cx="126" cy="92" r="25" />
          </g>
          <path d="M94 118 C96 106 142 108 144 120 L138 218 L102 218 Z" />
          <path d="M94 120 C82 132 82 182 88 224 C90 232 100 230 100 222 L98 144 Z" />
          <path d="M144 120 C156 132 156 182 150 224 C148 232 138 230 138 222 L140 144 Z" />
          <path d="M104 214 L117 214 L114 324 C114 332 100 332 100 324 Z" />
          <path d="M123 214 L136 214 L140 324 C140 332 126 332 126 324 Z" />
        </g>
      );

    case "hands_on_head":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg} 120 72)`}>
            <circle cx="120" cy="70" r="25" />
          </g>
          <path d="M96 106 C96 98 144 98 144 106 L138 214 L102 214 Z" />
          <path d="M98 110 L66 94 C58 90 58 80 66 74 L96 60 C102 58 106 68 100 72 L78 84 L102 98 Z" />
          <path d="M142 110 L174 94 C182 90 182 80 174 74 L144 60 C138 58 134 68 140 72 L162 84 L138 98 Z" />
          <path d="M104 212 L117 212 L113 324 C113 332 99 332 99 324 Z" />
          <path d="M123 212 L136 212 L141 324 C141 332 127 332 127 324 Z" />
        </g>
      );

    case "walking_away":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg} 118 70)`}>
            <circle cx="118" cy="68" r="25" />
          </g>
          <path d="M98 104 C98 96 138 98 140 106 L134 210 L102 210 Z" />
          <path d="M102 112 L74 172 C70 180 80 186 85 178 L110 128 Z" />
          <path d="M138 112 L162 174 C165 182 154 186 150 178 L130 128 Z" />
          <path d="M104 206 L118 206 L88 320 C85 328 73 324 76 316 Z" />
          <path d="M120 206 L134 206 L160 320 C162 328 149 330 147 322 Z" />
        </g>
      );

    case "hugging_self":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg - 4} 120 74)`}>
            <circle cx="120" cy="72" r="25" />
          </g>
          <path d="M96 106 C96 98 144 98 144 106 L138 214 L102 214 Z" />
          <path d="M96 110 C82 122 86 146 104 154 L144 146 C152 144 150 132 142 134 L106 138 L98 122 Z" />
          <path d="M144 110 C158 124 154 154 134 162 L94 156 C86 154 88 142 96 144 L132 148 L142 126 Z" />
          <path d="M104 212 L117 212 L115 324 C115 332 102 332 102 324 Z" />
          <path d="M123 212 L136 212 L138 324 C138 332 125 332 125 324 Z" />
        </g>
      );

    case "sitting_bed":
      return (
        <g fill={fill}>
          <rect x="46" y="232" width="148" height="22" rx="8" />
          <rect x="54" y="254" width="14" height="72" rx="6" />
          <rect x="172" y="254" width="14" height="72" rx="6" />
          <g transform={`rotate(${10 + headTiltDeg} 110 104)`}>
            <circle cx="110" cy="102" r="24" />
          </g>
          <path d="M88 134 C88 126 128 126 130 136 L128 228 L92 228 Z" />
          <path d="M92 140 L84 192 C83 200 90 206 98 206 L138 206 C146 206 146 194 138 194 L100 194 L104 146 Z" />
          <path d="M122 214 L164 214 C174 214 180 222 180 232 L176 322 C176 330 162 330 162 322 L164 234 L122 234 Z" />
        </g>
      );

    case "thinking":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg - 6} 120 70)`}>
            <circle cx="120" cy="68" r="26" />
          </g>
          <path d="M96 106 C96 98 144 98 144 106 L138 214 L102 214 Z" />
          <path d="M96 112 L82 158 C80 166 86 172 94 172 L138 168 C146 167 146 155 138 156 L98 158 L106 120 Z" />
          <path d="M144 112 L164 146 C168 152 166 160 158 160 L144 160 L132 102 C130 94 140 90 144 98 L152 142 L140 120 Z" />
          <path d="M104 212 L117 212 L114 324 C114 332 100 332 100 324 Z" />
          <path d="M123 212 L136 212 L140 324 C140 332 126 332 126 324 Z" />
        </g>
      );
  }
}

export const StickFigureLayer: React.FC<StickFigureLayerProps> = ({
  color,
  shadowColor,
  foregroundPose,
  shadowMetaphor,
  sceneFrame,
  sceneDurationFrames,
}) => {
  const frame = useCurrentFrame();

  const resolvedShadowColor = shadowColor || darkenHexColor(color, 0.58);

  // Smooth slow Ken Burns zoom across the scene
  const kenBurnsScale = interpolate(
    sceneFrame,
    [0, Math.max(1, sceneDurationFrames)],
    [1.0, 1.07],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Crisp, higher-visibility shadow layer with subtle drifting motion
  const shadowScale = 1.84 + Math.sin(frame * 0.035) * 0.05;
  const shadowTranslateX = Math.cos(frame * 0.022) * 10;
  const shadowTranslateY = Math.sin(frame * 0.028) * 12;
  const shadowOpacity = 0.38 + Math.sin(frame * 0.04) * 0.05;

  // Gentle figure breathing/sway bob
  const fgBreathScaleY = 1 + Math.sin(frame * 0.065) * 0.016;
  const fgTranslateX = Math.cos(frame * 0.035) * 3;
  const fgTranslateY = Math.sin(frame * 0.065) * 4;
  const fgHeadTilt = Math.sin(frame * 0.045) * 2.5;

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${kenBurnsScale})`,
        transformOrigin: "center 55%",
      }}
    >
      {/* Floating Ambient Neon Dust Particles */}
      {DUST_PARTICLES.map((p, idx) => {
        const yPercent =
          ((p.startYPercent - frame * p.speed) % 100 + 100) % 100;
        const xOffset = Math.sin(frame * 0.025 + p.phase) * p.driftAmp;
        const pulseOpacity =
          p.opacity * (0.8 + 0.2 * Math.sin(frame * 0.05 + p.phase));

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${p.xPercent}%`,
              top: `${yPercent}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: "50%",
              backgroundColor: color,
              opacity: pulseOpacity,
              transform: `translateX(${xOffset}px)`,
              boxShadow: `0 0 ${p.size * 2.5}px ${color}`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Background Shadow Layer */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "43%",
          transform: `translate(-50%, -50%) translate(${shadowTranslateX}px, ${shadowTranslateY}px) scale(${shadowScale})`,
          opacity: shadowOpacity,
          filter: `blur(0.5px) drop-shadow(0 0 18px ${resolvedShadowColor})`,
          pointerEvents: "none",
        }}
      >
        <svg width="420" height="420" viewBox="0 0 400 400">
          {renderShadowMetaphor(shadowMetaphor, resolvedShadowColor)}
        </svg>
      </div>

      {/* Foreground Bright Layer */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "21%",
          transform: `translate(-50%, 0) translate(${fgTranslateX}px, ${fgTranslateY}px) scaleY(${fgBreathScaleY})`,
          transformOrigin: "bottom center",
          filter: `drop-shadow(0 0 18px ${color})`,
          pointerEvents: "none",
        }}
      >
        <svg width="320" height="480" viewBox="0 0 240 360">
          {renderForegroundPose(foregroundPose, color, fgHeadTilt)}
        </svg>
      </div>

      {/* Subtle Thin Horizon Floor Line */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "21%",
          transform: "translateX(-50%)",
          width: "68%",
          height: "2px",
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
