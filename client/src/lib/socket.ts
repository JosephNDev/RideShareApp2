import { io, Socket } from 'socket.io-client';
import { getAccessToken } from './api';

let socket: Socket | null = null;

export function initializeSocket() {
  const token = getAccessToken();
  
  if (!token) {
    console.warn('No access token, cannot initialize socket');
    return null;
  }

  if (socket?.connected) {
    return socket;
  }

  socket = io({
    auth: {
      token
    },
    autoConnect: true
  });

  socket.on('connect', () => {
    console.log('✅ Connected to Socket.IO server');
  });

  socket.on('disconnect', () => {
    console.log('❌ Disconnected from Socket.IO server');
  });

  socket.on('error', (error: any) => {
    console.error('Socket.IO error:', error);
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export default { initializeSocket, getSocket, disconnectSocket };
