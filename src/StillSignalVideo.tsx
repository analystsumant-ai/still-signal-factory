import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EpisodeData, Scene } from "./types";
import { StickFigureLayer } from "./components/StickFigureLayer";
import { PowerCaption } from "./components/PowerCaption";

const CROSSFADE_FRAMES = 6;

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

  const visibleScenes = scenes
    .map((scene, index) => ({ scene, index }))
    .filter(({ scene, index }) => {
      const startFrame = Math.round(scene.start * fps);
      const endFrame = Math.round(scene.end * fps);
      const isLast = index === scenes.length - 1;
      const tailExtend = isLast ? 1 : CROSSFADE_FRAMES;
      return frame >= startFrame && frame < endFrame + tailExtend;
    });

  const activeFallback: Scene | undefined =
    visibleScenes.length === 0 ? scenes[scenes.length - 1] : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {visibleScenes.map(({ scene, index }) => {
        const startFrame = Math.round(scene.start * fps);
        const endFrame = Math.round(scene.end * fps);
        const sceneFrame = Math.max(0, frame - startFrame);
        const sceneDurationFrames = Math.max(1, endFrame - startFrame);

        const isIncoming = index > 0 && sceneFrame < CROSSFADE_FRAMES;
        const opacity = isIncoming
          ? interpolate(sceneFrame, [0, CROSSFADE_FRAMES], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

        const entranceScale = isIncoming
          ? interpolate(sceneFrame, [0, CROSSFADE_FRAMES], [0.97, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

        return (
          <AbsoluteFill
            key={scene.id}
            style={{
              opacity,
              transform: `scale(${entranceScale})`,
            }}
          >
            <StickFigureLayer
              color={scene.color}
              shadowColor={scene.shadowColor}
              foregroundPose={scene.foregroundPose}
              shadowMetaphor={scene.shadowMetaphor}
              sceneFrame={sceneFrame}
              sceneDurationFrames={sceneDurationFrames}
            />
            <PowerCaption
              captionWords={scene.captionWords}
              highlightWord={scene.highlightWord}
              color={scene.color}
              sceneFrame={sceneFrame}
              sceneStart={scene.start}
              sceneEnd={scene.end}
              currentTime={currentTime}
              voiceWords={voiceWords}
            />
          </AbsoluteFill>
        );
      })}

      {activeFallback ? (
        <AbsoluteFill>
          <StickFigureLayer
            color={activeFallback.color}
            shadowColor={activeFallback.shadowColor}
            foregroundPose={activeFallback.foregroundPose}
            shadowMetaphor={activeFallback.shadowMetaphor}
            sceneFrame={Math.max(
              0,
              frame - Math.round(activeFallback.start * fps)
            )}
            sceneDurationFrames={Math.max(
              1,
              Math.round((activeFallback.end - activeFallback.start) * fps)
            )}
          />
          <PowerCaption
            captionWords={activeFallback.captionWords}
            highlightWord={activeFallback.highlightWord}
            color={activeFallback.color}
            sceneFrame={Math.max(
              0,
              frame - Math.round(activeFallback.start * fps)
            )}
            sceneStart={activeFallback.start}
            sceneEnd={activeFallback.end}
            currentTime={currentTime}
            voiceWords={voiceWords}
          />
        </AbsoluteFill>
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

      {audioFile && audioFile.trim().length > 0 ? (
        <Audio src={staticFile(audioFile)} />
      ) : null}

      {musicFile && musicFile.trim().length > 0 ? (
        <Audio src={staticFile(musicFile)} volume={0.08} />
      ) : null}
    </AbsoluteFill>
  );
};
