export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  const formatMessage = (text) => {
    const lines = text.split('\n');
    const result = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // Skip empty lines
      if (!trimmed) {
        i++;
        continue;
      }

      // Helper function to parse bold text and remove stray **
      const parseBold = (str) => {
        return str.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
          // Handle wrapped **text**
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx}>{part.slice(2, -2)}</strong>;
          }
          // Remove any stray ** characters
          return part.replace(/\*\*/g, '');
        });
      };

      // Check for bullet point
      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const bulletText = trimmed.replace(/^[\s•\-*]+/, '').trim();
        const textWithBold = parseBold(bulletText);
        
        result.push(
          <div key={`bullet-${i}`} style={{ 
            display: 'flex', 
            gap: '10px', 
            marginBottom: '8px',
            alignItems: 'flex-start'
          }}>
            <span style={{ color: '#dd952d', fontWeight: 'bold', minWidth: '6px' }}>●</span>
            <span>{textWithBold}</span>
          </div>
        );
      }
      // Check for numbered list (1. 2. 3. etc)
      else if (/^\d+\.\s/.test(trimmed)) {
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
              alignItems: 'flex-start'
            }}>
              <span style={{ color: '#dd952d', fontWeight: 'bold', minWidth: '20px' }}>{num}.</span>
              <span>{textWithBold}</span>
            </div>
          );
        }
      }
      // Check for bold heading (starts with **)
      else if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        const boldText = trimmed.slice(2, -2);
        result.push(
          <div key={`heading-${i}`} style={{ 
            fontWeight: 'bold', 
            marginTop: result.length > 0 ? '12px' : '0', 
            marginBottom: '8px',
            color: '#dd952d',
            fontSize: '14px'
          }}>
            {boldText}
          </div>
        );
      }
      // Regular text with bold support
      else {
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
      marginBottom: '8px'
    }}>
      <div style={{
        maxWidth: '92%',
        padding: '12px 14px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser ? '#dd952d' : isNotice ? '#fef3e6' : '#ffffff',
        color: isUser ? '#ffffff' : '#433205',
        fontSize: '14px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        lineHeight: '1.55',
        whiteSpace: isUser ? 'pre-line' : 'normal',
        wordBreak: 'break-word',
        boxShadow: isUser ? '0 2px 8px rgba(221, 149, 45, 0.2)' : '0 1px 3px rgba(67, 50, 5, 0.1)',
        letterSpacing: '0.2px',
        border: isUser ? 'none' : isNotice ? '1px solid #e8c99a' : '1px solid #dd952d',
      }}>
        {isUser || isNotice ? message.content : formatMessage(message.content)}
      </div>
    </div>
  );
}