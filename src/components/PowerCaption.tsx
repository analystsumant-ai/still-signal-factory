import React from "react";
import { interpolate } from "remotion";
import { WordTiming } from "../types";

interface PowerCaptionProps {
  captionWords: string[];
  highlightWord: string;
  color: string;
  sceneFrame: number;
  currentTime: number;
  voiceWords?: WordTiming[];
}

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9']/g, "");
}

export const PowerCaption: React.FC<PowerCaptionProps> = ({
  captionWords,
  highlightWord,
  color,
  sceneFrame,
  currentTime,
  voiceWords,
}) => {
  const opacity = interpolate(sceneFrame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(sceneFrame, [0, 10], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const normalizedHighlight = normalizeWord(highlightWord);

  return (
    <div
      style={{
        position: "absolute",
        top: "22%",
        left: "8%",
        right: "8%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "18px",
        opacity,
        transform: `translateY(${translateY}px)`,
        fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        fontSize: "52px",
        fontWeight: 600,
        letterSpacing: "-0.02em",
        lineHeight: 1.2,
        textTransform: "lowercase",
        textAlign: "center",
        pointerEvents: "none",
      }}
    >
      {captionWords.map((word, idx) => {
        const normalizedWord = normalizeWord(word);
        const isHighlight = normalizedWord === normalizedHighlight;

        const isCurrentlySpoken =
          Boolean(voiceWords?.length) &&
          voiceWords!.some(
            (vw) =>
              normalizeWord(vw.word) === normalizedWord &&
              currentTime >= vw.start &&
              currentTime <= vw.end
          );

        const glowStrength = isHighlight
          ? isCurrentlySpoken
            ? `0 0 28px ${color}, 0 0 12px ${color}`
            : `0 0 18px ${color}99`
          : isCurrentlySpoken
          ? "0 0 12px rgba(230,230,230,0.45)"
          : "none";

        return (
          <span
            key={`${word}-${idx}`}
            style={{
              color: isHighlight ? color : "#E6E6E6",
              textShadow: glowStrength,
              transform: isHighlight && isCurrentlySpoken ? "scale(1.06)" : "scale(1)",
              display: "inline-block",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
