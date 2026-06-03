import { useState } from 'react';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import PrivacyNote from './components/PrivacyNote';
import useIsMobile from './hooks/useIsMobile';
import { ASSISTANT_HEADER, ASSISTANT_NAME } from './constants/branding';
import { CONNECTION_ERROR_MESSAGE, getAssistantErrorMessage } from './utils/chatErrors';

const MAX_MESSAGES = 25;
const SESSION_STORAGE_KEY = 'woodridge_chat_session_id';

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export default function App() {
  const isMobile = useIsMobile();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        `Hi! I'm the ${ASSISTANT_NAME}. Ask me anything about admissions, fees, boarding, or academics!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const isLimitReached = messages.length >= MAX_MESSAGES;

  const sendMessage = async () => {
    if (!input.trim() || loading || isLimitReached) return;

    const userMessage = { role: 'user', content: input };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages, sessionId: getSessionId() }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: getAssistantErrorMessage(data),
            isNotice: true,
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: CONNECTION_ERROR_MESSAGE, isNotice: true },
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

  return (
    <div className="woodridge-widget-root">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`woodridge-launcher${isOpen && isMobile ? ' woodridge-launcher--hidden' : ''}`}
        title={`Chat with ${ASSISTANT_HEADER}`}
        aria-label={isOpen ? 'Close chat' : `Open ${ASSISTANT_NAME}`}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="white" aria-hidden>
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          <circle cx="7" cy="12" r="1.5" fill="#dd952d" />
          <circle cx="12" cy="12" r="1.5" fill="#dd952d" />
          <circle cx="17" cy="12" r="1.5" fill="#dd952d" />
        </svg>
      </button>

      {isOpen && (
        <div
          className={`woodridge-panel ${isMobile ? 'woodridge-panel--mobile' : 'woodridge-panel--desktop'}`}
          role="dialog"
          aria-label={`${ASSISTANT_HEADER} chat`}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #433205 0%, #5a4408 100%)',
              color: 'white',
              padding: isMobile ? '10px 14px' : '8px 20px',
              fontWeight: 'bold',
              fontSize: isMobile ? '12px' : '13px',
              lineHeight: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '3px solid #dd952d',
              minHeight: isMobile ? '60px' : '72px',
              flexShrink: 0,
              paddingTop: isMobile ? 'max(10px, env(safe-area-inset-top))' : undefined,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '12px', minWidth: 0 }}>
              <div
                style={{
                  width: isMobile ? '44px' : '52px',
                  height: isMobile ? '44px' : '52px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                }}
              >
                <img
                  src="/woodridge logo.svg"
                  alt=""
                  style={{ width: '95%', height: '95%', objectFit: 'contain' }}
                />
              </div>
              <span style={{ lineHeight: 1.25 }}>{ASSISTANT_HEADER}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                fontSize: '28px',
                cursor: 'pointer',
                padding: '4px',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>
          <ChatWindow messages={messages} loading={loading} />
          <InputBar
            input={input}
            setInput={setInput}
            onSend={sendMessage}
            onKeyDown={handleKeyDown}
            disabled={loading}
            isLimitReached={isLimitReached}
            isMobile={isMobile}
          />
          <PrivacyNote isMobile={isMobile} />
        </div>
      )}
    </div>
  );
}
