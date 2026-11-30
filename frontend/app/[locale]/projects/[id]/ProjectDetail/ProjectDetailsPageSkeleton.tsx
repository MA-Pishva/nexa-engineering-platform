type ProjectPageSkeletonProps = {
  labels: {
    loading: string;
  };
  AnimatedTitle?: React.ReactNode;
};

export function ProjectDetailsPageSkeleton({
  labels,
  AnimatedTitle,
}: ProjectPageSkeletonProps) {
  type Labels = {
    loading: string;
    failed: string;
    empty: string;
    learnMore: string;
  };

  const DEFAULT_LABELS: Labels = {
    loading: "Loading slides…",
    failed: "Failed to load slides",
    empty: "No slides available",
    learnMore: "Learn More",
  };
  const L: Labels = { ...DEFAULT_LABELS, ...(labels ?? {}) };

  return (
    <>
      <div className="relative w-full h-screen flex items-center justify-center bg-blue-800">
        <span className="text-sm text-white/80 bg-black/40 px-3 py-1 rounded">
          {L.loading}
        </span>
      </div>

      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 text-white">
            {AnimatedTitle}
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              {labels.loading}
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mb-20">
            {[0, 1].map((col) => (
              <div key={col} className="block">
                <div className="h-7 w-48 bg-blue-500 rounded mb-6 animate-pulse" />
                <ul className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <li key={i} className="flex items-start animate-pulse">
                      <div className="w-5 h-5 mt-1 ltr:mr-3 rtl:ml-3 rounded bg-blue-600 flex-shrink-0" />
                      <span className="h-4 w-5/6 bg-blue-500/80 rounded inline-block" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div className="block">
              <div className="h-7 w-56 bg-blue-500 rounded mb-6 animate-pulse" />
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="px-4 py-3 bg-sky-600/70 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            </div>

            <div className="block">
              <div className="h-7 w-40 bg-blue-500 rounded mb-6 animate-pulse" />
              <ul className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="flex items-start animate-pulse">
                    <div className="w-5 h-5 mt-1 ltr:mr-3 rtl:ml-3 rounded bg-[#3B82F6] flex-shrink-0" />
                    <span className="h-4 w-5/6 bg-blue-500/80 rounded inline-block" />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="text-center mt-20">
            <div className="animate-pulse">
              <div className="h-6 w-72 mx-auto bg-blue-500/80 rounded mb-4" />
              <div className="h-5 w-96 max-w-full mx-auto bg-blue-500/60 rounded mb-8" />
              <div className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-[#3B82F6]/80 w-56 opacity-80" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
