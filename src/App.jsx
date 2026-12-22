import { useEffect, useState } from 'react';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import PrivacyNote from './components/PrivacyNote';
import useIsMobile from './hooks/useIsMobile';
import { ASSISTANT_HEADER, WELCOME_MESSAGE } from './constants/branding';
import { CONNECTION_ERROR_MESSAGE, getAssistantErrorMessage } from './utils/chatErrors';
import { getPageSource } from './utils/pageSource';

export const WIDGET_STATE_MESSAGE_TYPE = 'demobot-widget-state';

const MAX_MESSAGES = 25;
const SESSION_STORAGE_KEY = 'demobot_chat_session_id';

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
      content: WELCOME_MESSAGE,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || window.self === window.top) return;
    window.parent.postMessage({ type: WIDGET_STATE_MESSAGE_TYPE, isOpen }, '*');
  }, [isOpen]);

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
        body: JSON.stringify({
          messages: updatedMessages,
          sessionId: getSessionId(),
          pageSource: getPageSource(),
        }),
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
    <div className="demobot-widget-root">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`demobot-launcher${isOpen ? ' demobot-launcher--hidden' : ''}`}
        title={`Chat with ${ASSISTANT_HEADER}`}
        aria-label={isOpen ? 'Close chat' : `Open ${ASSISTANT_HEADER}`}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="white" aria-hidden>
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          <circle cx="7" cy="12" r="1.5" fill="#5eead4" />
          <circle cx="12" cy="12" r="1.5" fill="#5eead4" />
          <circle cx="17" cy="12" r="1.5" fill="#5eead4" />
        </svg>
      </button>

      {isOpen && (
        <div
          className={`demobot-panel ${isMobile ? 'demobot-panel--mobile' : 'demobot-panel--desktop'}`}
          role="dialog"
          aria-label={`${ASSISTANT_HEADER} chat`}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #134e4a 0%, #0f766e 100%)',
              color: 'white',
              padding: isMobile ? '10px 14px' : '8px 20px',
              fontWeight: 'bold',
              fontSize: isMobile ? '15px' : '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '2px solid rgba(94, 234, 212, 0.45)',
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
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
              >
                <img
                  src="/demobot-mark.svg"
                  alt=""
                  style={{ width: '95%', height: '95%', objectFit: 'contain' }}
                />
              </div>
              <span>{ASSISTANT_HEADER}</span>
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
