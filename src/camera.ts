export type CameraPreset = "restrained" | "standard" | "emphasis";

export type InteractionKind = "click" | "scroll" | "focus";

export interface InteractionEvent {
  id: string;
  timeMs: number;
  x: number;
  y: number;
  kind: InteractionKind;
  label: string;
}
export interface CameraSegment {
  id: string;
  startMs: number;
  endMs: number;
  scale: number;
  x: number;
  y: number;
  sourceEventIds: string[];
}

const PRESETS: Record<CameraPreset, { clickScale: number; scrollScale: number; leadMs: number; holdMs: number }> = {
  restrained: { clickScale: 1.28, scrollScale: 1.18, leadMs: 520, holdMs: 1750 },
  standard: { clickScale: 1.48, scrollScale: 1.28, leadMs: 620, holdMs: 2150 },
  emphasis: { clickScale: 1.72, scrollScale: 1.42, leadMs: 720, holdMs: 2550 },
};

export function buildCameraSegments(
  events: InteractionEvent[],
  durationMs: number,
  preset: CameraPreset,
): CameraSegment[] {
  const config = PRESETS[preset];
  const candidates = events
    .filter((event) => event.kind !== "focus")
    .sort((a, b) => a.timeMs - b.timeMs)
    .map((event, index): CameraSegment => ({
      id: `auto-${index + 1}`,
      startMs: clamp(event.timeMs - config.leadMs, 0, durationMs),
      endMs: clamp(event.timeMs + config.holdMs, 0, durationMs),
      scale: event.kind === "click" ? config.clickScale : config.scrollScale,
      x: clamp(event.x, 8, 92),
      y: clamp(event.y, 10, 90),
      sourceEventIds: [event.id],
    }));

  const merged: CameraSegment[] = [];
  for (const segment of candidates) {
    const previous = merged.at(-1);
    if (
      previous &&
      segment.startMs <= previous.endMs + 260 &&
      distance(previous.x, previous.y, segment.x, segment.y) < 16
    ) {
      const count = previous.sourceEventIds.length;
      previous.endMs = Math.max(previous.endMs, segment.endMs);
      previous.scale = Math.max(previous.scale, segment.scale);
      previous.x = round((previous.x * count + segment.x) / (count + 1), 2);
      previous.y = round((previous.y * count + segment.y) / (count + 1), 2);
      previous.sourceEventIds.push(...segment.sourceEventIds);
    } else {
      merged.push({ ...segment, id: `auto-${merged.length + 1}` });
    }
  }
  return merged;
}

export function cameraAt(segments: CameraSegment[], timeMs: number): CameraSegment | null {
  return segments.find((segment) => timeMs >= segment.startMs && timeMs <= segment.endMs) ?? null;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}
