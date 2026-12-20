import { navItems } from "@/data/navigation";

// Structural placeholders: each id is a valid navigation target.
// Final section content is built in later phases.
export default function Home() {
  return (
    <>
      <section
        id="home"
        aria-labelledby="home-title"
        className="container-page flex min-h-svh flex-col justify-center gap-6 pt-32 pb-16"
      >
        <p className="text-caption uppercase text-cyan">Portfolio</p>
        <h1 id="home-title" className="font-display text-hero">
          Hilmy Putra
        </h1>
      </section>

      {navItems
        .filter((item) => item.id !== "home")
        .map((item) => (
          <section
            key={item.id}
            id={item.id}
            aria-label={item.label}
            className="container-page section-space min-h-[60svh]"
          >
            <p className="text-caption uppercase text-muted">
              {item.label} — placeholder
            </p>
          </section>
        ))}
    </>
  );
}
