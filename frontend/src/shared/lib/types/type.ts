export type ServerClockState = {
  offsetMs: number;
  setOffset: (offsetMs: number) => void;
};
