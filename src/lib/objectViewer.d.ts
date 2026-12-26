export interface ObjectJoint {
  name: string;
  label: string;
  group: string;
  body: string;
  type: 'hinge' | 'slide';
  pos: number[];
  axis: number[];
  range: [number, number] | null;
}

export interface ObjectEntry {
  id: string;
  name: string;
  model: string;
  stats: {
    mass_kg: number;
    friction: number;
    size_m: number[];
    parts: number;
    joints: number;
    wheels: number;
    collision_hulls: number;
    triangles: number;
  };
  joints: ObjectJoint[];
  loops: { driver: string; followers: string[]; driver_values: number[]; follower_values: number[][] }[];
  views: string[];
  clip: { src: string; poster: string } | null;
}

export type ViewerMode = 'texture' | 'parts' | 'collision';

export class ObjectViewer {
  constructor(container: HTMLElement);
  onTick: (() => void) | null;
  /** Resolves to false when a newer load replaced this one. */
  load(entry: ObjectEntry, onProgress?: (fraction: number) => void): Promise<boolean>;
  start(): void;
  stop(): void;
  dispose(): void;
  resetView(): void;
  getJoint(name: string): number;
  isFollower(name: string): boolean;
  setJoint(name: string, value: number): void;
  resetJoints(): void;
  setAnimating(on: boolean): void;
  setMode(mode: ViewerMode): void;
  highlight(bodies: string[], on: boolean): void;
}
