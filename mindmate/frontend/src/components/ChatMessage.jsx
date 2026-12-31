import { Leaf } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const timeLabel = new Date(message.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`animate-message-in flex items-end gap-2.5 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && (
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAE5F4] text-[#534175] border border-[#D8CEF0]/70 mb-5"
          aria-hidden="true"
        >
          <Leaf className="h-4 w-4" />
        </div>
      )}

      <div className={`flex max-w-[85%] sm:max-w-[74%] flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-3xl px-4 py-3 text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap shadow-xs ${
            isUser
              ? 'rounded-br-md bg-[#789B83] text-white'
              : 'rounded-bl-md border border-[#EAE5F4] bg-[#FBF9FE] text-[#303B35]'
          }`}
        >
          {message.content}
        </div>
        <span className="mt-1 px-2 text-[11px] text-[#849087]">{timeLabel}</span>
      </div>
    </div>
  );
}
