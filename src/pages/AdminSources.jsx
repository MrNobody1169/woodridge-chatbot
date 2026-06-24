import { useEffect, useState } from 'react';

const ADMIN_KEY_STORAGE = 'woodridge_sources_admin_key';

async function api(path, options = {}) {
  const adminKey = sessionStorage.getItem(ADMIN_KEY_STORAGE);
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey || '',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export default function AdminSources() {
  const [adminKey, setAdminKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [sources, setSources] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('text');
  const [content, setContent] = useState('');

  const loadSources = async () => {
    setLoading(true);
    setError('');
    const { res, data } = await api('/api/sources');
    setLoading(false);

    if (res.status === 401) {
      sessionStorage.removeItem(ADMIN_KEY_STORAGE);
      setAuthenticated(false);
      setError('Invalid admin key.');
      return;
    }

    if (!res.ok) {
      setError(data.message || 'Could not load sources.');
      return;
    }

    setSources(data.sources || []);
    setStatus(data.status || null);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(ADMIN_KEY_STORAGE);
    if (saved) {
      setAuthenticated(true);
      loadSources();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    sessionStorage.setItem(ADMIN_KEY_STORAGE, adminKey.trim());
    setAuthenticated(true);
    await loadSources();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload =
      type === 'url'
        ? { title, type: 'url', url: content.trim() }
        : { title, type: 'text', content: content.trim() };

    const { res, data } = await api('/api/sources', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (!res.ok) {
      setError(data.message || 'Could not add source.');
      return;
    }

    setTitle('');
    setContent('');
    await loadSources();
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this source from the bot?')) return;
    setLoading(true);
    const { res, data } = await api('/api/sources', {
      method: 'PATCH',
      body: JSON.stringify({ id }),
    });
    setLoading(false);
    if (!res.ok) {
      setError(data.message || 'Could not remove source.');
      return;
    }
    await loadSources();
  };

  const shellStyle = {
    minHeight: '100vh',
    background: '#f7f3ea',
    color: '#433205',
    fontFamily: 'Montserrat, system-ui, sans-serif',
    padding: '24px',
  };

  const cardStyle = {
    maxWidth: '900px',
    margin: '0 auto',
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 8px 24px rgba(67, 50, 5, 0.08)',
  };

  if (!authenticated) {
    return (
      <div style={shellStyle}>
        <div style={{ ...cardStyle, maxWidth: '480px' }}>
          <h1 style={{ marginTop: 0 }}>Woodridge Bot Sources</h1>
          <p>Sign in with the admin key to add notes or web pages the bot should know about.</p>
          <form onSubmit={handleLogin}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
              Admin key
            </label>
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              style={{ width: '100%', padding: '12px', marginBottom: '16px', boxSizing: 'border-box' }}
              placeholder="Enter SOURCES_ADMIN_SECRET"
              required
            />
            <button
              type="submit"
              style={{
                background: '#dd952d',
                color: '#433205',
                border: 'none',
                padding: '12px 18px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Continue
            </button>
          </form>
          {error && <p style={{ color: '#b00020' }}>{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={shellStyle}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ marginTop: 0, marginBottom: '8px' }}>Custom Bot Sources</h1>
            <p style={{ marginTop: 0, color: '#6b5a2b' }}>
              Add text notes or Woodridge web page URLs. Changes appear in the bot within a few minutes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(ADMIN_KEY_STORAGE);
              setAuthenticated(false);
            }}
            style={{
              background: 'transparent',
              border: '1px solid #dd952d',
              color: '#433205',
              padding: '10px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              height: 'fit-content',
            }}
          >
            Sign out
          </button>
        </div>

        {status && (
          <p style={{ fontSize: '14px', color: status.ready ? '#2e7d32' : '#b00020' }}>
            Google Sheets tab: <strong>{status.tabName}</strong>
            {status.ready ? ' (connected)' : ' (not configured — set Google Sheets env vars)'}
          </p>
        )}

        {error && <p style={{ color: '#b00020' }}>{error}</p>}

        <form onSubmit={handleAdd} style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px' }}>Add a source</h2>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Term 2 sports update"
            required
            style={{ width: '100%', padding: '12px', marginBottom: '16px', boxSizing: 'border-box' }}
          />

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '16px' }}
          >
            <option value="text">Text note</option>
            <option value="url">Woodridge web page URL</option>
          </select>

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
            {type === 'url' ? 'Page URL' : 'Content'}
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === 'url'
                ? 'https://www.woodridge.co.za/...'
                : 'Paste announcements, policy updates, or any information parents should know.'
            }
            required
            rows={8}
            style={{ width: '100%', padding: '12px', marginBottom: '16px', boxSizing: 'border-box' }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              background: '#dd952d',
              color: '#433205',
              border: 'none',
              padding: '12px 18px',
              borderRadius: '8px',
              fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Saving…' : 'Add source'}
          </button>
        </form>

        <h2 style={{ fontSize: '18px' }}>Active sources ({sources.length})</h2>
        {sources.length === 0 ? (
          <p>No custom sources yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {sources.map((source) => (
              <div
                key={source.id}
                style={{
                  border: '1px solid #eadfc7',
                  borderRadius: '10px',
                  padding: '16px',
                  background: '#fffdf8',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <strong>{source.title}</strong>
                    <div style={{ fontSize: '13px', color: '#6b5a2b', marginTop: '4px' }}>
                      {source.type === 'url' ? 'Web page' : 'Text note'}
                      {source.updatedAt ? ` · updated ${new Date(source.updatedAt).toLocaleString('en-ZA')}` : ''}
                    </div>
                    {source.sourceUrl && (
                      <div style={{ fontSize: '13px', marginTop: '8px' }}>
                        <a href={source.sourceUrl} target="_blank" rel="noreferrer">
                          {source.sourceUrl}
                        </a>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(source.id)}
                    style={{
                      background: 'transparent',
                      border: '1px solid #b00020',
                      color: '#b00020',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      height: 'fit-content',
                    }}
                  >
                    Remove
                  </button>
                </div>
                <pre
                  style={{
                    whiteSpace: 'pre-wrap',
                    marginTop: '12px',
                    marginBottom: 0,
                    fontSize: '13px',
                    maxHeight: '180px',
                    overflow: 'auto',
                    background: 'white',
                    padding: '12px',
                    borderRadius: '8px',
                  }}
                >
                  {source.body.slice(0, 1200)}
                  {source.body.length > 1200 ? '…' : ''}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
