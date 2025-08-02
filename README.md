Meeting Application
A simple video conferencing app built with WebRTC, Socket.IO, and Node.js.
Join a room to communicate via real‑time audio/video and send instant messages.

🚀 Features
Real‑time video/audio (WebRTC)

Join rooms; see participant list & active count

Instant messaging (chat)

Public access via Ngrok tunnel

Minimal setup, runs locally

🧰 Tech Stack
Frontend: HTML, CSS, Vanilla JS (WebRTC APIs)

Realtime: Socket.IO

Backend: Node.js (Express)

Tunneling (optional): Ngrok

⚙️ Getting Started
1) Clone the repo
bash
Kopyala
Düzenle
git clone https://github.com/atillamrcmk/meeting-app.git
cd meeting-app
2) Install dependencies
bash
Kopyala
Düzenle
npm install
3) Run the server
bash
Kopyala
Düzenle
node server.js
The app will be available at http://localhost:3000.

🌐 Make It Public (Ngrok)
Ngrok lets you temporarily expose your local server to the internet.

Download: https://ngrok.com/download

Add your token (once):

bash
Kopyala
Düzenle
ngrok config add-authtoken <your_ngrok_auth_token>
Start the tunnel:

bash
Kopyala
Düzenle
ngrok http 3000
Share the HTTPS URL that Ngrok prints.

Note: Ngrok links are temporary; a new link is created each time you start it.

📂 Project Structure
pgsql
Kopyala
Düzenle
meeting-app/
├─ public/
│  ├─ index.html
│  ├─ script.js
│  └─ style.css
├─ server.js
├─ package.json
├─ package-lock.json
└─ README.md
📝 Notes
This is a basic demo; advanced security/authentication is not included.

Do not commit node_modules/ or ngrok.exe. Use a .gitignore like:

bash
Kopyala
Düzenle
node_modules/
.env
.env.*
ngrok
ngrok.exe
If you see duplicate or zero‑byte files (e.g., server.js.txt), remove them.

🧪 Quick Test (Two Tabs)
Open http://localhost:3000 in two browser tabs.

Join the same room name in both.

You should see each participant’s video and be able to chat.

🗺️ Roadmap (Ideas)
Room passwords / basic auth

Mute/unmute & camera toggle UI

Screen sharing

Typing indicators & message timestamps

Persistent rooms with a database

👤 Author
Atilla (atillamrcmk)
GitHub: @atillamrcmk
