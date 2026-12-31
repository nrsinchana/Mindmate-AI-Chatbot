import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WellnessTip({ tip }) {
  return (
    <div className="rounded-3xl border border-[#D8CEF0]/70 bg-gradient-to-br from-[#EAE5F4]/85 via-[#F7F8F4] to-[#E5EFF5]/85 p-6 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#534175] shadow-xs">
          <Sparkles className="h-3.5 w-3.5" />
          Daily Inspiration
        </span>
        <Link
          to="/wellness"
          className="text-xs font-semibold text-[#426B55] hover:underline"
        >
          Explore More
        </Link>
      </div>

      {tip ? (
        <div className="mt-4">
          <h3 className="font-heading text-lg font-semibold text-[#303B35]">{tip.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#303B35]/85">{tip.description}</p>
          <p className="mt-3 text-xs font-medium text-[#849087]">
            {tip.category} • {tip.duration}
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <h3 className="font-heading text-lg font-semibold text-[#303B35]">
            Slow down for one quiet minute
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#303B35]/85">
            Inhale gently for 4 seconds, soften your shoulders, and exhale for 6. You do not have
            to solve everything all at once.
          </p>
        </div>
      )}
    </div>
  );
}
