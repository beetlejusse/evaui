/**
 * Photographs for the demos, from Unsplash and free to use under the Unsplash
 * License. They come from Unsplash's image CDN, which resizes and crops them
 * on request, so every demo asks for the size it shows and no more.
 *
 * The people are fictional. Each has one portrait and keeps it in every demo.
 */

const unsplash = (id: string, width: number, height: number, crop = "") =>
  `https://images.unsplash.com/photo-${id}?w=${width}&h=${height}&fit=crop${crop}&q=80&auto=format`;

/** A photograph at a size, in CSS pixels. Requested at twice that for sharp screens. */
export const photo = (id: string, width: number, height = width) =>
  unsplash(id, width * 2, height * 2);

export interface Person {
  name: string;
  email: string;
  initials: string;
  /** A square portrait, cropped to the face, sharp up to 80 pixels. */
  avatar: string;
}

const person = (name: string, id: string): Person => ({
  name,
  email: `${name.split(" ")[0]?.toLowerCase()}@evaui.tech`,
  initials: name
    .split(" ")
    .map((part) => part[0])
    .join(""),
  avatar: unsplash(id, 160, 160, "&crop=faces"),
});

export const people = {
  maya: person("Maya Chen", "1534528741775-53994a69daeb"),
  daniel: person("Daniel Okafor", "1507003211169-0a1dd7228f2d"),
  sofia: person("Sofia Marín", "1494790108377-be9c29b29330"),
  noah: person("Noah Fischer", "1500648767791-00dcc994a43e"),
  amara: person("Amara Nwosu", "1531123897727-8f129e1688ce"),
  lucas: person("Lucas Moreau", "1527980965255-d3b416303d12"),
  priya: person("Priya Raman", "1488426862026-3ee34a7d66df"),
  elena: person("Elena Petrova", "1438761681033-6461ffad8d80"),
  jonas: person("Jonas Berg", "1599566150163-29194dcaad36"),
  clara: person("Clara Novak", "1580489944761-15a19d654956"),
  tom: person("Tom Becker", "1557862921-37829c790f19"),
  lena: person("Lena Hoffmann", "1508214751196-bcfd4ca60f91"),
} satisfies Record<string, Person>;

/** Unsplash photo ids for scenes, by what they show. */
export const scenes = {
  lake: "1501785888041-af3ef285b470",
  milkyWay: "1519681393784-d120267933ba",
  surf: "1505228395891-9a51e7e86bf6",
  hazyHills: "1500534314209-a25ddb2bd429",
  goldenGate: "1449034446853-66c86144b0ad",
  balloons: "1433838552652-f9a46b332c40",
  canyonRoad: "1500530855697-b586d89ba3ee",
  code: "1555066931-4365d14bab8c",
  earth: "1446776811953-b23d57bd21aa",
  circuit: "1518770660439-4636190af475",
  mixer: "1470225620780-dba8ba36b745",
  duskLake: "1494500764479-0c8f2919a3d8",
  concrete: "1494337480532-3725c85fd2ab",
  tealPeak: "1483728642387-6c3bdd6c93e5",
  marble: "1557672172-298e090bd0f1",
  sunsetWalk: "1490730141103-6cac27aaab94",
  ink: "1541701494587-cb58502866ab",
  fogForest: "1509316975850-ff9c5deb0cd9",
  cloudPeaks: "1506905925346-21bda4d32df4",
  stoneware: "1610701596007-11502861dcfa",
  orangeBranches: "1510784722466-f2aa9c52fff6",
  mountains: "1464822759023-fed622ff2c3b",
  seaSunset: "1475924156734-496f6cac6ec1",
  poppies: "1465146344425-f00d5f5c8f07",
  guitarRoom: "1511379938547-c1f69419868d",
  loneTree: "1502082553048-f009c37129b9",
  skyline: "1477959858617-67f85cf4f1df",
  crowd: "1493225457124-a3eb161ffa5f",
  surfAerial: "1505142468610-359e7d316be0",
  canopy: "1513836279014-a89f7a76ae86",
  goldenCity: "1480714378408-67cf0d13bc1b",
} as const;
