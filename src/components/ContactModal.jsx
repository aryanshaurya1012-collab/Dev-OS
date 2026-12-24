import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Copy, Check, ArrowUpRight, Send, Loader2, AlertCircle } from 'lucide-react';

const INQUIRY_TOPICS = ['WebGL / 3D', 'Systems UI', 'Protocol Design', 'Advisory'];

export default function ContactModal({ isOpen, onClose, portfolioData, mode = 'dark' }) {
  const [copied, setCopied] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('WebGL / 3D');
  const [isSending, setIsSending] = useState(false);
  const [sentMode, setSentMode] = useState(null); // null | 'webhook' | 'mailto'
  const [errorMsg, setErrorMsg] = useState('');
  const resetTimerRef = useRef(null);

  const isLight = (mode || portfolioData?.mode) === 'light';
  const email = portfolioData.socials?.email || 'contact@studio-vane.io';
  const contactEndpoint = portfolioData.socials?.contactEndpoint?.trim() || '';
  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    `[${selectedTopic}] Portfolio Inquiry`
  )}&body=${encodeURIComponent(message.trim())}`;

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
      setIsSending(false);
      setSentMode(null);
      setErrorMsg('');
    }
  }, [isOpen]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleCopyMessage() {
    if (!message.trim()) return;
    setErrorMsg('');
    try {
      await navigator.clipboard.writeText(message.trim());
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      setErrorMsg('Unable to access clipboard. Please select and copy your message manually.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isSending) return;
    setErrorMsg('');

    if (!contactEndpoint) {
      setSentMode('mailto');
      const link = document.createElement('a');
      link.href = mailtoHref;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setSentMode(null);
      }, 2200);
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          topic: selectedTopic,
          email: senderEmail.trim(),
          message: trimmedMessage,
        }),
      });

      if (!response.ok) {
        let serverDetail = '';
        try {
          const data = await response.json();
          if (Array.isArray(data?.errors) && data.errors.length > 0) {
            serverDetail = data.errors.map((err) => err.message).filter(Boolean).join(', ');
          } else if (typeof data?.error === 'string') {
            serverDetail = data.error;
          } else if (typeof data?.message === 'string') {
            serverDetail = data.message;
          }
        } catch {
          // Non-JSON error response; fall back to HTTP status
        }
        throw new Error(serverDetail || `Request failed (HTTP ${response.status}).`);
      }

      setSentMode('webhook');
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setSentMode(null);
        setSenderEmail('');
        setMessage('');
        onClose();
      }, 1500);
    } catch (err) {
      setErrorMsg(
        err?.message || 'Failed to send message. Please try again or use your mail app.'
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className={`absolute inset-0 cursor-pointer ${
              isLight ? 'bg-black/40 backdrop-blur-md' : 'bg-black/80 backdrop-blur-xl'
            }`}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full max-w-lg border rounded-2xl p-7 sm:p-10 shadow-2xl font-sans select-none ${
              isLight
                ? 'bg-white border-zinc-200 text-zinc-950 shadow-[0_25px_70px_rgba(0,0,0,0.18)]'
                : 'bg-[#0e0b14] border-white/15 text-[#e0e0e0] shadow-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isLight ? '#ffffff' : '#0e0b14',
              color: isLight ? '#09090b' : '#f4f4f5',
            }}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between pb-5 border-b ${
                isLight ? 'border-zinc-200' : 'border-white/10'
              }`}
            >
              <div>
                <h3
                  className={`font-serif text-2xl font-normal ${
                    isLight ? 'text-zinc-950 font-medium' : 'text-white'
                  }`}
                >
                  Direct Connect
                </h3>
                <p
                  className={`font-sans text-xs mt-1 ${
                    isLight ? 'text-zinc-700 font-medium' : 'text-zinc-400'
                  }`}
                >
                  Inquiries, protocol architecture &amp; collaborative builds.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className={`p-2 rounded-full border transition-all cursor-pointer ${
                  isLight
                    ? 'text-zinc-800 hover:text-black border-zinc-300 hover:border-black bg-zinc-100 hover:bg-zinc-200'
                    : 'text-zinc-400 hover:text-white border-white/10 hover:border-white'
                }`}
                aria-label="Close Contact Modal"
              >
                <X size={15} />
              </button>
            </div>

            {/* Direct Email Card */}
            <div
              className={`my-6 p-4 rounded-xl border flex items-center justify-between ${
                isLight
                  ? 'bg-zinc-50 border-zinc-200 text-zinc-950'
                  : 'bg-white/[0.03] border-white/10 text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-lg border ${
                    isLight
                      ? 'bg-purple-100 border-purple-300 text-purple-800'
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  }`}
                >
                  <Mail size={18} />
                </div>
                <div>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-widest block font-bold ${
                      isLight ? 'text-zinc-600' : 'text-zinc-500'
                    }`}
                  >
                    Direct Electronic Mail
                  </span>
                  <a
                    href={`mailto:${email}`}
                    className={`font-mono text-sm transition-colors font-bold ${
                      isLight
                        ? 'text-zinc-950 hover:text-purple-700'
                        : 'text-white hover:text-amber-400'
                    }`}
                  >
                    {email}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isLight
                    ? 'border-zinc-300 hover:border-zinc-900 bg-white text-zinc-950 hover:bg-zinc-100'
                    : 'border-white/10 hover:border-white/30 text-zinc-300 hover:text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check size={13} className="text-emerald-600 font-bold" />
                    <span className="text-emerald-600 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Dispatch Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <span
                  className={`block font-sans text-xs uppercase tracking-wider mb-2 font-bold ${
                    isLight ? 'text-zinc-900' : 'text-zinc-400'
                  }`}
                >
                  Engagement Scope
                </span>
                <div className="flex flex-wrap gap-2">
                  {INQUIRY_TOPICS.map((topic) => {
                    const active = selectedTopic === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSelectedTopic(topic)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                          active
                            ? isLight
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-white text-black border-white'
                            : isLight
                            ? 'bg-zinc-50 border-zinc-300 text-zinc-700 hover:border-zinc-900'
                            : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-white/30'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              {contactEndpoint && (
                <div>
                  <label
                    className={`block font-sans text-xs uppercase tracking-wider mb-2 font-bold ${
                      isLight ? 'text-zinc-900' : 'text-zinc-400'
                    }`}
                  >
                    Your Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={senderEmail}
                    onChange={(e) => {
                      setSenderEmail(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="you@domain.com"
                    className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-mono transition-colors border ${
                      isLight
                        ? 'bg-zinc-50 border-zinc-300 text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950 font-medium'
                        : 'bg-black/40 border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/80'
                    }`}
                  />
                </div>
              )}

              <div>
                <label
                  className={`block font-sans text-xs uppercase tracking-wider mb-2 font-bold ${
                    isLight ? 'text-zinc-900' : 'text-zinc-400'
                  }`}
                >
                  Message Payload
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Outline your architectural proposal or inquiry..."
                  className={`w-full rounded-xl p-3.5 text-xs font-mono transition-colors resize-none border ${
                    isLight
                      ? 'bg-zinc-50 border-zinc-300 text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950 font-medium'
                      : 'bg-black/40 border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/80'
                  }`}
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-mono ${
                    isLight
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  disabled={isSending || sentMode === 'webhook' || !message.trim()}
                  className={`flex-1 py-3 px-5 rounded-full font-sans text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-40 disabled:cursor-not-allowed ${
                    isLight
                      ? 'bg-zinc-950 text-white hover:bg-black'
                      : 'bg-white text-black hover:bg-zinc-200'
                  }`}
                >
                  {isSending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : sentMode === 'webhook' ? (
                    <>
                      <Check size={14} className="text-emerald-500" />
                      <span>Message Sent</span>
                    </>
                  ) : sentMode === 'mailto' ? (
                    <>
                      <Mail size={14} />
                      <span>Opening Mail App...</span>
                    </>
                  ) : contactEndpoint ? (
                    <>
                      <Send size={13} />
                      <span>Send Message</span>
                    </>
                  ) : (
                    <>
                      <Mail size={13} />
                      <span>Open Mail App</span>
                      <ArrowUpRight size={13} />
                    </>
                  )}
                </button>

                {contactEndpoint ? (
                  <a
                    href={mailtoHref}
                    className={`py-3 px-5 rounded-full font-sans text-xs font-bold uppercase tracking-wider border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isLight
                        ? 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-950'
                        : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-200 hover:text-white'
                    }`}
                  >
                    <span>Mail App</span>
                    <ArrowUpRight size={13} />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    disabled={!message.trim()}
                    className={`py-3 px-5 rounded-full font-sans text-xs font-bold uppercase tracking-wider border transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-950'
                        : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-200 hover:text-white'
                    }`}
                  >
                    {copiedMsg ? (
                      <>
                        <Check size={13} className="text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
