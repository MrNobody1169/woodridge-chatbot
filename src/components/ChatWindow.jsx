import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

export default function ChatWindow({ messages, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div
      className="woodridge-chat-scroll"
      style={{
        padding: '16px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: '#faf8f5',
      }}
    >
      {messages.map((msg, i) => (
        <MessageBubble key={i} message={msg} />
      ))}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <div style={{
            padding: '12px 16px',
            borderRadius: '18px 18px 18px 4px',
            background: '#f0ebe4',
            color: '#b8860b',
            fontSize: '14px',
            fontFamily: 'sans-serif',
            fontStyle: 'italic',
            fontWeight: '500'
          }}>
            Typing...
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}