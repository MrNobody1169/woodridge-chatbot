import { SCHOOL_EMAIL, SCHOOL_PHONE } from '../constants/branding';

export default function InputBar({ input, setInput, onSend, onKeyDown, disabled, isLimitReached, isMobile }) {
  if (isLimitReached) {
    return (
      <div style={{
        padding: '12px',
        background: '#fef3e6',
        textAlign: 'center',
        fontSize: '13px',
        color: '#433205',
        borderTop: '1px solid rgba(221, 149, 45, 0.4)',
        fontFamily: 'sans-serif',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>Conversation limit reached</p>
        <p style={{ margin: 0 }}>
          To continue, please contact the school directly at{' '}
          <strong>{SCHOOL_EMAIL}</strong> or call <strong>{SCHOOL_PHONE}</strong>
        </p>
      </div>
    );
  }

  return (
    <div style={{
      padding: isMobile ? '10px 12px 8px' : '14px 16px 10px',
      borderTop: '1px solid rgba(221, 149, 45, 0.4)',
      display: 'flex',
      gap: '8px',
      alignItems: 'center',
      background: '#faf8f5',
      flexShrink: 0,
    }}>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        placeholder="Type your question..."
        className="woodridge-input"
        style={{
          flex: 1,
          minWidth: 0,
          padding: isMobile ? '12px 14px' : '12px 16px',
          borderRadius: '24px',
          border: '2px solid #dd952d',
          fontFamily: 'sans-serif',
          outline: 'none',
          background: '#ffffff',
          color: '#433205',
        }}
      />
      <button
        type="button"
        onClick={onSend}
        disabled={disabled}
        style={{
          padding: isMobile ? '12px 16px' : '12px 20px',
          background: disabled ? '#ccc' : 'linear-gradient(135deg, #dd952d 0%, #c97a1f 100%)',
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