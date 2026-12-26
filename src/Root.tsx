import React from "react";
import { Composition } from "remotion";
import { StillSignalVideo } from "./StillSignalVideo";
import { EpisodeData } from "./types";
import demoEpisode from "../episodes/ep01_demo.json";

const FPS = 30;
const defaultProps = demoEpisode as EpisodeData;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StillSignal"
        component={StillSignalVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={Math.max(
          1,
          Math.round(defaultProps.durationInSeconds * FPS)
        )}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={defaultProps as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const episode = props as unknown as EpisodeData;
          return {
            durationInFrames: Math.max(
              1,
              Math.round((episode.durationInSeconds || 12) * FPS)
            ),
          };
        }}
      />
    </>
  );
};
