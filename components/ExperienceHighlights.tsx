import Reveal from "@/components/ScrollReveal";

export default function ExperienceHighlights() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { title: "Local Artists", text: "Discover emerging and established talent across mediums." },
            { title: "Live Music", text: "Immerse in curated performances and ambient sets." },
            { title: "Chocolate Tastings", text: "Indulge in premium treats from select chocolatiers." },
          ].map((item, i) => (
            <div key={i} className="border-2 border-white/15 bg-black/40 p-6">
              <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-white/70">{item.text}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
