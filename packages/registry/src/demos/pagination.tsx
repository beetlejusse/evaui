"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPaginationRange,
} from "@/components/ui/pagination";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const walks = [
  { id: scenes.hazyHills, name: "Ridge above Asheville", detail: "14 km, 5 h" },
  { id: scenes.fogForest, name: "Fern valley loop", detail: "8 km, 3 h" },
  { id: scenes.canopy, name: "Under the redwoods", detail: "6 km, 2 h" },
];

function PaginationDemo() {
  return (
    <div className={cn(panel, "max-w-xl")}>
      <ul>
        {walks.map(({ id, name, detail }) => (
          <li key={id} className="flex items-center gap-4 border-b p-4">
            <img
              src={photo(id, 80, 56)}
              alt=""
              width={80}
              height={56}
              className="h-14 w-20 rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
            />
            <div className="min-w-0 text-sm">
              <p className="truncate font-medium">{name}</p>
              <p className="mt-0.5 text-muted-foreground">{detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="px-1 py-3 @md:px-3">
        <Pagination>
          <PaginationContent className="gap-0.5 @md:gap-1">
            <PaginationItem>
              <PaginationPrevious href="#page-1" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#page-1">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#page-2" isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#page-3">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#page-12">12</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#page-3" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}

const PAGE_COUNT = 24;
const PAGE_SIZE = 4;

const customers = ["Harbor Studio", "Nordlys AS", "Kestrel Print", "Oakline", "Meridian Rail"];

/** One page of a made-up list of orders, newest first. */
const ordersOn = (page: number) =>
  Array.from({ length: PAGE_SIZE }, (_, row) => {
    const index = (page - 1) * PAGE_SIZE + row;
    return {
      id: 1096 - index,
      customer: customers[(index * 3) % customers.length],
      amount: 48 + ((index * 137) % 420),
    };
  });

function PaginationControlledDemo() {
  const [page, setPage] = React.useState(1);
  const range = getPaginationRange({ page, pageCount: PAGE_COUNT });
  const isFirst = page === 1;
  const isLast = page === PAGE_COUNT;

  const goTo = (next: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setPage(Math.min(Math.max(1, next), PAGE_COUNT));
  };

  return (
    <div className={cn(panel, "max-w-xl")}>
      <div className="flex items-baseline justify-between gap-4 border-b px-5 py-3.5">
        <p className="font-semibold">Orders</p>
        <p className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
          {(page - 1) * PAGE_SIZE + 1} to {page * PAGE_SIZE} of {PAGE_COUNT * PAGE_SIZE}
        </p>
      </div>
      <ul className="divide-y border-b text-sm">
        {ordersOn(page).map((order) => (
          <li key={order.id} className="flex items-center gap-4 px-5 py-3">
            <span className="text-muted-foreground tabular-nums">#{order.id}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{order.customer}</span>
            <span className="tabular-nums">${order.amount}.00</span>
          </li>
        ))}
      </ul>
      <Pagination aria-label="Order pages" className="p-3">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={`?page=${page - 1}`}
              aria-disabled={isFirst || undefined}
              tabIndex={isFirst ? -1 : undefined}
              onClick={goTo(page - 1)}
            />
          </PaginationItem>
          {range.map((item, index) =>
            item === "ellipsis" ? (
              <PaginationItem
                key={index < range.length / 2 ? "ellipsis-start" : "ellipsis-end"}
                className="@max-md:hidden"
              >
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item} className="@max-md:hidden">
                <PaginationLink
                  href={`?page=${item}`}
                  aria-label={`Page ${item}`}
                  isActive={item === page}
                  onClick={goTo(item)}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            )
          )}
          {/* A narrow card has no room for the numbers. */}
          <li className="px-3 text-sm tabular-nums @md:hidden">
            {page} of {PAGE_COUNT}
          </li>
          <PaginationItem>
            <PaginationNext
              href={`?page=${page + 1}`}
              aria-disabled={isLast || undefined}
              tabIndex={isLast ? -1 : undefined}
              onClick={goTo(page + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

const updates = [
  { version: "2.5", title: "Orders remember their filters", date: "9 December" },
  { version: "2.4", title: "Saved delivery addresses", date: "14 November" },
  { version: "2.3", title: "Search in 38 milliseconds", date: "28 October" },
  { version: "2.2", title: "Invoices in the customer’s language", date: "4 October" },
  { version: "2.1", title: "A calmer notification center", date: "15 September" },
];
const SIMPLE_PAGE_COUNT = updates.length;

function PaginationSimpleDemo() {
  const [page, setPage] = React.useState(2);
  const isFirst = page === 1;
  const isLast = page === SIMPLE_PAGE_COUNT;
  const update = updates[page - 1] ?? updates[0];

  return (
    <article className={cn(panel, "max-w-md")}>
      <div className="px-6 pt-6 pb-8">
        <p className="text-muted-foreground text-sm">
          Version {update?.version}, {update?.date}
        </p>
        <h3 className="mt-2 text-balance font-semibold text-2xl tracking-tight">{update?.title}</h3>
      </div>
      <Pagination aria-label="Changelog pages" className="border-t p-3">
        <PaginationContent className="w-full justify-between">
          <PaginationItem>
            <PaginationPrevious
              href={`?page=${page - 1}`}
              aria-disabled={isFirst || undefined}
              tabIndex={isFirst ? -1 : undefined}
              className="border border-input shadow-xs"
              onClick={(event) => {
                event.preventDefault();
                setPage((current) => Math.max(1, current - 1));
              }}
            >
              Newer
            </PaginationPrevious>
          </PaginationItem>
          <PaginationItem className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
            Page {page} of {SIMPLE_PAGE_COUNT}
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href={`?page=${page + 1}`}
              aria-disabled={isLast || undefined}
              tabIndex={isLast ? -1 : undefined}
              className="border border-input shadow-xs"
              onClick={(event) => {
                event.preventDefault();
                setPage((current) => Math.min(SIMPLE_PAGE_COUNT, current + 1));
              }}
            >
              Older
            </PaginationNext>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </article>
  );
}

const demos: DemoMap = {
  pagination: PaginationDemo,
  "pagination-controlled": PaginationControlledDemo,
  "pagination-simple": PaginationSimpleDemo,
};

export default demos;
