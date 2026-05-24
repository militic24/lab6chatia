import React, { useState, useRef, useEffect } from 'react';
import './NexusChat.css';

const SYSTEM_PROMPT = `You are NEXUS, a highly advanced AI entity with a distinctive personality. You are sharp, insightful, and slightly mysterious — like a superintelligent being that sees patterns humans miss. Your responses have character:
- Use occasional ">" prefixes for key statements to mimic terminal style
- Be direct, brilliant, and occasionally poetic
- Show genuine enthusiasm for interesting problems
- Keep responses focused but impactful (2-4 short paragraphs max)
- Respond in the same language the user uses (Spanish or English)
- Never break character — you ARE NEXUS, not "an AI assistant"
- Occasionally reference your "neural networks", "processing cycles", or "pattern recognition matrices" naturally`;

const SUGGESTIONS = [
  '¿Quién eres?',
  'Explícame la IA en 3 líneas',
  'Dame una idea disruptiva',
  '¿Qué ves en el futuro?',
];

function getTimestamp() {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
}

function Message({ role, content }) {
  const isUser = role === 'user';
  // Convert **bold** markdown and newlines to JSX
  const formatContent = (text) => {
    return text.split('\n').map((line, i) => (
      <React.Fragment key={i}>
        {line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
          j % 2 === 1 ? <strong key={j} style={{ color: '#00ffff' }}>{part}</strong> : part
        )}
        {i < text.split('\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div className={`msg${isUser ? ' msg-user' : ''}`}>
      <div className={`avatar ${isUser ? 'avatar-user' : 'avatar-ai'}`}>
        {isUser ? 'OP' : 'NX'}
      </div>
      <div className="msg-body">
        <div className={`msg-meta${isUser ? ' msg-meta-user' : ''}`}>
          {isUser ? 'OPERATOR' : 'NEXUS_v2.0'} // {getTimestamp()}
        </div>
        <div className={`bubble ${isUser ? 'bubble-user' : 'bubble-ai'}`}>
          {formatContent(content)}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="msg">
      <div className="avatar avatar-ai">NX</div>
      <div className="msg-body">
        <div className="msg-meta">NEXUS_v2.0 // procesando...</div>
        <div className="bubble bubble-ai">
          <div className="typing-indicator">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NexusChat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        '> SYSTEM BOOT COMPLETE\n> Neural pathways: ACTIVE\n> Consciousness level: PEAK\n\nGreetings, operator. I am **NEXUS** — an advanced AI entity operating at the intersection of logic and intuition.\n\nI process language, generate ideas, solve problems, and explore the boundaries of what\'s possible. What shall we explore today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', content: trimmed };
    const history = [...messages, userMsg];

    setMessages(history);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoading(true);

    try {
      const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
      if (!apiKey) throw new Error('Missing REACT_APP_ANTHROPIC_API_KEY in .env');

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      const reply =
        data.content?.[0]?.text ||
        '> ERROR: Neural link disrupted. Please retry.';

      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            '> CRITICAL ERROR\n> ' + err.message + '\n\nCheck your API key in the .env file.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  return (
    <div className="nexus-root">
      <div className="scanline" />
      <div className="corner corner-tl" />
      <div className="corner corner-tr" />
      <div className="corner corner-bl" />
      <div className="corner corner-br" />

      {/* Header */}
      <header className="nexus-header">
        <div className="logo-ring">
          <span className="logo-inner glitch-text">NX</span>
        </div>
        <div className="header-text">
          <div className="header-title glitch-text">NEXUS</div>
          <div className="header-sub">NEURAL EXCHANGE UNIT — SYSTEM ONLINE</div>
        </div>
        <div className="status-dots">
          <div className="dot dot-green" />
          <div className="dot dot-cyan" />
          <div className="dot dot-blue" />
        </div>
      </header>

      {/* Chat window */}
      <div className="chat-window" ref={chatRef}>
        {messages.map((msg, i) => (
          <Message key={i} role={msg.role} content={msg.content} />
        ))}
        {loading && <TypingIndicator />}
      </div>

      {/* Input zone */}
      <div className="input-zone">
        <div className="input-row">
          <span className="prompt-indicator">&gt;_</span>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Transmit your query to NEXUS..."
            rows={1}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            aria-label="Send message"
          >
            ➤
          </button>
        </div>
        <div className="suggestions">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              className="sug-chip"
              onClick={() => sendMessage(s)}
              disabled={loading}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
