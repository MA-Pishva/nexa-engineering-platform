import "@/app/globals.css";

type TVErrorProps = {
  code?: string | number;
  title?: string;
  message?: string;
  actionHref?: string;
  actionLabel?: string;
  onRetry?: () => void;
};

export function TVError({
  code = "ERROR",
  title = "Something went wrong",
  message = "An unexpected issue occurred. Please try again, or go back home.",
  actionHref = "/",
  actionLabel = "Back to home",
  onRetry,
}: TVErrorProps) {
  return (
    <section className="min-h-[100vh] bg-gradient-to-b from-blue-900 to-blue-800 flex items-center justify-center px-6">
      <div
        className="    
            tv-container
            [--tv-w:300px]
            sm:[--tv-w:380px]
            md:[--tv-w:520px]
            lg:[--tv-w:640px]"
            role="alert"
            aria-live="polite"
      >
        <div className="tv-screen">
          <div className="static" />
          <div className="error-layer">
            <div>
              <div className="error-title">{String(code)}</div>
              <div className="error-subtitle">{title}</div>
              <p className="error-detail">{message}</p>

              <div className="mt-4 flex items-center justify-center gap-3">
                {onRetry ? (
                  <button
                    onClick={onRetry}
                    className="inline-flex items-center justify-center rounded-lg px-4 h-10 bg-[#2563EB] text-white font-semibold hover:opacity-90 transition"
                  >
                    Retry
                  </button>
                ) : null}
                <a
                  href={actionHref}
                  className="inline-flex items-center justify-center rounded-lg px-4 h-10 bg-[#3B82F6] text-white font-semibold hover:opacity-90 transition"
                >
                  {actionLabel}
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="tv-stand" />
      </div>
    </section>
  );
}
