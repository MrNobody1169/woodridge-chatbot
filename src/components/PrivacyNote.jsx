export default function PrivacyNote({ isMobile }) {
  return (
    <p
      style={{
        margin: 0,
        padding: isMobile ? '2px 12px 6px' : '2px 16px 8px',
        paddingBottom: isMobile ? 'max(6px, env(safe-area-inset-bottom))' : '8px',
        fontSize: '10px',
        lineHeight: 1.35,
        color: '#a6947d',
        textAlign: 'center',
        fontFamily: 'sans-serif',
        background: '#faf8f5',
        flexShrink: 0,
      }}
    >
      Conversations may be logged anonymously to improve our service.
    </p>
  );
}
