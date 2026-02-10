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
    if (!socket || !socket.connected) {
      console.warn("Socket not connected");
      callback(false); // Immediate failure if not connected
      return;
    }

    let isHandled = false;

    // Handler for access denied
    const denyHandler = () => {
      if (isHandled) return;
      isHandled = true;
      callback(false); // Notify failure
    };

    // Handler for successful authentication (captured via event, but we need to stop the timeout)
    // The main state update happens in the useEffect 'authenticated' listener.
    // We just need a way to know "it didn't fail" so we don't trigger the timeout callback.
    // However, the cleanest way with the current setup is to rely on the side-effect of 
    // `isAuthenticated` changing, which unmounts AccessGate.
    // But we still need to clean up the timer.

    // We can wrap the emit in a promise-like structure or just set a timeout.

    // Setup listeners
    socket.once('access_denied', denyHandler);

    // We also need to listen for success just to cancel the timeout/deny handler for this specific attempt
    const authHandler = () => {
      if (isHandled) return;
      isHandled = true;
      // callback(true); // We don't strictly need this as the UI switches, but good for completeness if we changed logic
    };
    socket.once('authenticated', authHandler);

    // Timeout after 5 seconds
    setTimeout(() => {
      if (!isHandled) {
        isHandled = true;
        socket.off('access_denied', denyHandler);
        socket.off('authenticated', authHandler);
        console.warn("Authentication timed out");
        callback(false); // Treat as failure/timeout
      }
    }, 5000);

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
