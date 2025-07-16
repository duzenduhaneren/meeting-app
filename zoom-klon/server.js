const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const roomPasswords = {};
const roomUsers = {};
const socketToUsername = {}; // kullanıcının adını socket.id ile tutacağız

io.on('connection', (socket) => {
    console.log('Bir kullanıcı bağlandı:', socket.id);

    socket.on('join-room', ({ roomId, username, password }) => {
        if (!roomPasswords[roomId]) {
            roomPasswords[roomId] = password;
        }

        if (roomPasswords[roomId] !== password) {
            socket.emit('wrong-password');
            return;
        }

        socket.join(roomId);

        if (!roomUsers[roomId]) {
            roomUsers[roomId] = {};
        }
        roomUsers[roomId][socket.id] = username;
        socketToUsername[socket.id] = username;

        socket.to(roomId).emit('user-connected', { userId: socket.id, username });

        io.to(roomId).emit('update-user-list', Object.values(roomUsers[roomId]));

        socket.on('message', (msg) => {
            io.to(roomId).emit('createMessage', { username: socketToUsername[socket.id], message: msg });
        });

        socket.on('disconnect', () => {
            if (roomUsers[roomId]) {
                delete roomUsers[roomId][socket.id];
                io.to(roomId).emit('update-user-list', Object.values(roomUsers[roomId]));
            }
            delete socketToUsername[socket.id];
            socket.to(roomId).emit('user-disconnected', socket.id);
        });

        socket.on('signal', (data) => {
            io.to(data.userId).emit('signal', {
                userId: socket.id,
                signal: data.signal,
                username: socketToUsername[socket.id]
            });
        });
    });
});

server.listen(3000, () => {
    console.log('Server 3000 portunda çalışıyor');
});
