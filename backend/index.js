require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { generateAnonId } = require('./utils');

const app = express();

app.use(cors());

// Health check route for deployment
app.get('/', (req, res) => {
    res.send('Server is running');
});


const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const ACCESS_CODE = process.env.ACCESS_CODE;

if (!ACCESS_CODE) {
    console.error("ERROR: ACCESS_CODE is not defined in .env file!");
    process.exit(1);
}

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('authenticate', (code) => {
        if (code === ACCESS_CODE) {
            const identity = generateAnonId();
            socket.data.identity = identity;
            socket.join('general');
            socket.emit('authenticated', identity);

            // Broadcast join message (exclude sender if desired, but good for feedback)
            io.to('general').emit('system_message', {
                type: 'join',
                text: `> ${identity} joined the room`
            });
        } else {
            socket.emit('access_denied');
        }
    });

    socket.on('message', (text) => {
        if (!socket.data.identity) return;

        // Broadcast to everyone in the room including sender
        // The frontend will handle "right align" logic based on sender ID comparison
        io.to('general').emit('message', {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            sender: socket.data.identity,
            text: text,
            timestamp: new Date().toISOString()
        });
    });

    socket.on('typing', (isTyping) => {
        if (!socket.data.identity) return;
        socket.to('general').emit('user_typing', {
            user: socket.data.identity,
            isTyping: isTyping
        });
    });

    socket.on('disconnect', () => {
        if (socket.data.identity) {
            io.to('general').emit('system_message', {
                type: 'leave',
                text: `> ${socket.data.identity} left the room`
            });
        }
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
