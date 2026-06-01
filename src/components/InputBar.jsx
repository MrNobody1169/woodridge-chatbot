export default function InputBar({ input, setInput, onSend, onKeyDown, disabled, isLimitReached }) {
  if (isLimitReached) {
    return (
      <div style={{
        padding: '12px',
        background: '#fef3e6',
        textAlign: 'center',
        fontSize: '13px',
        color: '#433205',
        borderTop: '2px solid #dd952d',
        fontFamily: 'sans-serif',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>Conversation limit reached</p>
        <p style={{ margin: 0 }}>
          To continue, please contact the school directly at{' '}
          <strong>marketing@woodridge.co.za</strong> or call <strong>041 492 0005</strong>
        </p>
      </div>
    );
  }

  return (
    <div style={{
      padding: '14px 16px', 
      borderTop: '2px solid #dd952d',
      display: 'flex', 
      gap: '10px',
      alignItems: 'center',
      background: '#faf8f5'
    }}>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        placeholder="Type your question..."
        style={{
          flex: 1, 
          padding: '12px 16px',
          borderRadius: '24px', 
          border: '2px solid #dd952d',
          fontSize: '14px', 
          fontFamily: 'sans-serif',
          outline: 'none',
          background: '#ffffff',
          color: '#433205',
          transition: 'border-color 0.2s ease'
        }}
        onFocus={(e) => e.target.style.borderColor = '#c97a1f'}
        onBlur={(e) => e.target.style.borderColor = '#dd952d'}
      />
      <button
        onClick={onSend}
        disabled={disabled}
        style={{
          padding: '12px 20px',
          background: disabled ? '#ccc' : 'linear-gradient(135deg, #dd952d 0%, #c97a1f 100%)',
          color: '#ffffff',
          border: 'none', 
          borderRadius: '24px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          fontFamily: 'sans-serif',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease'
        }}
        onMouseEnter={(e) => !disabled && (e.target.style.transform = 'scale(1.05)', e.target.style.boxShadow = '0 4px 12px rgba(221, 149, 45, 0.3)')}
        onMouseLeave={(e) => !disabled && (e.target.style.transform = 'scale(1)', e.target.style.boxShadow = 'none')}
      >
        Send
      </button>
    </div>
  );
}