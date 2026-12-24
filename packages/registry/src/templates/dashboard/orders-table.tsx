"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { type OrderStatus, orders } from "@/components/dashboard/data";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const badges: Record<OrderStatus, BadgeProps["variant"]> = {
  Paid: "warning",
  Packed: "info",
  Shipped: "success",
  Refunded: "outline",
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** The latest orders, with a field that filters them as you type. */
export function OrdersTable({ titleId }: { titleId: string }) {
  const [query, setQuery] = React.useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = orders.filter((order) => {
    const text = `${order.id} ${order.customer} ${order.items} ${order.status}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <h2 id={titleId} className="font-medium">
          Latest orders
        </h2>
        <div className="relative w-full sm:w-60">
          <HugeiconsIcon
            icon={Search01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="-translate-y-1/2 pointer-events-none absolute start-2.5 top-1/2 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Filter orders"
            placeholder="Name, coffee, or status"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-8 ps-8"
          />
        </div>
      </div>
      <Table aria-labelledby={titleId}>
        <TableHeader>
          <TableRow>
            <TableHead className="ps-5 sm:ps-6">Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead className="hidden md:table-cell">Items</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="pe-5 text-end sm:pe-6">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="ps-5 text-muted-foreground tabular-nums sm:ps-6">
                {order.id}
              </TableCell>
              <TableCell>
                <span className="block font-medium">{order.customer}</span>
                <span className="block text-muted-foreground text-xs">{order.placed}</span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {order.items}
              </TableCell>
              <TableCell>
                <Badge variant={badges[order.status]}>{order.status}</Badge>
              </TableCell>
              <TableCell className="pe-5 text-end tabular-nums sm:pe-6">
                {money.format(order.total)}
              </TableCell>
            </TableRow>
          ))}
          {shown.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-28 text-center text-muted-foreground">
                No order matches that.
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </>
  );
}
