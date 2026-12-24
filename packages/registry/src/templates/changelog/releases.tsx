import type { ComponentType } from "react";

import {
  CauseVisual,
  ScheduleVisual,
  ThresholdVisual,
} from "@/components/changelog/release-visuals";

export type ChangeKind = "new" | "improved" | "fixed";

export interface Release {
  version: string;
  date: string;
  title: string;
  summary: string;
  Visual?: ComponentType;
  changes: Partial<Record<ChangeKind, string[]>>;
}

/** Newest first. Add a release at the top; everything else follows from it. */
export const releases: Release[] = [
  {
    version: "4.2",
    date: "2026-12-14",
    title: "Briefs explain the why",
    summary:
      "Every change in a brief now names the event that most likely caused it: a deploy, a campaign, a price, a holiday. When we are not sure, it says so and shows the two best guesses.",
    Visual: CauseVisual,
    changes: {
      new: [
        "Likely causes for every change, with a level of confidence",
        "Accept or correct a cause in one click, and the next brief learns from it",
        "Events can be sent from your own tools through the API",
      ],
      improved: ["The first brief after connecting a source arrives in four minutes, not twenty"],
      fixed: [
        "A change from zero reads as new instead of an infinite percentage",
        "Links to sources survive forwarding from mail apps",
      ],
    },
  },
  {
    version: "4.1",
    date: "2026-11-23",
    title: "Eight o’clock, wherever you are",
    summary:
      "Teams are rarely in one place. Each reader now gets the brief at their own hour, and everyone still reads the same edition.",
    Visual: ScheduleVisual,
    changes: {
      new: ["Delivery time per person, detected from the browser and editable"],
      improved: [
        "Editions are written once and kept for late readers",
        "Calendar invites follow the delivery time",
      ],
      fixed: ["Daylight saving no longer sends two briefs in one morning"],
    },
  },
  {
    version: "4.0",
    date: "2026-11-02",
    title: "A quieter threshold",
    summary:
      "The line between news and noise is now drawn from the history of each metric, season included. Most teams will see fewer items, and act on more of them.",
    Visual: ThresholdVisual,
    changes: {
      new: ["Ranges learned per metric and per weekday"],
      improved: ["Average brief is 40% shorter", "Thresholds can be read and changed in settings"],
    },
  },
  {
    version: "3.9",
    date: "2026-10-12",
    title: "Two warehouses, one sentence",
    summary:
      "Metrics from Snowflake and BigQuery can now be compared in the same paragraph without moving any data.",
    changes: {
      new: ["Connect more than one warehouse per workspace"],
      fixed: [
        "Currency symbols follow the workspace, not the reader",
        "Very long metric names wrap in the PDF",
      ],
    },
  },
];
