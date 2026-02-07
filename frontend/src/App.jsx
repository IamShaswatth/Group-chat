import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import AccessGate from './components/AccessGate';
import ChatRoom from './components/ChatRoom';

// Use environment variable for URL in production, default to local for dev
const SERVER_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [identity, setIdentity] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Only connect when needed or on load? 
    // Let's connect on load but only authenticate later.
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    // Initial listener for auth success
    newSocket.on('authenticated', (id) => {
      setIdentity(id);
      setIsAuthenticated(true);
    });

    // Cleanup
    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleUnlock = (code, callback) => {
    if (!socket) {
      callback(false);
      return;
    }

    // Capture access_denied just for this attempt
    const denyHandler = () => {
      callback(false);
      socket.off('access_denied', denyHandler);
    };

    // Allow time for authenticated result to come in
    // Note: 'authenticated' handler in useEffect handles the success case state update
    // We just need to know if it failed to call callback(false)
    socket.on('access_denied', denyHandler);

    // We can also wrap the success in a one-time handler to call callback(true)
    // but the state change to isAuthenticated will unmount AccessGate anyway.

    socket.emit('authenticate', code);
  };

  return (
    <>
      {!isAuthenticated && (
        <AccessGate onUnlock={handleUnlock} />
      )}
      {isAuthenticated && (
        <ChatRoom socket={socket} identity={identity} />
      )}
    </>
  );
}

export default App;
