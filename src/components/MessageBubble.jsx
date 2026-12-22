export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  const formatMessage = (text) => {
    const lines = text.split('\n');
    const result = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      const parseBold = (str) => {
        return str.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx}>{part.slice(2, -2)}</strong>;
          }
          return part.replace(/\*\*/g, '');
        });
      };

      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const bulletText = trimmed.replace(/^[\s•\-*]+/, '').trim();
        const textWithBold = parseBold(bulletText);

        result.push(
          <div key={`bullet-${i}`} style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '8px',
            alignItems: 'flex-start',
          }}>
            <span style={{ color: '#0f766e', fontWeight: 'bold', minWidth: '6px' }}>●</span>
            <span>{textWithBold}</span>
          </div>
        );
      } else if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(/^(\d+)\.\s(.+)/);
        if (match) {
          const num = match[1];
          const itemText = match[2];
          const textWithBold = parseBold(itemText);

          result.push(
            <div key={`list-${i}`} style={{
              display: 'flex',
              gap: '10px',
              marginBottom: '8px',
              alignItems: 'flex-start',
            }}>
              <span style={{ color: '#0f766e', fontWeight: 'bold', minWidth: '20px' }}>{num}.</span>
              <span>{textWithBold}</span>
            </div>
          );
        }
      } else if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        const boldText = trimmed.slice(2, -2);
        result.push(
          <div key={`heading-${i}`} style={{
            fontWeight: 'bold',
            marginTop: result.length > 0 ? '12px' : '0',
            marginBottom: '8px',
            color: '#0f766e',
            fontSize: '14px',
          }}>
            {boldText}
          </div>
        );
      } else {
        const textWithBold = parseBold(trimmed);
        result.push(
          <div key={`text-${i}`} style={{ marginBottom: '6px' }}>
            {textWithBold}
          </div>
        );
      }

      i++;
    }

    return result;
  };

  const isNotice = message.isNotice;

  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: '8px',
    }}>
      <div style={{
        maxWidth: '92%',
        padding: '12px 14px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser ? '#0f766e' : isNotice ? '#ecfdf5' : '#ffffff',
        color: isUser ? '#ffffff' : '#0f172a',
        fontSize: '14px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        lineHeight: '1.55',
        whiteSpace: isUser ? 'pre-line' : 'normal',
        wordBreak: 'break-word',
        boxShadow: isUser ? '0 2px 8px rgba(15, 118, 110, 0.25)' : '0 1px 3px rgba(15, 23, 42, 0.08)',
        letterSpacing: '0.2px',
        border: isUser ? 'none' : '1px solid #99f6e4',
      }}>
        {isUser || isNotice ? message.content : formatMessage(message.content)}
      </div>
    </div>
  );
}
