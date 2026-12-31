import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Leaf, ShieldAlert, Trash2 } from 'lucide-react';
import { chatApi } from '../services/api';
import ConversationList from '../components/ConversationList';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';

const STARTER_CARDS = [
  { text: "I'm feeling stressed today.", tone: 'bg-[#EEF3EE] border-[#C7DACD] text-[#426B55]' },
  { text: 'I need some motivation.', tone: 'bg-[#EAE5F4]/80 border-[#D8CEF0] text-[#534175]' },
  { text: 'Help me relax.', tone: 'bg-[#E5EFF5] border-[#CCE0EC] text-[#466F89]' },
  { text: 'I want to talk about my day.', tone: 'bg-[#F2EBDD] border-[#E6DAC2] text-[#6D5F47]' },
];

export default function ChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const [crisisBanner, setCrisisBanner] = useState(false);
  const [error, setError] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const selectConversation = async (id) => {
    setError('');
    setCrisisBanner(false);
    setLoadingChat(true);
    try {
      const detail = await chatApi.getConversation(id);
      setActiveConvId(detail.id);
      setMessages(detail.messages || []);
      setSearchParams({ id: String(detail.id) });
    } catch (err) {
      setError(err.message || 'Unable to load conversation.');
    } finally {
      setLoadingChat(false);
    }
  };

  useEffect(() => {
    async function init() {
      setLoadingList(true);
      try {
        const list = await chatApi.listConversations();
        setConversations(list);
        const paramId = Number(searchParams.get('id'));
        if (paramId && list.some((c) => c.id === paramId)) {
          await selectConversation(paramId);
        }
      } catch (err) {
        setError(err.message || 'Unable to load conversation history.');
      } finally {
        setLoadingList(false);
      }
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setCrisisBanner(false);
    setError('');
    setSearchParams({});
  };

  const handleSend = async (textOverride = null) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    setError('');
    if (!textOverride) setInput('');

    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    setSending(true);

    try {
      const res = await chatApi.sendMessage({
        message: text,
        conversation_id: activeConvId,
      });

      setActiveConvId(res.conversation.id);
      setSearchParams({ id: String(res.conversation.id) });
      setCrisisBanner(Boolean(res.crisis_detected));

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticMsg.id),
        res.user_message,
        res.assistant_message,
      ]);

      const updatedList = await chatApi.listConversations();
      setConversations(updatedList);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
      if (!textOverride) setInput(text);
      setError(err.message || 'Failed to get a response from MindMate AI.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteConversation = async () => {
    if (!activeConvId) {
      handleNewConversation();
      setConfirmClearOpen(false);
      return;
    }
    try {
      await chatApi.deleteConversation(activeConvId);
      setConversations((prev) => prev.filter((c) => c.id !== activeConvId));
      handleNewConversation();
    } catch (err) {
      setError(err.message || 'Failed to clear conversation.');
    } finally {
      setConfirmClearOpen(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] lg:h-[calc(100vh-4rem)] flex-col gap-5 lg:flex-row animate-fade-in">
      <ConversationList
        conversations={conversations}
        activeId={activeConvId}
        loading={loadingList}
        onSelect={selectConversation}
        onNew={handleNewConversation}
      />

      <section className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-[#E3ECE6] bg-white shadow-card">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#EEF3EE] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF3EE] text-[#426B55]">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-sm font-bold text-[#303B35]">MindMate Companion</h1>
              <p className="text-xs text-[#849087]">A calm, supportive listener</p>
            </div>
          </div>

          {(activeConvId || messages.length > 0) && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E3ECE6] bg-[#F7F8F4] px-3.5 py-1.5 text-xs font-medium text-[#849087] hover:border-[#E8CFCB] hover:bg-[#FAF1EF] hover:text-[#8B4A42] transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          )}
        </div>

        {/* Crisis Safety Banner */}
        {crisisBanner && (
          <div className="border-b border-[#E8D7C5] bg-[#FAF4EC] px-5 py-3 text-xs text-[#6D4C32] flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <strong>Immediate Support Available:</strong> If you are in immediate danger in India,
              call <strong>112</strong> or Tele-MANAS at <strong>14416</strong>, and reach out to a
              trusted person so you are not alone.
            </div>
          </div>
        )}

        {/* Messages / Welcome Screen */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#F7F8F4]/55 to-white p-4 sm:p-6 space-y-4">
          {loadingChat ? (
            <div className="flex h-full items-center justify-center">
              <LoadingSpinner label="Opening your conversation..." />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center max-w-lg mx-auto py-4">
              {/* Soft Animated Nature Visual */}
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#EEF3EE] to-[#EAE5F4] shadow-soft animate-breathe">
                <Leaf className="h-9 w-9 text-[#426B55]" />
              </div>

              <h2 className="mt-5 font-heading text-2xl sm:text-3xl font-bold text-[#303B35]">
                Hello, I&apos;m MindMate 🌿
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#849087]">
                How are you feeling today? I&apos;m here to listen.
              </p>

              <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
                {STARTER_CARDS.map((card) => (
                  <button
                    key={card.text}
                    type="button"
                    onClick={() => handleSend(card.text)}
                    className={`rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-card ${card.tone}`}
                  >
                    {card.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
          )}

          {sending && (
            <div className="flex items-end gap-2.5 animate-message-in">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAE5F4] text-[#534175]">
                <Leaf className="h-4 w-4" />
              </div>
              <div className="rounded-3xl rounded-bl-md border border-[#EAE5F4] bg-[#FBF9FE] px-4 py-3.5">
                <div className="flex items-center gap-1.5" aria-label="MindMate is typing">
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#789B83]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#789B83]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#789B83]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div className="px-4 pb-2">
            <ToastNotification type="error" message={error} onClose={() => setError('')} />
          </div>
        )}

        <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} disabled={sending} />
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear this conversation?"
        description="This will permanently delete this conversation and all its messages from your account."
        confirmLabel="Clear Chat"
        danger
        onConfirm={handleDeleteConversation}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
