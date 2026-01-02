import React, { useState, useEffect, useRef } from 'react';
import {
  SendHorizonal,
  MessageSquareText,
  Linkedin,
  Mail,
  Twitter,
} from 'lucide-react';

type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string };
type Mode = 'Developer You' | 'Designer You' | 'Mentor You';

const STORAGE_KEY = 'chat_assistant_messages_v1';
const PROFILE_KEY = 'chat_assistant_profile_v1';
const MODE_KEY = 'chat_assistant_mode_v1';

const SYSTEM_PROMPT = `You are Chat Assistant for Aditya Raj (adityaraj).
Be friendly, concise, and professional. Represent Aditya's voice: helpful, humble, and enthusiastic about coding and learning.
Answer questions about Aditya's projects, background, skills, and interests using the information from his portfolio site.
If asked about code or technical topics, provide clear explanations and examples.
Keep responses short unless the user asks for detail.
Do not fabricate private data.`;

const INITIAL_MESSAGES: ChatMessage[] = [
  { role: 'system', content: SYSTEM_PROMPT },
  {
    role: 'assistant',
    content:
      "Hey there! I'm Aditya's Chat Assistant — ask me about projects, skills, or anything related to Aditya's portfolio. I can also help with coding questions.",
  },
];

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiProvider, setAiProvider] = useState<string | null>(null);
  const [aiConnected, setAiConnected] = useState<boolean | null>(null);
  const [mode, setMode] = useState<Mode>('Developer You');
  const [profile, setProfile] = useState<{ name?: string; title?: string }>({});
  const [listening, setListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [resumeReply, setResumeReply] = useState<string | null>(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSentRef = useRef<number>(0);
  const recognitionRef = useRef<any>(null);

  /* ---------------- Load Chat ---------------- */
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setMessages(JSON.parse(stored));
        return;
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setMessages(INITIAL_MESSAGES);
  }, []);

  /* ---------------- Persist Chat ---------------- */
  useEffect(() => {
    if (messages.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  /* ---------------- Auto Scroll ---------------- */
  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  /* ---------------- Health Check ---------------- */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/openai');
        if (!res.ok) throw new Error();
        const data = await res.json();
        setAiConnected(Boolean(data.configured));
        setAiProvider(data.provider || null);
      } catch {
        setAiConnected(false);
        setAiProvider(null);
      }
    })();
  }, []);

  /* ---------------- Profile & Mode Persistence ---------------- */
  useEffect(() => {
    const p = localStorage.getItem(PROFILE_KEY);
    if (p) {
      try {
        setProfile(JSON.parse(p));
      } catch {}
    }
    const m = localStorage.getItem(MODE_KEY) as Mode | null;
    if (m) setMode(m);
  }, []);

  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(MODE_KEY, mode);
  }, [mode]);

  /* ---------------- Speech Recognition / TTS setup ---------------- */
  useEffect(() => {
    const Win: any = window as any;
    const SpeechRecognition = Win.SpeechRecognition || Win.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onresult = (ev: any) => {
        const text = ev.results[0][0].transcript;
        setInput((cur) => (cur ? cur + ' ' + text : text));
      };
      recognitionRef.current.onend = () => setListening(false);
    }
  }, []);

  /* ---------------- Restart ---------------- */
  const restartConversation = () => {
    if (!confirm('Clear chat history?')) return;
    setMessages(INITIAL_MESSAGES);
    setInput('');
    setError(null);
  };

  /* ---------------- AI Call ---------------- */
  const callOpenAI = async (conversation: ChatMessage[]) => {
    const modePrompts: Record<Mode, string> = {
      'Developer You': 'Answer as a pragmatic software developer: include technical detail, code snippets when helpful, and concrete advice.',
      'Designer You': 'Answer focusing on UX, design decisions, product thinking and visual polish; prefer high-level clarity over code.',
      'Mentor You': 'Answer with teaching tone: explain concepts step-by-step and suggest learning resources and next steps.',
    };

    setIsTyping(true);
    setError(null);

    const profileNote = profile.name ? `User: ${profile.name}${profile.title ? ` — ${profile.title}` : ''}` : '';
    const combinedSystem: ChatMessage = {
      role: 'system',
      content: `${SYSTEM_PROMPT}\nMode: ${mode}\n${modePrompts[mode]}\n${profileNote}`,
    };

    try {
      const resp = await fetch('/api/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [combinedSystem, ...conversation] }),
      });

      if (!resp.ok) {
        let bodyText = null;
        try {
          const errJson = await resp.json();
          bodyText = JSON.stringify(errJson);
        } catch (e) {
          bodyText = await resp.text();
        }
        console.error('Proxy OpenAI error', resp.status, bodyText);
        setError(`AI proxy error (status ${resp.status}): ${bodyText}`);
        return 'Sorry, I could not reach the AI service right now.';
      }

      const data = await resp.json();
      if (ttsEnabled && typeof window !== 'undefined' && data.reply) {
        try {
          const utter = new SpeechSynthesisUtterance(data.reply);
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utter);
        } catch {}
      }

      return data.reply || 'Sorry, I had no response.';
    } catch (err: any) {
      console.error('Proxy call error', err);
      setError('Failed to contact AI proxy. See console for details.');
      return 'Sorry, something went wrong while contacting the AI service.';
    } finally {
      setIsTyping(false);
    }
  };

  /* ---------------- Voice & Resume helpers ---------------- */
  const toggleListening = () => {
    const r = recognitionRef.current;
    if (!r) return alert('Speech recognition not supported in this browser.');
    if (listening) {
      r.stop();
      setListening(false);
    } else {
      r.start();
      setListening(true);
    }
  };

  const onSelectResume = (file?: File) => {
    if (!file) return;
    setResumeFile(file);
    const name = file.name.toLowerCase();
    if (name.endsWith('.txt') || name.endsWith('.md') || file.type.startsWith('text')) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        setResumeText(text);
        setResumeReply(null);
      };
      reader.readAsText(file);
    } else {
      alert('Resume upload currently supports text/markdown files. For PDFs, please copy-paste the text for review.');
    }
  };

  /* ---------------- Send Message ---------------- */
  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    // simple rate limit
    if (Date.now() - lastSentRef.current < 600) return;
    lastSentRef.current = Date.now();

    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    setInput('');

    setMessages((prev) => [...prev, userMsg]);

    const recent: ChatMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.filter((m) => m.role !== 'system').slice(-20),
      userMsg,
    ];

    // remove existing typing indicators
    setMessages((prev) => prev.filter((m) => m.content !== '…'));
    setMessages((prev) => [...prev, { role: 'assistant', content: '…' }]);

    inputRef.current?.focus();

    const reply = await callOpenAI(recent);

    setMessages((prev) => {
      const clean = prev.filter((m) => m.content !== '…');
      return [...clean, { role: 'assistant', content: reply }];
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white py-16 px-4 flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-5">Chat Assistant</h1>

      <div className="w-full max-w-xl bg-neutral-900 rounded-lg shadow-xl p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-gray-700 pb-4">
          <div className="bg-green-600 rounded-full w-10 h-10 flex items-center justify-center">
            <MessageSquareText />
          </div>
          <div>
            <div className="font-semibold">Aditya's Assistant</div>
            <div className="text-xs">
              {aiConnected === null
                ? 'Checking…'
                : aiConnected
                ? `Connected (${aiProvider ?? 'AI'})`
                : 'Not connected'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
              className="bg-neutral-800 text-xs px-2 py-1 rounded"
              aria-label="Assistant mode"
            >
              <option>Developer You</option>
              <option>Designer You</option>
              <option>Mentor You</option>
            </select>

            <input
              value={profile.name || ''}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              placeholder="Your name"
              className="bg-neutral-800 text-xs px-2 py-1 rounded"
              aria-label="Your name"
            />

            <input
              value={profile.title || ''}
              onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              placeholder="Title"
              className="bg-neutral-800 text-xs px-2 py-1 rounded"
              aria-label="Your title"
            />

            <button
              onClick={toggleListening}
              className={`px-2 py-1 text-xs rounded ${listening ? 'bg-red-600' : 'bg-gray-700'}`}
              aria-pressed={listening}
            >
              {listening ? 'Stop' : 'Mic'}
            </button>

            <label className="text-xs flex items-center gap-1">
              <input
                type="checkbox"
                checked={ttsEnabled}
                onChange={(e) => setTtsEnabled(e.target.checked)}
              />
              TTS
            </label>

            <input
              id="resume-upload"
              type="file"
              accept=".txt,.md,text/*"
              onChange={(e) => onSelectResume(e.target.files?.[0])}
              className="hidden"
            />
            <label htmlFor="resume-upload" className="underline text-xs cursor-pointer">
              Upload Resume
            </label>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={listRef}
          className="h-[360px] overflow-y-auto space-y-3 pr-1"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`rounded-lg px-4 py-2 max-w-[75%] text-sm ${
                  msg.role === 'user'
                    ? 'bg-green-600'
                    : 'bg-gray-800'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        {error && <div className="text-sm text-red-400">{error}</div>}

        {/* Input */}
        <div className="flex gap-2 border-t border-gray-700 pt-4">
          <textarea
            ref={inputRef}
            rows={2}
            disabled={isTyping}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            className="flex-1 px-4 py-3 rounded-md bg-neutral-800 resize-none"
            placeholder="Ask something…"
          />
          <button
            disabled={isTyping}
            onClick={sendMessage}
            className={`p-3 rounded-md ${
              isTyping
                ? 'bg-gray-600 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            <SendHorizonal size={18} />
          </button>
        </div>

        <div className="flex justify-between text-xs text-gray-400">
          <button onClick={restartConversation} className="underline">
            Restart
          </button>
          <span>Stored locally</span>
        </div>
      </div>

      {/* Resume section */}
      <div className="w-full max-w-xl bg-neutral-900 rounded-lg shadow-xl p-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold">Resume Review</div>
          <div className="text-xs text-gray-400">Upload a text/markdown resume for quick AI feedback</div>
        </div>

        <div className="space-y-3">
          <div className="text-sm text-gray-300">{resumeFile ? `Selected: ${resumeFile.name}` : 'No file selected'}</div>
          {resumeText && (
            <div className="max-h-48 overflow-y-auto bg-neutral-800 p-3 rounded text-sm text-gray-200">
              <pre className="whitespace-pre-wrap">{resumeText.slice(0, 400)}</pre>
              {resumeText.length > 400 && <div className="text-xs text-gray-400">…preview truncated</div>}
            </div>
          )}

          <div className="flex gap-2">
            <label htmlFor="resume-upload" className="px-3 py-2 bg-gray-700 rounded text-sm cursor-pointer">Choose file</label>
            <button
              onClick={async () => {
                if (!resumeText) return alert('Please choose a text or markdown resume first.');
                setResumeLoading(true);
                setResumeReply(null);
                try {
                  const userMsg: ChatMessage = { role: 'user', content: `Please review my resume below and provide strengths, improvements, and suggestions:\n\n${resumeText}` };
                  const reply = await callOpenAI([userMsg]);
                  setResumeReply(reply);
                } finally {
                  setResumeLoading(false);
                }
              }}
              className={`px-3 py-2 rounded text-sm ${resumeLoading ? 'bg-gray-600 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
              disabled={resumeLoading}
            >
              {resumeLoading ? 'Reviewing…' : 'Review Resume'}
            </button>
            <button
              onClick={() => { setResumeFile(null); setResumeText(''); setResumeReply(null); (document.getElementById('resume-upload') as HTMLInputElement | null)?.value && ((document.getElementById('resume-upload') as HTMLInputElement).value = ''); }}
              className="px-3 py-2 rounded text-sm bg-gray-700"
            >
              Clear
            </button>
          </div>

          {resumeReply && (
            <div className="mt-3 bg-neutral-800 p-3 rounded text-sm text-gray-200">
              <div className="font-semibold mb-2">AI Review</div>
              <div>{resumeReply}</div>
            </div>
          )}
        </div>
      </div>

      {/* Social */}
      <div className="mt-10 flex gap-10 text-gray-400">
        <a href="https://www.linkedin.com/in/aditya-raj-a222902a3/" target="_blank">
          <Linkedin />
        </a>
        <a href="mailto:adityaraj3458@gmail.com">
          <Mail />
        </a>
        <a href="https://x.com" target="_blank">
          <Twitter />
        </a>
      </div>
    </div>
  );
};

export default ChatAssistant;
