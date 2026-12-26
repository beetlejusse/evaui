"use client";

import {
  CloudSavingDone01Icon,
  DragDropVerticalIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const stays = [
  { id: scenes.duskLake, title: "Cabin on the water", place: "Lofoten, Norway", price: "€140" },
  { id: scenes.loneTree, title: "House under the oak", place: "Alentejo, Portugal", price: "€95" },
  {
    id: scenes.surfAerial,
    title: "Room above the surf",
    place: "Taghazout, Morocco",
    price: "€70",
  },
  { id: scenes.tealPeak, title: "Hut below the ridge", place: "Tyrol, Austria", price: "€120" },
];

function CarouselDemo() {
  return (
    <div className="w-full max-w-xl px-12">
      <Carousel aria-label="Places to stay">
        <CarouselContent>
          {stays.map((stay) => (
            <CarouselItem key={stay.id}>
              <figure className="relative overflow-hidden rounded-2xl text-white">
                <img
                  src={photo(stay.id, 480, 300)}
                  alt=""
                  width={480}
                  height={300}
                  className="aspect-square w-full @md:aspect-8/5 bg-muted object-cover"
                />
                <span className="absolute inset-0 rounded-[inherit] bg-linear-to-t from-black/75 to-transparent to-60% outline-1 outline-white/10 -outline-offset-1" />
                <figcaption className="absolute inset-x-4 bottom-4 flex justify-between gap-x-4 gap-y-1 @max-md:flex-col @md:inset-x-5 @md:items-end">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-lg">{stay.title}</span>
                    <span className="block truncate text-sm text-white/80">{stay.place}</span>
                  </span>
                  <span className="shrink-0 text-sm">
                    <span className="font-semibold text-lg tabular-nums">{stay.price}</span> a night
                  </span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

const albums = [
  { id: scenes.ink, title: "Soft Machinery", artist: "Ida Sund" },
  { id: scenes.sunsetWalk, title: "Paper Lanterns", artist: "Low Tide Choir" },
  { id: scenes.concrete, title: "Load Bearing", artist: "Marlow and Finch" },
  { id: scenes.marble, title: "Rosewater", artist: "Etta Kove" },
  { id: scenes.fogForest, title: "Northbound", artist: "The Ferrymen" },
  { id: scenes.poppies, title: "Second Wind", artist: "Fern & Vale" },
];

function CarouselMultipleDemo() {
  return (
    <div className="w-full max-w-lg px-12">
      <Carousel aria-label="New albums" opts={{ align: "start", slidesToScroll: "auto" }}>
        <CarouselContent className="-ms-3">
          {albums.map((album) => (
            <CarouselItem key={album.id} className="basis-1/2 ps-3 text-sm @lg:basis-1/3">
              <img
                src={photo(album.id, 180)}
                alt=""
                width={180}
                height={180}
                className="aspect-square w-full rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
              />
              <p className="mt-2 truncate font-medium">{album.title}</p>
              <p className="truncate text-muted-foreground">{album.artist}</p>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

const changelog = [
  { date: "Mar 12", text: "Carousel gained dots, vertical mode, and RTL support." },
  { date: "Mar 9", text: "Avatar groups can now cap the stack with a counter." },
  { date: "Mar 5", text: "Tables scroll inside their own container on small screens." },
  { date: "Mar 1", text: "Timeline indicators accept icons and status colors." },
];

function CarouselVerticalDemo() {
  return (
    <div className="w-full max-w-xs py-12">
      <Carousel orientation="vertical" aria-label="Changelog" opts={{ align: "start" }}>
        <CarouselContent className="-mt-3 h-52">
          {changelog.map((entry) => (
            <CarouselItem key={entry.date} className="basis-1/2 pt-3">
              <div className="flex h-full flex-col justify-center gap-1 rounded-lg border bg-card px-4 text-card-foreground">
                <span className="text-muted-foreground text-xs">{entry.date}</span>
                <p className="text-sm leading-snug">{entry.text}</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

const tips = [
  {
    icon: Search01Icon,
    title: "Find anything",
    text: "Press slash on any page and start typing. Names, notes and dates all count.",
  },
  {
    icon: DragDropVerticalIcon,
    title: "Put it in order",
    text: "Drag a row by its handle, or hold Alt and press an arrow key.",
  },
  {
    icon: CloudSavingDone01Icon,
    title: "Close the tab",
    text: "Everything is saved as you type, so there is no button to look for.",
  },
];

function CarouselDotsDemo() {
  return (
    <div className="w-full max-w-sm">
      <Carousel aria-label="Tips for the first day" opts={{ loop: true }}>
        <CarouselContent>
          {tips.map((tip) => (
            <CarouselItem key={tip.title}>
              <div
                className={cn(
                  panel,
                  "flex h-full flex-col items-center p-8 text-center shadow-none"
                )}
              >
                <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <HugeiconsIcon icon={tip.icon} className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-5 font-semibold text-lg tracking-tight">{tip.title}</p>
                <p className="mt-1.5 max-w-64 text-balance text-muted-foreground text-sm">
                  {tip.text}
                </p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots className="mt-4" />
      </Carousel>
    </div>
  );
}

const demos: DemoMap = {
  carousel: CarouselDemo,
  "carousel-multiple": CarouselMultipleDemo,
  "carousel-vertical": CarouselVerticalDemo,
  "carousel-dots": CarouselDotsDemo,
};

export default demos;
