const socket = io();
const videoGrid = document.getElementById('video-grid');
const userList = document.getElementById('user-list');
const userCount = document.getElementById('user-count');
const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const cameraBtn = document.getElementById('cameraBtn');
const micBtn = document.getElementById('micBtn');
const shareScreenBtn = document.getElementById('share-screen-btn');
const durationDisplay = document.getElementById('call-duration');

let myStream;
let peers = {};
let seconds = 0;

const params = new URLSearchParams(window.location.search);
const username = params.get('username');
const roomId = params.get('room');
const password = params.get('password');

if (!username || !roomId || !password) {
    window.location.href = "login.html";
}

// Süre sayacını başlat
setInterval(() => {
    seconds++;
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    durationDisplay.textContent = `Süre: ${mins}:${secs}`;
}, 1000);

navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(stream => {
    myStream = stream;
    addVideoStream(stream, username);

    socket.emit('join-room', { roomId, username, password });

    socket.on('user-connected', ({ userId, username }) => {
        connectToNewUser(userId, stream, username);
    });

    socket.on('signal', (data) => {
        if (peers[data.userId]) {
            peers[data.userId].signal(data.signal);
        } else {
            const peer = new SimplePeer({
                initiator: false,
                trickle: false,
                stream: myStream
            });

            peer.on('signal', signal => {
                socket.emit('signal', { userId: data.userId, signal });
            });

            peer.on('stream', userVideoStream => {
                addVideoStream(userVideoStream, data.username || "Katılımcı");
            });

            peers[data.userId] = peer;
            peer.signal(data.signal);
        }
    });

    socket.on('user-disconnected', (userId) => {
        if (peers[userId]) {
            peers[userId].destroy();
            delete peers[userId];
        }
    });

    socket.on('update-user-list', (users) => {
        userList.innerHTML = '';
        users.forEach(user => {
            const li = document.createElement('li');
            li.innerText = user;
            userList.appendChild(li);
        });
        userCount.innerText = users.length;
    });

    socket.on('createMessage', (data) => {
        const div = document.createElement('div');
        div.innerHTML = `<strong style="color: var(--primary);">${data.username}</strong>: <span style="color: var(--text);">${data.message}</span>`;
        chatBox.appendChild(div);
        chatBox.scrollTop = chatBox.scrollHeight;
    });

    socket.on('wrong-password', () => {
        alert("Şifre yanlış!");
        window.location.href = "login.html";
    });
});

// Yeni kullanıcıya bağlan
function connectToNewUser(userId, stream, username) {
    const peer = new SimplePeer({
        initiator: true,
        trickle: false,
        stream
    });

    peer.on('signal', signal => {
        socket.emit('signal', { userId, signal });
    });

    peer.on('stream', userVideoStream => {
        addVideoStream(userVideoStream, username || "Katılımcı");
    });

    peers[userId] = peer;
}

// Videoyu ekrana yerleştir
function addVideoStream(stream, label) {
    const videoContainer = document.createElement('div');
    videoContainer.classList.add('video-container');

    const video = document.createElement('video');
    video.srcObject = stream;
    video.autoplay = true;
    video.playsInline = true;
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'cover';

    const userLabel = document.createElement('div');
    userLabel.innerText = label;
    userLabel.classList.add('user-label');

    videoContainer.appendChild(video);
    videoContainer.appendChild(userLabel);
    videoGrid.appendChild(videoContainer);

    updateGridLayout();
}

// Video ızgarası düzeni
function updateGridLayout() {
    const count = videoGrid.children.length;
    videoGrid.className = "video-grid";
    if (count === 1) videoGrid.classList.add("grid-1");
    else if (count === 2) videoGrid.classList.add("grid-2");
    else if (count <= 4) videoGrid.classList.add("grid-2");
    else if (count <= 6) videoGrid.classList.add("grid-3");
    else videoGrid.classList.add("grid-4");
}

// Kamera kontrol
cameraBtn.addEventListener('click', () => {
    const enabled = myStream.getVideoTracks()[0].enabled;
    myStream.getVideoTracks()[0].enabled = !enabled;
    cameraBtn.innerText = enabled ? "Kamerayı Aç" : "Kamerayı Kapat";
});

// Mikrofon kontrol
micBtn.addEventListener('click', () => {
    const enabled = myStream.getAudioTracks()[0].enabled;
    myStream.getAudioTracks()[0].enabled = !enabled;
    micBtn.innerText = enabled ? "Mikrofonu Aç" : "Mikrofonu Kapat";
});

// Mesaj gönder
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = chatInput.value;
    if (message.trim()) {
        socket.emit('message', message);
        chatInput.value = '';
    }
});

// Tema geçişi
const themeBtn = document.getElementById("theme-btn");
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    themeBtn.innerText = theme === "dark" ? "☀️ Açık Mod" : "🌙 Koyu Mod";
}
themeBtn.addEventListener("click", () => {
    const current = localStorage.getItem("theme") === "dark" ? "light" : "dark";
    applyTheme(current);
});
if (localStorage.getItem("theme") === "dark") {
    applyTheme("dark");
}

// Ekran Paylaşımı
shareScreenBtn.addEventListener("click", async () => {
    try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        const sender = Object.values(peers)[0]?.getSenders?.()?.find(s => s.track.kind === "video");

        if (sender) await sender.replaceTrack(screenTrack);

        screenTrack.onended = async () => {
            const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
            const camTrack = camStream.getVideoTracks()[0];
            if (sender) await sender.replaceTrack(camTrack);
        };
    } catch (err) {
        console.error("Ekran paylaşımı başarısız:", err);
    }
});
