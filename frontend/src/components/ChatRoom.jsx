import { useState, useEffect, useRef } from 'react';

export default function ChatRoom({ socket, identity }) {
    const [messages, setMessages] = useState([]);
    const [inputInternal, setInputInternal] = useState('');
    const [typingUser, setTypingUser] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, typingUser]);

    useEffect(() => {
        if (!socket) return;

        const handleMessage = (msg) => {
            setMessages((prev) => [...prev, { ...msg, type: 'user' }]);
        };

        const handleSystemMessage = (msg) => {
            setMessages((prev) => [...prev, { ...msg, type: 'system' }]);
        };

        const handleTyping = ({ user, isTyping }) => {
            if (isTyping) {
                setTypingUser(user);
            } else {
                setTypingUser((prev) => prev === user ? null : prev);
            }
        };

        socket.on('message', handleMessage);
        socket.on('system_message', handleSystemMessage);
        socket.on('user_typing', handleTyping);

        return () => {
            socket.off('message', handleMessage);
            socket.off('system_message', handleSystemMessage);
            socket.off('user_typing', handleTyping);
        };
    }, [socket]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!inputInternal.trim()) return;

        // We don't add message locally immediately, we wait for server broadcast 
        // to ensure consistency and correct ordering, or we can optimistic update.
        // For this simple app, waiting for broadcast is fine and simpler for alignment.

        socket.emit('message', inputInternal);
        socket.emit('typing', false);
        setInputInternal('');
    };

    const handleTypingInput = (e) => {
        setInputInternal(e.target.value);
        // Simple throttle could be added here
        if (socket) socket.emit('typing', e.target.value.length > 0);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100%', maxWidth: '900px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{
                padding: '1rem',
                borderBottom: '1px solid var(--text-dim)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span>{"> SECURE_CHANNEL_ACTIVE"}</span>
                <span>{`ID: ${identity}`}</span>
            </div>

            {/* Messages Area */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
            }}>
                {messages.map((msg, idx) => {
                    if (msg.type === 'system') {
                        return (
                            <div key={idx} className="text-dim" style={{ textAlign: 'center', margin: '0.5rem 0', fontSize: '0.8rem' }}>
                                {msg.text}
                            </div>
                        );
                    }

                    const isMe = msg.sender === identity;

                    return (
                        <div key={msg.id || idx} style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '100%'
                        }}>
                            <div style={{
                                maxWidth: '70%',
                                backgroundColor: isMe ? 'var(--self-msg-bg)' : 'var(--other-msg-bg)',
                                padding: '0.5rem 1rem',
                                border: `1px solid ${isMe ? 'var(--text-color)' : 'var(--text-dim)'}`,
                                wordBreak: 'break-word',
                                position: 'relative'
                            }}>
                                <div style={{ fontSize: '0.75rem', marginBottom: '4px', opacity: 0.8, color: isMe ? 'var(--text-color)' : 'var(--text-dim)' }}>
                                    {">"} {isMe ? 'you' : msg.sender}:
                                </div>
                                <div>{msg.text}</div>
                            </div>
                        </div>
                    );
                })}
                {typingUser && (
                    <div className="text-dim" style={{ fontSize: '0.8rem', marginLeft: '1rem' }}>
                        {`> ${typingUser} is typing...`}
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{ padding: '1rem', borderTop: '1px solid var(--text-dim)' }}>
                <form onSubmit={handleSend} style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ marginRight: '10px' }}>{">"}</span>
                    <input
                        type="text"
                        value={inputInternal}
                        onChange={handleTypingInput}
                        placeholder="Enter message..."
                        style={{ flex: 1 }}
                        autoFocus
                    />
                </form>
            </div>
        </div>
    );
}
