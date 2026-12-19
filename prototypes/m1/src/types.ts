export type Phase = 'intro' | 'explain' | 'result' | 'outro';
export type Lesson = {
  id: 'ohm' | 'cost' | 'nature';
  title: string;
  subject: string;
  audio: string;
  duration: number;
  cues: { start: number; phase: Phase; text: string }[];
};

export type SceneProps = {
  lesson: Lesson;
  cue: Lesson['cues'][number];
  time: number;
  playing: boolean;
  dark: boolean;
  compact: boolean;
  onPlay: () => void;
  onReplay: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onLab: () => void;
  onExplore: () => void;
  onProfile: () => void;
  onSettings: () => void;
};
