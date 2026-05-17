export type CapturedPhoto = {
  uri: string;
  width: number;
  height: number;
};

export type SubjectExtraction = {
  outlinePath: string;
  width: number;
  height: number;
  objectUri?: string;
  source: "remote" | "local";
};
