export default function InputBar({ input, setInput, onSend, onKeyDown, disabled, isLimitReached, isMobile }) {
  if (isLimitReached) {
    return (
      <div style={{
        padding: '12px',
        background: '#ecfdf5',
        textAlign: 'center',
        fontSize: '13px',
        color: '#134e4a',
        borderTop: '1px solid rgba(15, 118, 110, 0.35)',
        fontFamily: 'sans-serif',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>Conversation limit reached</p>
        <p style={{ margin: 0 }}>
          To continue, please contact the school directly at{' '}
          <strong>marketing@northshore.demo</strong> or call <strong>021 555 2401</strong>
        </p>
      </div>
    );
  }

  return (
    <div style={{
      padding: isMobile ? '10px 12px 8px' : '14px 16px 10px',
      borderTop: '1px solid rgba(15, 118, 110, 0.3)',
      display: 'flex',
      gap: '8px',
      alignItems: 'center',
      background: '#f8fafc',
      flexShrink: 0,
    }}>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        placeholder="Type your question..."
        className="demobot-input"
        style={{
          flex: 1,
          minWidth: 0,
          padding: isMobile ? '12px 14px' : '12px 16px',
          borderRadius: '24px',
          border: '2px solid #0f766e',
          fontFamily: 'sans-serif',
          outline: 'none',
          background: '#ffffff',
          color: '#0f172a',
        }}
      />
      <button
        type="button"
        onClick={onSend}
        disabled={disabled}
        style={{
          padding: isMobile ? '12px 16px' : '12px 20px',
          background: disabled ? '#ccc' : 'linear-gradient(135deg, #0f766e 0%, #134e4a 100%)',
          color: '#ffffff',
          border: 'none',
          borderRadius: '24px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          fontFamily: 'sans-serif',
          flexShrink: 0,
        }}
      >
        Send
      </button>
    </div>
  );
}
