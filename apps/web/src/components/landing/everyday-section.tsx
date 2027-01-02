import { Everyday } from "@/components/landing/everyday";
import { SplitHeading } from "@/components/motion/split-heading";

export function EverydaySection() {
  return (
    <section
      id="theming"
      className="[contain-intrinsic-block-size:auto_2556px] [content-visibility:auto] md:[contain-intrinsic-block-size:auto_1611px] lg:[contain-intrinsic-block-size:auto_1180px] relative w-full px-2 sm:px-[1.2%]"
    >
      <div className="px-3 pt-28 sm:px-6 md:pt-40">
        <SplitHeading
          as="h2"
          className="font-bold text-5xl leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-8xl"
          segments={[{ text: "Then paint" }, { break: true }, { text: "the rest yours." }]}
        />
        <p className="mt-6 mb-8 max-w-lg text-pretty text-base text-muted-foreground leading-relaxed lg:text-lg">
          Colour and corners come from a few CSS variables. Pick a colour and this whole site
          repaints, in light and in dark.
        </p>
        <Everyday />
      </div>
    </section>
  );
}
