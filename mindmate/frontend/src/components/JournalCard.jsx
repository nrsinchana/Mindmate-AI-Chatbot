import { Edit3, Trash2 } from 'lucide-react';

export default function JournalCard({ entry, onEdit, onDelete }) {
  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-[#E6DAC2]/80 bg-gradient-to-br from-[#FAF7F0] via-white to-[#F6F4FB] p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-lg font-semibold text-[#303B35] leading-snug">
            {entry.title}
          </h3>
          <div className="flex shrink-0 items-center gap-1 opacity-80 group-hover:opacity-100 transition">
            <button
              type="button"
              onClick={() => onEdit(entry)}
              className="rounded-xl p-2 text-[#849087] hover:bg-[#EAE5F4] hover:text-[#534175] transition"
              aria-label="Edit journal entry"
              title="Edit"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(entry)}
              className="rounded-xl p-2 text-[#849087] hover:bg-[#FAF1EF] hover:text-[#8B4A42] transition"
              aria-label="Delete journal entry"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#303B35]/90">
          {entry.content}
        </p>
      </div>

      <p className="mt-5 border-t border-[#F2EBDD] pt-3 text-xs text-[#849087]">
        {new Date(entry.created_at).toLocaleString([], {
          dateStyle: 'medium',
          timeStyle: 'short',
        })}
      </p>
    </article>
  );
}
