import AnimatedCharacter from "@/play/SkinMenu/AnimatedCharacter";
import { Link } from "wouter-preact";

const SHOWCASE_SKINS = [
  "001",
  "007",
  "011",
  "015",
  "020",
  "025",
  "030",
  "036",
  "042",
  "048",
  "055",
  "061",
  "067",
  "073",
  "078",
  "083",
];

const MARQUEE_ITEMS = [
  "REAL-TIME MULTIPLAYER",
  "PIXEL ART MAPS",
  "PROXIMITY VIDEO CHAT",
  "80+ CHARACTER SKINS",
  "CUSTOM SPACES",
  "BUILD YOUR WORLD",
];

export function HomePage() {
  return (
    <div className="w-full min-h-screen bg-white flex flex-col overflow-x-hidden xl:px-[10%]">
      {/* ── Top bar ── */}
      <header className="border-b-4 border-black flex flex-row items-center justify-between px-6 py-3 bg-white sticky top-0 z-20">
        <span className="font-bold text-2xl tracking-widest">BITCOVE</span>
        <Link href="/app">
          <button className="bg-orange-600 border-2 border-black text-white font-bold text-sm py-2 px-5 hover:bg-orange-700 transition-colors tracking-widest">
            [ ENTER ]
          </button>
        </Link>
      </header>

      {/* ── Hero ── */}
      <section className="border-b-4 border-black grid grid-cols-1 lg:grid-cols-2 min-h-[560px]">
        {/* Left */}
        <div className="flex flex-col justify-center p-10 lg:p-16 border-b-4 lg:border-b-0 lg:border-r-4 border-black gap-8">
          <div>
            <p className="font-mono text-xs tracking-[0.4em] text-orange-600 mb-3 uppercase">
              Virtual Pixel World
            </p>
            <h1
              className="font-black leading-none mb-4 text-black"
              style={{ fontSize: "clamp(3.5rem, 10vw, 7rem)", letterSpacing: "-0.02em" }}
            >
              MEET.
              <br />
              EXPLORE.
              <br />
              PLAY.
            </h1>
            <div className="w-24 h-1.5 bg-orange-600 border border-black mb-6" />
            <p className="font-mono text-base leading-relaxed text-gray-700 max-w-md">
              A brutalist recreation of BITCOVE.TOWN — pixel art worlds, proximity video chat,
              real-time multiplayer. No gradients. No nonsense.
            </p>
          </div>
          <div className="flex flex-row flex-wrap gap-4">
            <Link href="/app">
              <button className="bg-orange-600 border-4 border-black text-white font-bold py-4 px-10 text-lg hover:bg-orange-700 active:translate-y-0.5 transition-colors tracking-widest">
                [ GET STARTED ]
              </button>
            </Link>
          </div>
        </div>

        {/* Right — character showcase grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-4">
          {SHOWCASE_SKINS.map((id) => (
            <div
              key={id}
              className="border-r border-b border-black/10 flex items-end justify-center pt-4 pb-2 bg-white hover:bg-orange-50 transition-colors"
              style={{ aspectRatio: "1/1" }}
            >
              <AnimatedCharacter
                src={`/sprites/characters/Character_${id}.png`}
                className="w-24 h-24"
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="border-b-4 border-black bg-orange-600 overflow-hidden py-3">
        <div className="flex flex-row gap-12 whitespace-nowrap animate-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((t, i) => (
            <span
              key={i}
              className="font-bold text-white tracking-widest text-sm flex items-center gap-3 flex-shrink-0"
            >
              <span className="w-2 h-2 bg-white inline-block" />
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* ── Stats row ── */}
      <section className="border-b-4 border-black grid grid-cols-2 md:grid-cols-4">
        {[
          { num: "83", label: "CHARACTER SKINS" },
          { num: "RTM", label: "REAL-TIME SYNC" },
          { num: "∞", label: "CUSTOM SPACES" },
          { num: "0", label: "GRADIENTS USED" },
        ].map(({ num, label }, i) => (
          <div
            key={i}
            className={`py-10 px-8 flex flex-col items-center justify-center gap-1
              ${i < 3 ? "border-r-2 border-black" : ""}
              ${i < 2 ? "border-b-2 md:border-b-0 border-black" : ""}`}
          >
            <span className="font-black text-5xl text-orange-600">{num}</span>
            <span className="font-mono text-xs tracking-widest text-gray-500 text-center">
              {label}
            </span>
          </div>
        ))}
      </section>

      {/* ── Features ── */}
      <section className="border-b-4 border-black grid grid-cols-1 md:grid-cols-3">
        {[
          {
            tag: "01",
            title: "PIXEL WORLD",
            desc: "Tile-based maps rendered with Pixi.js. Build custom rooms, place objects, connect portals between spaces.",
            skin: "011",
            bg: "bg-white",
          },
          {
            tag: "02",
            title: "PROXIMITY CHAT",
            desc: "Walk close to other users and video automatically activates via Agora RTC. Just like real life — but pixel.",
            skin: "030",
            bg: "bg-orange-50",
          },
          {
            tag: "03",
            title: "LIVE CHAT",
            desc: "Messages appear above your character and in the sidebar. Persistent per room via Agora RTM channels.",
            skin: "055",
            bg: "bg-gray-100",
          },
        ].map(({ tag, title, desc, skin, bg }, i) => (
          <div
            key={i}
            className={`${bg} ${i < 2 ? "border-b-4 md:border-b-0 md:border-r-4" : ""} border-black p-10 flex flex-col gap-6`}
          >
            <div className="flex items-start justify-between">
              <span className="font-mono text-xs text-orange-600 tracking-widest">[{tag}]</span>
              <div className="w-14 h-14 border-4 border-black bg-white flex items-end justify-center overflow-hidden">
                <AnimatedCharacter
                  src={`/sprites/characters/Character_${skin}.png`}
                  className="w-10 h-10"
                />
              </div>
            </div>
            <div>
              <div className="w-8 h-1 bg-orange-600 mb-3" />
              <h3 className="font-black text-2xl tracking-tight mb-3">{title}</h3>
              <p className="font-mono text-sm text-gray-700 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── CTA banner ── */}
      <section className="border-b-4 border-black bg-black text-white flex flex-col md:flex-row items-center justify-between px-12 py-14 gap-8">
        <div>
          <p className="font-mono text-xs tracking-[0.4em] text-orange-500 mb-2">READY?</p>
          <h2 className="font-black text-4xl md:text-5xl leading-none tracking-tight">
            CREATE YOUR
            <br />
            <span className="text-orange-600">FIRST SPACE.</span>
          </h2>
        </div>
        <Link href="/app">
          <button className="bg-orange-600 border-4 border-white text-white font-bold py-5 px-14 text-xl hover:bg-orange-700 active:translate-y-0.5 transition-colors tracking-widest flex-shrink-0">
            [ START NOW ]
          </button>
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-white px-10 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-row flex-wrap gap-x-8 gap-y-2">
          {["Hono", "Preact", "Pixi.js", "Agora RTM 2.x", "TiDB Serverless", "Tailwind CSS"].map(
            (t) => (
              <span key={t} className="font-mono text-xs text-gray-500">
                {t}
              </span>
            ),
          )}
        </div>
        <p className="font-mono text-xs text-gray-400 flex-shrink-0">
          by lemonhx — no curves. no gradients.
        </p>
      </footer>
    </div>
  );
}
