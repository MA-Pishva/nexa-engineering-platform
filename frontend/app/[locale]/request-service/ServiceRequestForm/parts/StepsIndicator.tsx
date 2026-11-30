'use client';

export default function StepsIndicator({
  total,
  current,
}: {
  total: number;
  current: number;
}) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-center">
        {Array.from({ length: total }, (_, i) => i + 1).map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={[
                "flex items-center justify-center rounded-full font-semibold",
                "w-6 h-6 text-xs md:w-8 md:h-8 md:text-sm",
                step <= current
                  ? "bg-[#007BFF] dark:bg-[#3B82F6] text-white"
                  : "bg-gray-200 dark:bg-white/10 text-[#6C757D] dark:text-gray-400",
              ].join(" ")}
            >
              {step}
            </div>

            {step < total && (
              <div
                className={[
                  "h-0.5 mx-1 md:mx-2",
                  "w-8 md:w-12",
                  step < current
                    ? "bg-[#007BFF] dark:bg-[#3B82F6]"
                    : "bg-gray-200 dark:bg-white/10",
                ].join(" ")}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
