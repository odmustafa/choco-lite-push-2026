export default function FAQPage() {
  return (
    <main id="main-content">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <section className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Frequently Asked Questions</h1>
          <p className="mt-3 text-white/80">Everything you need to know about Chocolate and Art Show. Can’t find what you’re looking for? Contact us!</p>
        </section>

        <section className="space-y-10">
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-4">General Information</h2>
            <div className="space-y-3">
              <details className="border-2 border-white/15 bg-black/40 p-4 group">
                <summary className="font-semibold cursor-pointer">What is Chocolate and Art Show?</summary>
                <p className="mt-2 text-white/80">Chocolate and Art Show is an immersive experience combining visual art, live music, body painting, and artisan chocolate. It’s a 21+ event featuring local artists, live performances, and interactive art experiences in an intimate gallery setting.</p>
              </details>
              <details className="border-2 border-white/15 bg-black/40 p-4">
                <summary className="font-semibold cursor-pointer">Is this event 21+ only?</summary>
                <p className="mt-2 text-white/80"><strong>Yes, this is strictly a 21+ event.</strong> Valid government-issued photo ID is required for entry. No exceptions will be made.</p>
              </details>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight mb-4">Tickets & Entry</h2>
            <div className="space-y-3">
              <details className="border-2 border-white/15 bg-black/40 p-4">
                <summary className="font-semibold cursor-pointer">How do I buy tickets?</summary>
                <p className="mt-2 text-white/80">Tickets are available through Eventbrite. We recommend buying in advance as this is a limited capacity event.</p>
              </details>
              <details className="border-2 border-white/15 bg-black/40 p-4">
                <summary className="font-semibold cursor-pointer">Are tickets different for Friday vs Saturday?</summary>
                <p className="mt-2 text-white/80">Each night is a separate event with different artists and performances. You need separate tickets for each night you want to attend. Many guests choose to attend both nights for the full experience.</p>
              </details>
              <details className="border-2 border-white/15 bg-black/40 p-4">
                <summary className="font-semibold cursor-pointer">Is re‑entry allowed?</summary>
                <p className="mt-2 text-white/80"><strong>No, re‑entry is not permitted.</strong> Once you leave the venue, you cannot return. Please plan accordingly.</p>
              </details>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight mb-4">Venue & Logistics</h2>
            <div className="space-y-3">
              <details className="border-2 border-white/15 bg-black/40 p-4">
                <summary className="font-semibold cursor-pointer">Is parking available?</summary>
                <p className="mt-2 text-white/80">Limited parking is available at the venue. We recommend arriving early or using rideshare.</p>
              </details>
              <details className="border-2 border-white/15 bg-black/40 p-4">
                <summary className="font-semibold cursor-pointer">Is the venue accessible?</summary>
                <p className="mt-2 text-white/80">Yes. If you have specific accessibility needs, contact us in advance so we can ensure the best experience.</p>
              </details>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
