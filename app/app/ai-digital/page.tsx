export default function DigitalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Digital</h1>
        <p className="text-sm text-muted-foreground">
          Generate digital products. More tools coming soon.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left menu */}
        <div className="rounded-xl border bg-background p-4 lg:col-span-4 space-y-2">
          <button className="w-full rounded-md bg-white px-4 py-3 text-sm font-medium text-black">
            E-Book Generator (Active)
          </button>

          <button disabled className="w-full rounded-md border px-4 py-3 text-sm text-muted-foreground opacity-60">
            Coming soon...
          </button>
          <button disabled className="w-full rounded-md border px-4 py-3 text-sm text-muted-foreground opacity-60">
            Coming soon...
          </button>
        </div>

        {/* Right content */}
        <div className="rounded-xl border bg-background p-6 lg:col-span-8 space-y-4">
          <h2 className="text-xl font-semibold">E-Book Generator</h2>

          <input
            className="w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none"
            placeholder="Write a topic (e.g. How to start Etsy in 2026)"
          />

          <button className="w-full rounded-md bg-white px-4 py-3 text-sm font-medium text-black">
            Create E-Book
          </button>

          <div className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
            Result will appear here: PDF link + 3 cover images...
          </div>
        </div>
      </div>
    </div>
  );
}
