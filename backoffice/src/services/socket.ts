import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private readonly serverUrl: string;

  constructor() {
    this.serverUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3002';
  }

  /**
   * Connect to the socket server
   */
  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(this.serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 5000,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return this.socket;
  }

  /**
   * Disconnect from the socket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Get the current socket instance
   */
  getSocket(): Socket | null {
    return this.socket;
  }

  /**
   * Join a room for receiving updates
   */
  joinRoom(room: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join', room);
      console.log(`Joined room: ${room}`);
    }
  }

  /**
   * Leave a room
   */
  leaveRoom(room: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leave', room);
      console.log(`Left room: ${room}`);
    }
  }

  /**
   * Subscribe to daily prizes updates
   */
  subscribeToDailyPrizes(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('dailyPrizes:updated', callback);
      this.joinRoom('dailyPrizes');
    }
  }

  /**
   * Unsubscribe from daily prizes updates
   */
  unsubscribeFromDailyPrizes(callback?: (data: any) => void): void {
    if (this.socket) {
      if (callback) {
        this.socket.off('dailyPrizes:updated', callback);
      } else {
        this.socket.off('dailyPrizes:updated');
      }
      this.leaveRoom('dailyPrizes');
    }
  }
}

export const socketService = new SocketService();