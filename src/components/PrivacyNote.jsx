export default function PrivacyNote({ isMobile }) {
  return (
    <p
      style={{
        margin: 0,
        padding: isMobile ? '0 12px 4px' : '0 16px 6px',
        paddingBottom: isMobile ? 'max(4px, env(safe-area-inset-bottom))' : '6px',
        fontSize: '9px',
        lineHeight: 1.3,
        color: '#64748b',
        textAlign: 'center',
        fontFamily: 'sans-serif',
        background: '#f8fafc',
        flexShrink: 0,
      }}
    >
      Conversations may be logged anonymously to improve our service.
    </p>
  );
}
