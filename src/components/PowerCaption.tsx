import React from "react";
import { interpolate } from "remotion";
import { WordTiming } from "../types";

interface PowerCaptionProps {
  captionWords: string[];
  highlightWord: string;
  color: string;
  sceneFrame: number;
  sceneStart: number;
  sceneEnd: number;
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
  sceneStart,
  sceneEnd,
  currentTime,
  voiceWords,
}) => {
  const containerTranslateY = interpolate(sceneFrame, [0, 6], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const normalizedHighlight = normalizeWord(highlightWord);

  // Find the trigger timing for highlightWord within the active scene window
  const matchedTriggerWord = voiceWords?.find(
    (vw) =>
      normalizeWord(vw.word) === normalizedHighlight &&
      vw.start >= sceneStart - 0.1 &&
      vw.start <= sceneEnd + 0.1
  );

  const triggerActivated = matchedTriggerWord
    ? currentTime >= matchedTriggerWord.start
    : sceneFrame >= 6;

  const triggerElapsed = matchedTriggerWord
    ? Math.max(0, currentTime - matchedTriggerWord.start)
    : Math.max(0, (sceneFrame - 6) / 30);

  const highlightPopScale = triggerActivated
    ? interpolate(triggerElapsed, [0, 0.12, 0.24], [0.94, 1.09, 1.03], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const highlightSlideY = triggerActivated
    ? interpolate(triggerElapsed, [0, 0.14], [8, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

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
        transform: `translateY(${containerTranslateY}px)`,
        fontFamily:
          "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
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
          ? triggerActivated || isCurrentlySpoken
            ? `0 0 28px ${color}, 0 0 12px ${color}`
            : `0 0 18px ${color}99`
          : isCurrentlySpoken
          ? "0 0 12px rgba(230,230,230,0.45)"
          : "none";

        const wordTransform = isHighlight
          ? `translateY(${highlightSlideY}px) scale(${highlightPopScale})`
          : "scale(1)";

        return (
          <span
            key={`${word}-${idx}`}
            style={{
              color: isHighlight ? color : "#E6E6E6",
              textShadow: glowStrength,
              transform: wordTransform,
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
