import { useState } from 'react';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';

const MAX_MESSAGES = 20;

export default function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm the Woodridge College assistant. Ask me anything about admissions, fees, boarding, or academics!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // Generate unique session ID on component mount
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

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
        body: JSON.stringify({ messages: updatedMessages, sessionId })
      });
      const data = await res.json();
      if (data.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error}` }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please refresh and try again.' }]);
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
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ 
          position: 'fixed', 
          bottom: '24px', 
          right: '24px', 
          width: '56px', 
          height: '56px', 
          background: '#dd952d',
          color: 'white', 
          borderRadius: '50%', 
          border: 'none', 
          cursor: 'pointer', 
          boxShadow: '0 4px 16px rgba(221, 149, 45, 0.3)',
          zIndex: 9998,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0'
        }}
        title="Chat with Woodridge"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="white">
          {/* Chat bubble body */}
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          {/* Three dots */}
          <circle cx="7" cy="12" r="1.5" fill="#dd952d"/>
          <circle cx="12" cy="12" r="1.5" fill="#dd952d"/>
          <circle cx="17" cy="12" r="1.5" fill="#dd952d"/>
        </svg>
      </button>

      {isOpen && (
        <div style={{ 
          position: 'fixed', 
          bottom: '100px', 
          right: '24px', 
          width: '360px', 
          height: '500px', 
          background: 'white', 
          borderRadius: '16px', 
          boxShadow: '0 10px 40px rgba(221, 149, 45, 0.2)', 
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden', 
          border: '2px solid #dd952d',
          zIndex: 9999
        }}>
          <div style={{ 
            background: 'linear-gradient(135deg, #433205 0%, #5a4408 100%)', 
            color: 'white', 
            padding: '8px 20px', 
            fontWeight: 'bold', 
            fontFamily: 'sans-serif',
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '3px solid #dd952d',
            minHeight: '72px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ 
                width: '52px', 
                height: '52px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexShrink: 0,
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
              }}>
                <img 
                  src="/woodridge logo.svg" 
                  alt="Woodridge Crest" 
                  style={{ width: '95%', height: '95%', objectFit: 'contain' }}
                />
              </div>
              <span>Woodridge Assistant</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                fontSize: '24px',
                cursor: 'pointer',
                padding: '0',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              ✕
            </button>
          </div>
          <ChatWindow messages={messages} loading={loading} />
          {isLimitReached ? (
            <div style={{
              padding: '12px',
              background: '#fef3e6',
              textAlign: 'center',
              fontSize: '13px',
              color: '#433205',
              borderTop: '2px solid #dd952d'
            }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>Conversation limit reached</p>
              <p style={{ margin: 0 }}>To continue, please contact the school directly at <strong>info@woodridge.co.za</strong> or call <strong>042 XXX XXXX</strong></p>
            </div>
          ) : (
            <InputBar 
              input={input} 
              setInput={setInput} 
              onSend={sendMessage} 
              onKeyDown={handleKeyDown} 
              disabled={loading} 
            />
          )}
        </div>
      )}
    </>
  );
}