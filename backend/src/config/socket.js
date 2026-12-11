import { Server } from 'socket.io';
import { env } from './env.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join', (roomId) => {
      if (roomId) socket.join(String(roomId));
    });
  });

  return io;
};

export const getIO = () => io;
