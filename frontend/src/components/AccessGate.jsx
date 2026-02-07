import { useState } from 'react';

export default function AccessGate({ onUnlock }) {
    const [code, setCode] = useState('');
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!code) return;
        setLoading(true);
        onUnlock(code, (success) => {
            setLoading(false);
            if (!success) {
                setError(true);
                setCode(''); // Optional: clear code on error
            }
        });
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            width: '100%',
            padding: '2rem'
        }}>
            <div style={{ maxWidth: '600px', width: '100%' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <p>{"> INITIALIZING SECURE CONNECTION..."}</p>
                    <p>{"> CONNECTION ESTABLISHED."}</p>
                    <p>{"> IDENTITY MASKING ACTIVE."}</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <label htmlFor="access-code">{"> ENTER ACCESS CODE"}</label>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span style={{ marginRight: '10px' }}>{">"}</span>
                        <input
                            id="access-code"
                            type="text"
                            autoFocus
                            autoComplete="off"
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value);
                                setError(false);
                            }}
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                borderBottom: '2px solid var(--text-dim)',
                                color: 'var(--text-color)',
                                fontSize: '1.5rem',
                                fontFamily: 'var(--font-main)',
                                padding: '0.5rem',
                                outline: 'none'
                            }}
                        />
                        <span className="terminal-cursor" style={{ fontSize: '1.5rem' }}></span>
                    </div>

                    {error && (
                        <p className="text-error" style={{ marginTop: '1rem', fontWeight: 'bold' }}>
                            {"> ACCESS DENIED"}
                        </p>
                    )}

                    {loading && (
                        <p className="text-dim" style={{ marginTop: '1rem' }}>
                            {"> VERIFYING..."}
                        </p>
                    )}

                    <button type="submit" style={{ display: 'none' }}>Submit</button>
                </form>
            </div>
        </div>
    );
}
