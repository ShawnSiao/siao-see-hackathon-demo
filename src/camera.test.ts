import { describe, expect, it } from "vitest";
import { buildCameraSegments, cameraAt, type InteractionEvent } from "./camera";

const events: InteractionEvent[] = [
  { id: "e1", timeMs: 2000, x: 30, y: 40, kind: "click", label: "打开项目" },
  { id: "e2", timeMs: 6500, x: 72, y: 62, kind: "scroll", label: "滚动" },
];

describe("buildCameraSegments", () => {
  it("is deterministic and clamps segments to the media duration", () => {
    const first = buildCameraSegments(events, 8000, "standard");
    const second = buildCameraSegments([...events].reverse(), 8000, "standard");

    expect(first).toEqual(second);
    expect(first[0].startMs).toBeGreaterThanOrEqual(0);
    expect(first.at(-1)?.endMs).toBeLessThanOrEqual(8000);
  });

  it("uses a stronger scale for emphasis", () => {
    const standard = buildCameraSegments(events, 10000, "standard");
    const emphasis = buildCameraSegments(events, 10000, "emphasis");
    expect(emphasis[0].scale).toBeGreaterThan(standard[0].scale);
  });
});
describe("cameraAt", () => {
  it("returns the active segment only inside its interval", () => {
    const segments = buildCameraSegments(events, 10000, "standard");
    expect(cameraAt(segments, 2000)?.sourceEventIds).toContain("e1");
    expect(cameraAt(segments, 5000)).toBeNull();
  });
});
