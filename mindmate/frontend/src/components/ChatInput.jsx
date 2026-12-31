import { useState } from 'react';
import { Mic, MicOff, Send } from 'lucide-react';

export default function ChatInput({ value, onChange, onSend, disabled = false }) {
  const [listening, setListening] = useState(false);
  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  const handleVoiceToggle = () => {
    if (!SpeechRecognition || listening) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        onChange(value ? `${value} ${transcript}` : transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className="border-t border-[#E3ECE6] bg-white/85 px-4 py-3.5 sm:px-6"
    >
      <div className="flex items-center gap-2 rounded-full border border-[#D7E4DA] bg-[#F7F8F4] px-3 py-1.5 shadow-xs focus-within:border-[#789B83] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#789B83]/20 transition">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Share what's on your mind..."
          disabled={disabled}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-[#303B35] placeholder:text-[#849087] focus:outline-none"
        />

        {SpeechRecognition && (
          <button
            type="button"
            onClick={handleVoiceToggle}
            disabled={disabled}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
              listening
                ? 'bg-[#EAE5F4] text-[#534175] animate-pulse'
                : 'text-[#849087] hover:bg-[#EEF3EE] hover:text-[#426B55]'
            }`}
            title={listening ? 'Listening...' : 'Voice input'}
            aria-label={listening ? 'Listening for voice input' : 'Start voice input'}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}

        <button
          type="submit"
          disabled={!value.trim() || disabled}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#789B83] text-white shadow-soft hover:bg-[#426B55] transition disabled:opacity-45"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
