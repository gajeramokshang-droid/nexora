import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app';
import { env } from './config/env';
import { setSocketServer } from './lib/socket';
import { verifyAccessToken } from './utils/jwt';
import { autoSeedIfEmpty } from './lib/autoSeed';

const app = createApp();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(','),
    credentials: true,
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) {
    next();
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    socket.data.userId = payload.sub;
  } catch {
    // Allow unauthenticated sockets only without user room join
  }
  next();
});

io.on('connection', (socket) => {
  if (socket.data.userId) {
    socket.join(`user:${socket.data.userId}`);
  }

  socket.on('join:community', (communityId: string) => {
    if (communityId) socket.join(`community:${communityId}`);
  });

  socket.on('join:chat', (conversationId: string) => {
    if (conversationId) socket.join(`chat:${conversationId}`);
  });

  socket.on('leave:chat', (conversationId: string) => {
    if (conversationId) socket.leave(`chat:${conversationId}`);
  });
});

setSocketServer(io);

server.listen(env.port, () => {
  console.log(`NEXORA API & Socket.io running at http://localhost:${env.port}/api`);
  console.log(`Swagger Docs available at http://localhost:${env.port}/api/docs`);
  // Auto-seed database if empty (runs on every deploy safely)
  autoSeedIfEmpty();
});
