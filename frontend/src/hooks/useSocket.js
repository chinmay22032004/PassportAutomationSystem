// useSocket.js - hook to manage socket.io connection and event listeners
import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext.jsx';

function getSocketBase() {
  // Derive socket base by stripping trailing /api from VITE_API_ROUTE
  const url = import.meta.env.VITE_API_ROUTE || 'http://localhost:5000/api';
  return url.replace(/\/?api\/?$/, '');
}

export default function useSocket(onEvents = {}) {
  const { user, token } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user || !token) return;
    const socket = io(getSocketBase(), { auth: { userId: user.id, token }, transports: ['websocket'] });
    socketRef.current = socket;

    Object.entries(onEvents).forEach(([event, handler]) => {
      socket.on(event, handler);
    });
    return () => {
      Object.entries(onEvents).forEach(([event, handler]) => socket.off(event, handler));
      socket.disconnect();
    };
  }, [user, token]);

  return socketRef.current;
}
