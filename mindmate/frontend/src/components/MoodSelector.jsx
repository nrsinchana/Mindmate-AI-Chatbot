import { MOOD_OPTIONS } from './MoodBadge';

export default function MoodSelector({ value, onChange, compact = false }) {
  return (
    <div
      className={`grid gap-3 ${
        compact ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3'
      }`}
      role="radiogroup"
      aria-label="Select your mood"
    >
      {MOOD_OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`group flex ${
              compact ? 'flex-col items-center justify-center py-3 px-2 text-center' : 'items-center gap-3 p-4 text-left'
            } rounded-2xl border transition-all duration-200 ${
              active
                ? `${opt.bg} ${opt.border} ring-2 ring-[#789B83]/50 shadow-soft -translate-y-0.5`
                : 'border-[#E3ECE6] bg-[#F7F8F4]/70 hover:bg-white hover:border-[#C7DACD] hover:-translate-y-0.5'
            }`}
          >
            <span
              className={`${compact ? 'text-2xl' : 'text-3xl'} transition-transform duration-200 group-hover:scale-110`}
            >
              {opt.emoji}
            </span>
            <span
              className={`${compact ? 'mt-1.5 text-xs' : 'text-sm'} font-semibold ${
                active ? opt.text : 'text-[#303B35]'
              }`}
            >
              {opt.value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
