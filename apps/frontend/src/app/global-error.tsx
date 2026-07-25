'use client';

/**
 * Root error boundary — the last line of defence if the root layout itself
 * throws. Must render its own <html>/<body>. Keeps the app from white-screening.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#020617',
          color: '#e2e8f0',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: '0 1.5rem',
        }}
      >
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Something went wrong</h1>
        <p style={{ marginTop: '0.75rem', color: '#94a3b8', maxWidth: 420 }}>
          A critical error occurred. Please refresh the page.
        </p>
        <button
          onClick={() => reset()}
          style={{
            marginTop: '1.5rem',
            borderRadius: 8,
            background: '#6366f1',
            color: '#fff',
            padding: '0.6rem 1.4rem',
            fontWeight: 500,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
        {error.digest && <p style={{ marginTop: '1rem', fontSize: 12, color: '#475569' }}>Ref: {error.digest}</p>}
      </body>
    </html>
  );
}
