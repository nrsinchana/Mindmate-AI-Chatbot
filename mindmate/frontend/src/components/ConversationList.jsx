import { MessageCircle, MessageSquarePlus } from 'lucide-react';

export default function ConversationList({
  conversations = [],
  activeId,
  loading = false,
  onSelect,
  onNew,
}) {
  return (
    <aside className="flex w-full lg:w-72 shrink-0 flex-col rounded-3xl border border-[#E3ECE6] bg-white p-4 shadow-card">
      <button
        type="button"
        onClick={onNew}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#789B83] px-4 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-[#426B55] transition"
      >
        <MessageSquarePlus className="h-4 w-4" />
        New Conversation
      </button>

      <p className="mt-4 mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#849087]">
        Past Conversations
      </p>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-36 lg:max-h-none">
        {loading ? (
          <p className="px-2 py-4 text-xs text-[#849087]">Loading conversations...</p>
        ) : conversations.length === 0 ? (
          <div className="rounded-2xl bg-[#F7F8F4] p-4 text-center text-xs text-[#849087]">
            Your saved conversations will appear here.
          </div>
        ) : (
          conversations.map((conv) => {
            const active = activeId === conv.id;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv.id)}
                className={`flex w-full items-start gap-2.5 rounded-2xl px-3 py-2.5 text-left transition ${
                  active
                    ? 'bg-[#EEF3EE] text-[#426B55] font-semibold border border-[#C7DACD]/60'
                    : 'text-[#303B35] hover:bg-[#F7F8F4]'
                }`}
              >
                <MessageCircle className="h-4 w-4 shrink-0 mt-0.5 opacity-70" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{conv.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#849087]">
                    {new Date(conv.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
