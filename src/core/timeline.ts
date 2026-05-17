import fs from "fs/promises";
import {
  TimelineSchema,
  type Timeline,
  type TimelineEvent,
  type TimelineEventType,
  createEvent,
} from "../types/timeline.js";
import { timelinePath } from "../utils/paths.js";

/**
 * Read and validate the timeline.json file.
 */
export async function readTimeline(root: string): Promise<Timeline> {
  const filePath = timelinePath(root);
  const raw = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(raw);
  return TimelineSchema.parse(data);
}

/**
 * Write timeline data to timeline.json.
 */
export async function writeTimeline(
  root: string,
  timeline: Timeline
): Promise<void> {
  const filePath = timelinePath(root);
  await fs.writeFile(filePath, JSON.stringify(timeline, null, 2), "utf-8");
}

/**
 * Append a new event to the timeline.
 */
export async function appendTimelineEvent(
  root: string,
  type: TimelineEventType,
  description: string
): Promise<TimelineEvent> {
  const timeline = await readTimeline(root);
  const event = createEvent(type, description);
  timeline.events.push(event);
  await writeTimeline(root, timeline);
  return event;
}
