import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EpisodeData, Scene } from "./types";
import { StickFigureLayer } from "./components/StickFigureLayer";
import { PowerCaption } from "./components/PowerCaption";

export const StillSignalVideo: React.FC<EpisodeData> = ({
  watermark,
  audioFile,
  musicFile,
  voiceWords,
  scenes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const activeScene: Scene | undefined =
    scenes.find((s) => currentTime >= s.start && currentTime < s.end) ??
    scenes[scenes.length - 1];

  const sceneFrame = activeScene
    ? Math.max(0, frame - Math.round(activeScene.start * fps))
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {audioFile && audioFile.trim().length > 0 ? (
        <Audio src={staticFile(audioFile)} />
      ) : null}

      {musicFile && musicFile.trim().length > 0 ? (
        <Audio src={staticFile(musicFile)} volume={0.08} />
      ) : null}

      {activeScene ? (
        <>
          <StickFigureLayer
            color={activeScene.color}
            shadowColor={activeScene.shadowColor}
            foregroundPose={activeScene.foregroundPose}
            shadowMetaphor={activeScene.shadowMetaphor}
            sceneFrame={sceneFrame}
          />
          <PowerCaption
            captionWords={activeScene.captionWords}
            highlightWord={activeScene.highlightWord}
            color={activeScene.color}
            sceneFrame={sceneFrame}
            currentTime={currentTime}
            voiceWords={voiceWords}
          />
        </>
      ) : null}

      {watermark ? (
        <div
          style={{
            position: "absolute",
            left: "54px",
            bottom: "64px",
            color: "#888888",
            opacity: 0.45,
            fontFamily:
              "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: "24px",
            fontWeight: 500,
            letterSpacing: "0.02em",
            pointerEvents: "none",
          }}
        >
          {watermark}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
