/** Back to front. Each one steps down and toward the reader. */
const stack = ["ai-chat", "dashboard", "saas-landing"];

/** The gallery's own thumbnails, fanned so every page shows its top edge. */
export function TemplatesArt() {
  return (
    <div className="absolute start-[37rem] top-[5.25rem] h-full w-[46rem]">
      {stack.map((name, index) => (
        <img
          key={name}
          src={`/templates/${name}-dark.webp`}
          alt=""
          width={1440}
          height={900}
          className="absolute w-[40rem] rounded-2xl shadow-[0_24px_64px_-16px_rgb(0_0_0/0.8)] outline-1 outline-white/10 -outline-offset-1"
          style={{ top: index * 84, insetInlineStart: (stack.length - 1 - index) * 56 }}
        />
      ))}
    </div>
  );
}
