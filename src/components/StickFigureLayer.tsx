import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ForegroundPose, ShadowMetaphor } from "../types";

interface StickFigureLayerProps {
  color: string;
  shadowColor?: string;
  foregroundPose: ForegroundPose;
  shadowMetaphor: ShadowMetaphor;
  sceneFrame: number;
}

function darkenHexColor(hex: string, factor = 0.45): string {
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
          {/* Giant rounded head */}
          <circle cx="200" cy="76" r="40" />
          {/* Broad towering torso */}
          <path d="M126 132 C126 116 274 116 274 132 L252 320 L148 320 Z" />
          {/* Massive looming arms */}
          <path d="M126 138 C94 148 74 205 80 278 C82 292 104 292 108 276 L122 184 Z" />
          <path d="M274 138 C306 148 326 205 320 278 C318 292 296 292 292 276 L278 184 Z" />
        </g>
      );

    case "watching_eye":
      return (
        <g fill={fill}>
          {/* Outer almond eye with iris cutout */}
          <path
            fillRule="evenodd"
            d="M40 180 C95 102 305 102 360 180 C305 258 95 258 40 180 Z M200 132 A48 48 0 1 0 200 228 A48 48 0 1 0 200 132 Z"
          />
          {/* Inner pupil */}
          <circle cx="200" cy="180" r="22" />
        </g>
      );

    case "crowd_watching":
      return (
        <g fill={fill}>
          {/* Far left figure */}
          <circle cx="62" cy="154" r="18" />
          <path d="M36 180 C36 170 88 170 88 180 L84 310 L40 310 Z" />
          {/* Mid left figure */}
          <circle cx="128" cy="134" r="21" />
          <path d="M98 164 C98 152 158 152 158 164 L152 315 L104 315 Z" />
          {/* Center taller figure */}
          <circle cx="200" cy="118" r="24" />
          <path d="M166 150 C166 136 234 136 234 150 L226 320 L174 320 Z" />
          {/* Mid right figure */}
          <circle cx="272" cy="134" r="21" />
          <path d="M242 164 C242 152 302 152 302 164 L296 315 L248 315 Z" />
          {/* Far right figure */}
          <circle cx="338" cy="154" r="18" />
          <path d="M312 180 C312 170 364 170 364 180 L360 310 L316 310 Z" />
        </g>
      );

    case "heavy_weight":
      return (
        <g fill={fill}>
          {/* Suspension tether */}
          <rect x="194" y="18" width="12" height="58" rx="6" />
          {/* Top ring */}
          <path
            fillRule="evenodd"
            d="M174 88 A26 26 0 1 1 226 88 A26 26 0 1 1 174 88 Z M188 88 A12 12 0 1 0 212 88 A12 12 0 1 0 188 88 Z"
          />
          {/* Heavy trapezoidal block / weight */}
          <path d="M114 114 L286 114 L318 268 C320 278 312 288 300 288 L100 288 C88 288 80 278 82 268 Z" />
        </g>
      );

    case "windup_key":
      return (
        <g fill={fill} transform="rotate(-18 200 180)">
          {/* Key shaft */}
          <rect x="184" y="170" width="32" height="146" rx="14" />
          {/* Left bow */}
          <path
            fillRule="evenodd"
            d="M126 118 A52 52 0 1 1 200 162 A52 52 0 1 1 126 118 Z M134 118 A28 28 0 1 0 184 134 A28 28 0 1 0 134 118 Z"
          />
          {/* Right bow */}
          <path
            fillRule="evenodd"
            d="M200 118 A52 52 0 1 1 274 162 A52 52 0 1 1 200 118 Z M216 118 A28 28 0 1 0 266 134 A28 28 0 1 0 216 118 Z"
          />
        </g>
      );

    case "empty_wallet":
      return (
        <g fill={fill} transform="rotate(-10 200 180)">
          {/* Back flap */}
          <path d="M84 128 C84 114 96 104 110 104 L284 82 C298 80 310 90 310 104 L310 242 C310 256 298 268 284 268 L110 268 C96 268 84 256 84 242 Z" />
          {/* Open front pocket with void cutout */}
          <path
            fillRule="evenodd"
            d="M92 146 L316 146 C326 146 334 154 334 164 L334 258 C334 270 324 280 312 280 L108 280 C96 280 86 270 86 258 L86 156 C86 150 88 146 92 146 Z M126 176 L292 176 L292 204 L126 204 Z"
          />
          {/* Small falling void drop */}
          <circle cx="210" cy="322" r="10" />
        </g>
      );

    case "rising_stairs":
      return (
        <g fill={fill}>
          <path d="M46 332 L46 282 L108 282 L108 232 L170 232 L170 182 L232 182 L232 132 L294 132 L294 82 L356 82 L356 332 Z" />
        </g>
      );

    case "reaching_arms":
      return (
        <g fill={fill}>
          {/* Left upper arm */}
          <path d="M16 122 L148 158 C162 162 166 178 154 186 L130 198 L16 154 Z" />
          {/* Left lower arm */}
          <path d="M16 218 L158 224 C172 225 176 244 162 252 L134 260 L16 250 Z" />
          {/* Right upper arm */}
          <path d="M384 114 L252 154 C238 158 234 174 246 182 L272 194 L384 146 Z" />
          {/* Right lower arm */}
          <path d="M384 212 L242 220 C228 221 224 240 238 248 L266 256 L384 244 Z" />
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
          {/* Tapered torso */}
          <path d="M96 106 C96 98 144 98 144 106 L138 214 C138 220 102 220 102 214 Z" />
          {/* Left arm */}
          <path d="M96 108 C84 114 78 158 82 204 C83 212 94 212 95 204 L98 134 Z" />
          {/* Right arm */}
          <path d="M144 108 C156 114 162 158 158 204 C157 212 146 212 145 204 L142 134 Z" />
          {/* Left leg */}
          <path d="M104 212 L117 212 L113 324 C112 332 98 332 98 324 Z" />
          {/* Right leg */}
          <path d="M123 212 L136 212 L142 324 C142 332 128 332 127 324 Z" />
        </g>
      );

    case "looking_phone":
      return (
        <g fill={fill}>
          {/* Head tilted downward */}
          <g transform={`rotate(${14 + headTiltDeg} 120 78)`}>
            <circle cx="124" cy="76" r="26" />
          </g>
          {/* Torso */}
          <path d="M96 110 C96 102 142 102 142 110 L137 214 L103 214 Z" />
          {/* Arms bent forward holding phone */}
          <path d="M98 114 L84 166 C82 174 88 180 96 180 L132 174 C138 173 138 162 130 162 L102 165 L110 124 Z" />
          <path d="M140 114 L152 162 C154 170 148 176 140 176 L124 172 L124 160 L138 162 L130 124 Z" />
          {/* Phone */}
          <rect
            x="130"
            y="142"
            width="14"
            height="28"
            rx="3"
            transform="rotate(14 137 156)"
          />
          {/* Legs */}
          <path d="M104 212 L117 212 L114 324 C114 332 100 332 100 324 Z" />
          <path d="M123 212 L136 212 L140 324 C140 332 126 332 126 324 Z" />
        </g>
      );

    case "head_down":
      return (
        <g fill={fill}>
          {/* Bowed head */}
          <g transform={`rotate(${22 + headTiltDeg} 124 94)`}>
            <circle cx="126" cy="92" r="25" />
          </g>
          {/* Slightly hunched torso */}
          <path d="M94 118 C96 106 142 108 144 120 L138 218 L102 218 Z" />
          {/* Heavy hanging arms */}
          <path d="M94 120 C82 132 82 182 88 224 C90 232 100 230 100 222 L98 144 Z" />
          <path d="M144 120 C156 132 156 182 150 224 C148 232 138 230 138 222 L140 144 Z" />
          {/* Legs */}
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
          {/* Torso */}
          <path d="M96 106 C96 98 144 98 144 106 L138 214 L102 214 Z" />
          {/* Left arm flared up to head */}
          <path d="M98 110 L66 94 C58 90 58 80 66 74 L96 60 C102 58 106 68 100 72 L78 84 L102 98 Z" />
          {/* Right arm flared up to head */}
          <path d="M142 110 L174 94 C182 90 182 80 174 74 L144 60 C138 58 134 68 140 72 L162 84 L138 98 Z" />
          {/* Legs */}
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
          {/* Angled stride torso */}
          <path d="M98 104 C98 96 138 98 140 106 L134 210 L102 210 Z" />
          {/* Swinging back arm */}
          <path d="M102 112 L74 172 C70 180 80 186 85 178 L110 128 Z" />
          {/* Swinging front arm */}
          <path d="M138 112 L162 174 C165 182 154 186 150 178 L130 128 Z" />
          {/* Back leg */}
          <path d="M104 206 L118 206 L88 320 C85 328 73 324 76 316 Z" />
          {/* Front leg */}
          <path d="M120 206 L134 206 L160 320 C162 328 149 330 147 322 Z" />
        </g>
      );

    case "hugging_self":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg - 4} 120 74)`}>
            <circle cx="120" cy="72" r="25" />
          </g>
          {/* Torso */}
          <path d="M96 106 C96 98 144 98 144 106 L138 214 L102 214 Z" />
          {/* Wrapped left arm across chest */}
          <path d="M96 110 C82 122 86 146 104 154 L144 146 C152 144 150 132 142 134 L106 138 L98 122 Z" />
          {/* Wrapped right arm across chest */}
          <path d="M144 110 C158 124 154 154 134 162 L94 156 C86 154 88 142 96 144 L132 148 L142 126 Z" />
          {/* Close legs */}
          <path d="M104 212 L117 212 L115 324 C115 332 102 332 102 324 Z" />
          <path d="M123 212 L136 212 L138 324 C138 332 125 332 125 324 Z" />
        </g>
      );

    case "sitting_bed":
      return (
        <g fill={fill}>
          {/* Minimal bed / ledge block */}
          <rect x="46" y="232" width="148" height="22" rx="8" />
          <rect x="54" y="254" width="14" height="72" rx="6" />
          <rect x="172" y="254" width="14" height="72" rx="6" />
          {/* Head */}
          <g transform={`rotate(${10 + headTiltDeg} 110 104)`}>
            <circle cx="110" cy="102" r="24" />
          </g>
          {/* Seated torso */}
          <path d="M88 134 C88 126 128 126 130 136 L128 228 L92 228 Z" />
          {/* Arms resting on lap */}
          <path d="M92 140 L84 192 C83 200 90 206 98 206 L138 206 C146 206 146 194 138 194 L100 194 L104 146 Z" />
          {/* Bent legs */}
          <path d="M122 214 L164 214 C174 214 180 222 180 232 L176 322 C176 330 162 330 162 322 L164 234 L122 234 Z" />
        </g>
      );

    case "thinking":
      return (
        <g fill={fill}>
          <g transform={`rotate(${headTiltDeg - 6} 120 70)`}>
            <circle cx="120" cy="68" r="26" />
          </g>
          {/* Torso */}
          <path d="M96 106 C96 98 144 98 144 106 L138 214 L102 214 Z" />
          {/* Left arm crossed at waist */}
          <path d="M96 112 L82 158 C80 166 86 172 94 172 L138 168 C146 167 146 155 138 156 L98 158 L106 120 Z" />
          {/* Right arm raised with hand on chin */}
          <path d="M144 112 L164 146 C168 152 166 160 158 160 L144 160 L132 102 C130 94 140 90 144 98 L152 142 L140 120 Z" />
          {/* Legs */}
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
}) => {
  const frame = useCurrentFrame();

  const resolvedShadowColor = shadowColor || darkenHexColor(color, 0.45);

  const sceneOpacity = interpolate(sceneFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slow ominous breathing/looming motion for background shadow
  const shadowScale = 1.82 + Math.sin(frame * 0.035) * 0.06;
  const shadowTranslateY = Math.sin(frame * 0.025) * 10;
  const shadowOpacity = 0.24 + Math.sin(frame * 0.04) * 0.04;

  // Gentle idle breathing & head tilt for foreground figure
  const fgBreathScaleY = 1 + Math.sin(frame * 0.06) * 0.014;
  const fgTranslateY = Math.sin(frame * 0.06) * 3;
  const fgHeadTilt = Math.sin(frame * 0.045) * 2.5;

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity }}>
      {/* Background Shadow Layer */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "43%",
          transform: `translate(-50%, -50%) translateY(${shadowTranslateY}px) scale(${shadowScale})`,
          opacity: shadowOpacity,
          filter: `blur(2.5px) drop-shadow(0 0 28px ${resolvedShadowColor})`,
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
          transform: `translate(-50%, 0) translateY(${fgTranslateY}px) scaleY(${fgBreathScaleY})`,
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
