export default function Loading() {
  return (
    <section className="min-h-[100svh] flex items-center justify-center bg-gradient-to-b from-blue-900 to-blue-800">
      <div className="text-center">
        <div className="loader text-6xl md:text-7xl font-extrabold leading-none select-none" role="status" aria-label="Loading">
          <span className="letter l text-white/90">L</span>
          <span className="letter o text-white/90">O</span>
          <span className="letter a text-white/90">A</span>
          <span className="letter d text-white/90">D</span>
          <span className="letter ispan text-white/90">I</span>
          <span className="letter n text-white/90">N</span>
          <span className="letter g text-white/90">G</span>
        </div>

        <p className="mt-6 text-blue-100 text-lg">
          Please wait while we prepare your content…
        </p>
      </div>
    </section>
  );
}
