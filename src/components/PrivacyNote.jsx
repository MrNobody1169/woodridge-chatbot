export default function PrivacyNote({ isMobile }) {
  return (
    <p
      style={{
        margin: 0,
        padding: isMobile ? '0 12px 4px' : '0 16px 6px',
        paddingBottom: isMobile ? 'max(4px, env(safe-area-inset-bottom))' : '6px',
        fontSize: '9px',
        lineHeight: 1.3,
        color: '#b8a998',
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
