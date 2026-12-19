import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { HELP_DESK_REPLIES } from '../data/portalData';
import { usePortalStore } from '../store/usePortalStore';

interface ChatMessage {
  id: string;
  sender: 'desk' | 'user';
  text: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    sender: 'desk',
    text: 'Welcome to the BugVersity Help Desk. How may we cheerfully delay your request today?',
  },
];

export function HelpDeskWidget() {
  const [open, setOpen] = useState(false);
  const [showRealLinks, setShowRealLinks] = useState(false);
  const [input, setInput] = useState('');
  const [replyIndex, setReplyIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  const navigateDirect = usePortalStore((state) => state.navigateDirect);
  const setNoticesPage = usePortalStore((state) => state.setNoticesPage);
  const openBugJournal = usePortalStore((state) => state.openBugJournal);
  const addXp = usePortalStore((state) => state.addXp);
  const playCue = usePortalStore((state) => state.playCue);

  useEffect(() => {
    if (!open) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, showRealLinks]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    let reply: string;
    if (/hall\s*ticket/i.test(trimmed)) {
      reply = 'Great question. Have you tried the page you are already on?';
    } else if (/^yes[.!?\s]*$/i.test(trimmed)) {
      reply = 'Excellent. Try the page you were on before that.';
    } else {
      reply = HELP_DESK_REPLIES[replyIndex % HELP_DESK_REPLIES.length];
      setReplyIndex((prev) => prev + 1);
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
      { id: `d-${Date.now() + 1}`, sender: 'desk', text: reply },
    ]);
    setInput('');
    addXp(4);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="BugVersity Help Desk"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/40 bg-[#101A32] shadow-2xl shadow-black/60"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1E2E54] bg-[#0E172E] px-4 py-3">
              <div>
                <h2 className="font-display text-base font-bold text-[#F4F6FB]">
                  Help Desk
                </h2>
                <p className="text-[11px] text-[#9FB0CF]">
                  Scripted replies · Ceremonially unhelpful
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close help desk"
                className="rounded p-1.5 text-[#A7B6D4] transition-colors hover:bg-[#1E2E54] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages */}
            <div className="max-h-56 space-y-2.5 overflow-y-auto px-4 py-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.sender === 'desk'
                      ? 'bg-[#15213F] text-[#E2E8F0]'
                      : 'ml-8 bg-[#F59E0B]/20 text-[#FEF3C7]'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              <div ref={listEndRef} />
            </div>

            {/* Quick unhelpful prompts */}
            <div className="flex flex-wrap gap-1.5 border-t border-[#1E2E54] px-4 pt-3">
              <button
                type="button"
                onClick={() => sendMessage('Where is the hall ticket?')}
                className="rounded-md border border-[#2C4070] bg-[#0B1224] px-2.5 py-1 text-[11px] text-[#CBD5E1] transition-colors hover:border-[#F59E0B]/50 hover:text-white cursor-pointer"
              >
                Where is the hall ticket?
              </button>
              <button
                type="button"
                onClick={() => sendMessage('Yes.')}
                className="rounded-md border border-[#2C4070] bg-[#0B1224] px-2.5 py-1 text-[11px] text-[#CBD5E1] transition-colors hover:border-[#F59E0B]/50 hover:text-white cursor-pointer"
              >
                Yes.
              </button>
            </div>

            {/* Always visible rescue link + Emergency Exit */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <button
                type="button"
                onClick={() => setShowRealLinks((prev) => !prev)}
                className="text-xs font-medium text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                {showRealLinks ? 'Hide the real links' : 'Show me the real links.'}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateDirect(
                    'hallticket',
                    'Emergency Exit opened Hall Ticket without resetting progress.',
                  );
                  setOpen(false);
                }}
                className="text-[11px] font-medium text-[#99F6E4] underline decoration-[#2DD4BF]/70 underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                Emergency Exit
              </button>
            </div>
            <div className="px-4 pb-2.5">

              {showRealLinks && (
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-lg border border-[#1E2E54] bg-[#0B1224] p-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      navigateDirect('home', 'Jumped directly to Home.');
                      setOpen(false);
                    }}
                    className="rounded px-2 py-1 text-left text-[#F4F6FB] underline decoration-[#2C4070] underline-offset-2 hover:text-[#FDE68A] cursor-pointer"
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigateDirect('timetable', 'Jumped directly to Timetable.');
                      setOpen(false);
                    }}
                    className="rounded px-2 py-1 text-left text-[#F4F6FB] underline decoration-[#2C4070] underline-offset-2 hover:text-[#FDE68A] cursor-pointer"
                  >
                    Timetable
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNoticesPage(2);
                      navigateDirect('notices', 'Opened Notices straight at Notice 1.');
                      setOpen(false);
                    }}
                    className="rounded px-2 py-1 text-left text-[#F4F6FB] underline decoration-[#2C4070] underline-offset-2 hover:text-[#FDE68A] cursor-pointer"
                  >
                    Notice 1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigateDirect('hallticket', 'Opened Hall Ticket via Help Desk rescue.');
                      setOpen(false);
                    }}
                    className="rounded px-2 py-1 text-left text-[#FDE68A] underline decoration-[#F59E0B] underline-offset-2 hover:text-white cursor-pointer"
                  >
                    Hall Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      openBugJournal();
                      setOpen(false);
                    }}
                    className="col-span-2 rounded px-2 py-1 text-left text-[#A7B6D4] underline decoration-[#2C4070] underline-offset-2 hover:text-[#FDE68A] cursor-pointer"
                  >
                    Open Bug Journal (unlock 100% XP)
                  </button>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#1E2E54] bg-[#0E172E] px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask the desk..."
                aria-label="Message the help desk"
                className="min-w-0 flex-1 rounded-lg border border-[#2C4070] bg-[#0B1224] px-3 py-1.5 text-xs text-[#F4F6FB] placeholder:text-[#6B7FA6] focus:border-[#FBBF24] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F59E0B]/50 bg-[#F59E0B] text-[#0B1224] transition-colors hover:bg-[#FBBF24] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating toggle button with visible "Need help?" bubble */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            if (!prev) playCue('modal');
            return !prev;
          });
        }}
        aria-expanded={open}
        aria-label={open ? 'Close Help Desk chat' : 'Need help? Open Help Desk chat'}
        className="ml-auto inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#F59E0B]/50 bg-[#0C1329]/95 px-4 py-2.5 text-xs font-semibold text-[#FDE68A] shadow-lg shadow-black/45 backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:border-[#FBBF24] hover:text-white active:scale-95 cursor-pointer"
      >
        {open ? (
          <>
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
            <span>Need help?</span>
          </>
        )}
      </button>
    </div>
  );
}
