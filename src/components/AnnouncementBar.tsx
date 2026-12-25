import React, { useEffect, useState } from 'react';

interface AnnouncementBarProps {
  onExploreSale: () => void;
}

const DEADLINE_STORAGE_KEY = 'azveria_sale_deadline_v1';
const INITIAL_DURATION_MS = (15 * 3600 + 29 * 60 + 34) * 1000;

function getOrCreateDeadline(): number {
  try {
    const saved = localStorage.getItem(DEADLINE_STORAGE_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed > Date.now() + 5000) {
        return parsed;
      }
    }
    const next = Date.now() + INITIAL_DURATION_MS;
    localStorage.setItem(DEADLINE_STORAGE_KEY, String(next));
    return next;
  } catch {
    return Date.now() + INITIAL_DURATION_MS;
  }
}

function getRemainingParts(deadline: number) {
  const totalSeconds = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return {
    hrs: String(hrs).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ onExploreSale }) => {
  const [deadline, setDeadline] = useState<number>(() => getOrCreateDeadline());
  const [timeLeft, setTimeLeft] = useState(() => getRemainingParts(deadline));

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (Date.now() >= deadline) {
        const next = Date.now() + INITIAL_DURATION_MS;
        try {
          localStorage.setItem(DEADLINE_STORAGE_KEY, String(next));
        } catch {
          // Ignore storage errors
        }
        setDeadline(next);
        setTimeLeft(getRemainingParts(next));
      } else {
        setTimeLeft(getRemainingParts(deadline));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [deadline]);

  const boxes = [
    { value: timeLeft.hrs, label: 'HRS' },
    { value: timeLeft.mins, label: 'MINS' },
    { value: timeLeft.secs, label: 'SECS' },
  ];

  return (
    <div className="bg-[#C5A46D] text-white border-b border-[#B39159]">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-center">
        <button
          type="button"
          onClick={onExploreSale}
          aria-label="Sale countdown timer — view seasonal sale"
          className="inline-flex items-center gap-2.5 sm:gap-3.5 cursor-pointer group"
        >
          <span className="text-[11px] sm:text-[13px] font-extrabold tracking-[0.16em] uppercase text-white group-hover:opacity-90 transition-opacity">
            SALE ENDS IN
          </span>

          <div className="inline-flex items-center gap-1 sm:gap-1.5">
            {boxes.map((unit, index) => (
              <React.Fragment key={unit.label}>
                <div className="min-w-[36px] sm:min-w-[42px] px-1.5 py-1 rounded-[5px] bg-[#171717] text-white flex flex-col items-center justify-center leading-none shadow-xs">
                  <span className="text-[13px] sm:text-[14px] font-bold tabular-nums">
                    {unit.value}
                  </span>
                  <span className="mt-0.5 text-[7.5px] sm:text-[8px] font-semibold tracking-[0.08em] text-[#E2C185]">
                    {unit.label}
                  </span>
                </div>
                {index < boxes.length - 1 && (
                  <span className="text-[#171717] font-bold text-sm leading-none" aria-hidden="true">
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </button>
      </div>
    </div>
  );
};
