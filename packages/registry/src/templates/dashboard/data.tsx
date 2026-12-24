/** Sample data. Replace this module with your own queries and keep the shapes. */

export type Range = "week" | "month" | "year";

export interface Point {
  label: string;
  current: number;
  previous: number;
}

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** People order for the weekend, so Thursday to Saturday run high. */
const weekday = [0.86, 0.8, 0.9, 1.18, 1.34, 1.22, 0.7];
const wobble = [0.04, -0.06, 0.02, 0.09, -0.03, -0.05, 0.07, 0.01, -0.02];

function sales(index: number, base: number) {
  const rhythm = weekday[index % 7] ?? 1;
  const noise = wobble[(index * 4) % 9] ?? 0;
  return Math.round(base * rhythm * (1 + noise) * (1 + index * 0.006));
}

/** The thirty days up to Thursday, December 17, 2026. */
const month: Point[] = Array.from({ length: 30 }, (_, i) => ({
  label: day.format(new Date(Date.UTC(2026, 10, 18 + i))),
  current: sales(i + 2, 1240),
  previous: sales(i + 1, 1120),
}));

const year: Point[] = [
  { label: "Jan", current: 24100, previous: 21900 },
  { label: "Feb", current: 23600, previous: 22400 },
  { label: "Mar", current: 26800, previous: 23100 },
  { label: "Apr", current: 27400, previous: 24800 },
  { label: "May", current: 26100, previous: 25200 },
  { label: "Jun", current: 24900, previous: 23700 },
  { label: "Jul", current: 23800, previous: 22100 },
  { label: "Aug", current: 25500, previous: 22900 },
  { label: "Sep", current: 30200, previous: 26400 },
  { label: "Oct", current: 33700, previous: 28800 },
  { label: "Nov", current: 39900, previous: 33200 },
  { label: "Dec", current: 41800, previous: 38100 },
];

export const ranges: { id: Range; label: string; compared: string; points: Point[] }[] = [
  { id: "week", label: "7 days", compared: "the week before", points: month.slice(-7) },
  { id: "month", label: "30 days", compared: "the 30 days before", points: month },
  { id: "year", label: "12 months", compared: "the year before", points: year },
];

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const ratio = (now: number, before: number) => (before === 0 ? 0 : now / before - 1);

/** Averages each value with the six before it, so a small chart shows the trend, not the weekdays. */
function trendOf(values: number[]) {
  if (values.length < 15) return values;
  return values.slice(6).map((_, i) => sum(values.slice(i, i + 7)) / 7);
}

/** The four headline figures, derived from the sales so they always agree with the chart. */
export function summarize(points: Point[]) {
  const revenue = sum(points.map((point) => point.current));
  const before = sum(points.map((point) => point.previous));
  const basket = 34.2 + (points.length % 7) * 0.35;
  const basketBefore = basket * 0.972;
  const orders = Math.round(revenue / basket);
  const ordersBefore = Math.round(before / basketBefore);
  const trend = trendOf(points.map((point) => point.current));

  return [
    { name: "Revenue", value: revenue, change: ratio(revenue, before), style: "money", trend },
    {
      name: "Orders",
      value: orders,
      change: ratio(orders, ordersBefore),
      style: "count",
      trend: trend.map((value, i) => value / (34 + i * 0.05)),
    },
    {
      name: "Average order",
      value: basket,
      change: ratio(basket, basketBefore),
      style: "price",
      trend: trend.map((_, i) => 34 + Math.sin(i * 0.7) * 0.5 + i * 0.06),
    },
    {
      name: "Returning customers",
      value: 0.41 + points.length / 1000,
      change: -0.012,
      style: "percent",
      trend: trend.map((_, i) => 46 - i * 0.12 + Math.sin(i * 0.9) * 0.6),
    },
  ] as const;
}

export type Figure = ReturnType<typeof summarize>[number];

export const bestSellers = [
  { name: "Dawn Patrol", kind: "Espresso blend", share: 0.31 },
  { name: "Yirgacheffe", kind: "Ethiopia, washed", share: 0.22 },
  { name: "Long Table", kind: "Filter blend", share: 0.18 },
  { name: "Huila", kind: "Colombia, honey", share: 0.12 },
  { name: "Night Shift", kind: "Decaf", share: 0.09 },
];

export type OrderStatus = "Paid" | "Packed" | "Shipped" | "Refunded";

export interface Order {
  id: string;
  customer: string;
  items: string;
  total: number;
  status: OrderStatus;
  placed: string;
}

export const orders: Order[] = [
  {
    id: "2318",
    customer: "Maya Lindqvist",
    items: "Dawn Patrol, 1 kg",
    total: 38,
    status: "Paid",
    placed: "4 min ago",
  },
  {
    id: "2317",
    customer: "Daniel Osei",
    items: "Yirgacheffe, 250 g × 2",
    total: 31.5,
    status: "Paid",
    placed: "21 min ago",
  },
  {
    id: "2316",
    customer: "Hana Kobayashi",
    items: "Long Table, 500 g",
    total: 22,
    status: "Packed",
    placed: "1 h ago",
  },
  {
    id: "2315",
    customer: "Jonas Weil",
    items: "Office subscription, 3 kg",
    total: 104,
    status: "Packed",
    placed: "2 h ago",
  },
  {
    id: "2314",
    customer: "Priya Raman",
    items: "Huila, 250 g",
    total: 16.5,
    status: "Shipped",
    placed: "Yesterday",
  },
  {
    id: "2313",
    customer: "Tomás Herrera",
    items: "Night Shift, 250 g × 4",
    total: 58,
    status: "Refunded",
    placed: "Yesterday",
  },
  {
    id: "2312",
    customer: "Lena Fischer",
    items: "Dawn Patrol, 250 g",
    total: 12.5,
    status: "Shipped",
    placed: "Yesterday",
  },
];

export const stock = [
  { name: "Yirgacheffe", left: 11, full: 60, note: "Gone by Saturday" },
  { name: "Night Shift", left: 9, full: 30, note: "Gone by Tuesday" },
  { name: "Huila", left: 34, full: 60, note: "Two weeks left" },
];
