export function Bone({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`tone-wireframe-bone rounded-lg ${className}`}
    />
  );
}

export function LandingWireframe() {
  return (
    <main
      className="min-h-dvh flex items-center justify-center p-6"
      aria-busy="true"
      aria-label="Loading Anchor"
    >
      <div className="tone-paper w-full max-w-3xl p-8 sm:p-10 space-y-8">
        <div className="flex items-center justify-between">
          <Bone className="h-5 w-24" />
          <Bone className="h-4 w-28" />
        </div>
        <div className="space-y-3">
          <Bone className="h-11 w-4/5" />
          <Bone className="h-11 w-3/5" />
          <Bone className="h-4 w-full mt-2" />
          <Bone className="h-4 w-5/6" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--tone-border)]">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="pt-4 space-y-2.5">
              <Bone className="h-3 w-16" />
              <Bone className="h-4 w-3/4" />
              <Bone className="h-3 w-full" />
              <Bone className="h-3 w-4/5" />
            </div>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          <Bone className="h-11 w-44 rounded-[10px]" />
          <Bone className="h-11 w-32 rounded-[10px]" />
        </div>
      </div>
    </main>
  );
}

export function AuthWireframe() {
  return (
    <main
      className="min-h-dvh flex items-center justify-center p-5"
      aria-busy="true"
      aria-label="Loading sign in"
    >
      <div className="tone-paper w-full max-w-md p-7 sm:p-8 space-y-5">
        <div className="space-y-2">
          <Bone className="h-3.5 w-24" />
          <Bone className="h-8 w-52" />
          <Bone className="h-4 w-64" />
        </div>
        <Bone className="h-10 w-full rounded-[10px]" />
        <Bone className="h-11 w-full rounded-[10px]" />
        <div className="flex items-center gap-3 py-1">
          <div className="h-px flex-1 bg-[var(--tone-border)]" />
          <Bone className="h-3 w-14" />
          <div className="h-px flex-1 bg-[var(--tone-border)]" />
        </div>
        <div className="space-y-3.5">
          <Bone className="h-10 w-full rounded-[10px]" />
          <Bone className="h-10 w-full rounded-[10px]" />
          <Bone className="h-11 w-full rounded-[10px]" />
        </div>
      </div>
    </main>
  );
}

export function WorkspaceWireframe() {
  return (
    <div
      className="min-h-dvh pb-20"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      {/* Header Wireframe */}
      <header className="border-b border-[var(--tone-border)] bg-[var(--tone-paper)]">
        <div className="mx-auto max-w-6xl px-5 py-3.5 flex items-center justify-between gap-4">
          <Bone className="h-5 w-20" />
          <Bone className="hidden sm:block h-9 w-80 rounded-[10px]" />
          <div className="flex items-center gap-2">
            <Bone className="h-9 w-16 rounded-[10px]" />
            <Bone className="h-9 w-9 rounded-[10px]" />
            <Bone className="h-9 w-9 rounded-[10px]" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 pt-6 space-y-8">
        {/* Quick Capture Bar Wireframe */}
        <div className="tone-paper p-3 flex items-center gap-3">
          <Bone className="h-9 flex-1 rounded-[10px]" />
          <Bone className="h-9 w-20 rounded-[10px]" />
          <Bone className="h-9 w-24 rounded-[10px]" />
        </div>

        {/* 3-Slot Anchor Strip Wireframe */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <Bone className="h-4 w-40" />
            <Bone className="h-3 w-12" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="tone-paper p-5 space-y-3 border-[var(--tone-accent-border)]/60"
              >
                <div className="flex justify-between items-center">
                  <Bone className="h-3 w-16" />
                  <Bone className="h-4 w-4" />
                </div>
                <Bone className="h-5 w-4/5" />
                <Bone className="h-3.5 w-3/5" />
                <div className="flex justify-between items-center pt-2 border-t border-[var(--tone-border)]">
                  <Bone className="h-3 w-12" />
                  <Bone className="h-6 w-24" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Spatial Zones Wireframe */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1, 2, 3].map((zone) => (
            <div key={zone} className="tone-paper p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--tone-border)]">
                <Bone className="h-4 w-28" />
                <Bone className="h-3 w-6" />
              </div>
              {[0, 1].map((row) => (
                <div
                  key={row}
                  className="py-2 flex items-start gap-3 border-b border-[var(--tone-border)] last:border-b-0"
                >
                  <Bone className="h-4 w-4 rounded mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <Bone className="h-4 w-4/5" />
                    <Bone className="h-3 w-2/5" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
