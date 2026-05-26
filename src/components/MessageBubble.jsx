export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  const formatMessage = (text) => {
    const lines = text.split('\n');

    return lines.map((line, lineIdx) => {
      const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('*');
      const isBoldHeading = line.includes('**') && line.trim().startsWith('**');

      if (isBoldHeading) {
        const boldText = line.replace(/\*\*/g, '');
        return (
          <div key={lineIdx} style={{ fontWeight: 'bold', marginTop: lineIdx > 0 ? '8px' : '0', marginBottom: '4px' }}>
            {boldText}
          </div>
        );
      }

      if (isBullet) {
        const bulletText = line.replace(/^[\s•\-*]+/, '').trim();
        return (
          <div key={lineIdx} style={{ marginLeft: '12px', marginBottom: '4px' }}>
            • {bulletText}
          </div>
        );
      }

      return (
        <div key={lineIdx} style={{ marginBottom: lineIdx < lines.length - 1 ? '4px' : '0' }}>
          {line}
        </div>
      );
    });
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: '8px'
    }}>
      <div style={{
        maxWidth: '85%', 
        padding: '14px 16px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser ? '#dd952d' : '#ffffff',
        color: isUser ? '#ffffff' : '#433205',
        fontSize: '13px', 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        lineHeight: '1.6',
        whiteSpace: isUser ? 'pre-line' : 'normal',
        boxShadow: isUser ? '0 2px 8px rgba(221, 149, 45, 0.2)' : '0 1px 3px rgba(67, 50, 5, 0.1)',
        letterSpacing: '0.2px',
        border: isUser ? 'none' : '1px solid #dd952d'
      }}>
        {isUser ? message.content : formatMessage(message.content)}
      </div>
    </div>
  );
}