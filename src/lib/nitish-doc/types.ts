export type TransitionKind =
  | "cut"
  | "paper-tear"
  | "crimson-wipe"
  | "zoom-punch"
  | "flash-cut"
  | "whip-slide";

export interface DocSpeechCue {
  index: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface DocBeat {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  voiceStartSec: number;
  voiceEndSec: number;
  voiceStartFrame: number;
  voiceEndFrame: number;
  transcript: string;
  transitionIn?: TransitionKind;
  cues: DocSpeechCue[];
}

export interface DocSfxEvent {
  frame: number;
  sec: number;
  kind: string;
}

export interface DocTimeline {
  slug: string;
  fps: 60;
  durationSec: number;
  totalFrames: number;
  sampleRate: 48000;
  beats: DocBeat[];
  sfxEvents: DocSfxEvent[];
}
