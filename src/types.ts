export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export type ForegroundPose =
  | "standing_calm"
  | "looking_phone"
  | "head_down"
  | "hands_on_head"
  | "walking_away"
  | "hugging_self"
  | "sitting_bed"
  | "thinking";

export type ShadowMetaphor =
  | "looming_giant"
  | "watching_eye"
  | "crowd_watching"
  | "heavy_weight"
  | "windup_key"
  | "empty_wallet"
  | "rising_stairs"
  | "reaching_arms";

export interface Scene {
  id: string;
  start: number;
  end: number;
  color: string;
  shadowColor?: string;
  foregroundPose: ForegroundPose;
  shadowMetaphor: ShadowMetaphor;
  captionWords: string[];
  highlightWord: string;
  narration?: string;
}

export interface EpisodeData {
  id: string;
  title: string;
  watermark: string;
  audioFile?: string;
  musicFile?: string;
  durationInSeconds: number;
  script?: string;
  voiceWords?: WordTiming[];
  scenes: Scene[];
}
