const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

let hostSocketId = null;
let initChunk = null;

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('host-join', () => {
    console.log('Host registered:', socket.id);
    hostSocketId = socket.id;
    initChunk = null;
    socket.emit('host-registered');
  });

  socket.on('receiver-join', () => {
    console.log('Receiver joined:', socket.id);
    socket.emit('receiver-registered');
    if (initChunk) {
      socket.emit('audio-chunk', initChunk);
    }
  });

  socket.on('audio-chunk', (chunk) => {
    // Only broadcast chunks if they come from the host
    if (socket.id === hostSocketId) {
      if (!initChunk) {
        initChunk = chunk;
      }
      socket.broadcast.emit('audio-chunk', chunk);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (socket.id === hostSocketId) {
      hostSocketId = null;
      console.log('Host disconnected');
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
