import { Notification } from '../models/Notification.js';
import { getIO } from '../config/socket.js';

export const createNotification = async ({ userId, title, message, type = 'info' }) => {
  const notification = await Notification.create({ userId, title, message, type });
  const io = getIO();
  if (io) {
    io.to(String(userId)).emit('notification:new', notification);
  }
  return notification;
};
