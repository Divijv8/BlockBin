// Colored square showing a file's extension, colored by its kind.
const KINDS = [
  { test: (t) => t.startsWith("image/"), cls: "bg-sky/15 text-[#1d6fd6]" },
  { test: (t) => t.startsWith("video/"), cls: "bg-tangerine/20 text-[#b86200]" },
  { test: (t) => t.startsWith("audio/"), cls: "bg-rose/15 text-[#c8235a]" },
  {
    test: (t) => t.includes("pdf") || t.startsWith("text/") || t.includes("document") || t.includes("sheet"),
    cls: "bg-brand/15 text-brand-dark",
  },
];
const FALLBACK = "bg-mint/20 text-[#11845a]";

const extensionOf = (name = "") => {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1) : "";
  return ext && ext.length <= 5 ? ext.toUpperCase() : "FILE";
};

export default function FileTile({ name, type = "", large = false }) {
  const kind = KINDS.find((k) => k.test(type.toLowerCase()))?.cls ?? FALLBACK;
  const size = large ? "w-14 h-14 rounded-2xl text-xs" : "w-11 h-11 rounded-xl text-[10px]";
  return (
    <div
      aria-hidden="true"
      className={`${size} ${kind} shrink-0 flex items-center justify-center font-display font-bold tracking-tight`}
    >
      {extensionOf(name)}
    </div>
  );
}
