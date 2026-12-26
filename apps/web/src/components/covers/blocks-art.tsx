const SCALE = 0.52;
const PAGE_WIDTH = 1280;

/** One live block, drawn at desktop width and scaled down. */
function BlockFrame({ name, height }: { name: string; height: number }) {
  return (
    // The outline sits on a layer above the frame: a block paints its own
    // background, which would cover an outline on the wrapper itself.
    <div
      className="relative overflow-hidden rounded-2xl shadow-[0_24px_64px_-16px_rgb(0_0_0/0.8)] after:absolute after:inset-0 after:rounded-2xl after:border after:border-white/10"
      style={{ width: PAGE_WIDTH * SCALE, height: height * SCALE }}
    >
      <iframe
        src={`/view/${name}`}
        title={name}
        width={PAGE_WIDTH}
        height={height}
        className="origin-top-left border-0"
        style={{ transform: `scale(${SCALE})` }}
      />
    </div>
  );
}

/** Two sections of one page, running off the right and bottom edges. */
export function BlocksArt() {
  return (
    <div className="absolute start-[36.5rem] top-[5.25rem] grid gap-4">
      <BlockFrame name="hero-terminal" height={520} />
      <BlockFrame name="pricing-tiers" height={760} />
    </div>
  );
}
