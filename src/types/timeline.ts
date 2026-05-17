import { z } from "zod";

/** Allowed event types in the timeline */
export const TimelineEventType = z.enum([
  "init",
  "save",
  "load",
  "export",
  "import",
  "snapshot",
  "restore",
  "scan",
  "watch",
]);

export type TimelineEventType = z.infer<typeof TimelineEventType>;

/** Schema for a single timeline event */
export const TimelineEventSchema = z.object({
  time: z.string(),
  type: TimelineEventType,
  description: z.string(),
});

export type TimelineEvent = z.infer<typeof TimelineEventSchema>;

/** Schema for the timeline.json file */
export const TimelineSchema = z.object({
  events: z.array(TimelineEventSchema),
});

export type Timeline = z.infer<typeof TimelineSchema>;

/**
 * Create an empty timeline.
 */
export function createEmptyTimeline(): Timeline {
  return { events: [] };
}

/**
 * Create a new timeline event.
 */
export function createEvent(
  type: TimelineEventType,
  description: string
): TimelineEvent {
  return {
    time: new Date().toISOString(),
    type,
    description,
  };
}
