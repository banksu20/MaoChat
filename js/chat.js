// chat.js
const socket = io();

let username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("displayName").textContent = `👤 ${username}`;

  let currentRoom = "global";
  let messages = { global: [] };

  // --- SOCKET.IO FUNCTIONS ---
  function sendMessageSocket(text) {
    if (!text) return;
    socket.emit("chat:message", {
      username,
      message: text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
  }

  socket.on("chat:message", (msg) => {
    if(currentRoom === "global") {
      const chat = document.getElementById("chatArea");
      const div = document.createElement("div");
      div.className = msg.username === username ? "msg self" : "msg";
      div.innerHTML = `<b>${msg.username}</b>: ${msg.message} <span class="time">${msg.time}</span>`;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
    }
  });

  // --- UI + LOCAL MESSAGES ---
  window.joinGlobal = function() {
    currentRoom = "global";
    renderMessages();
    updateActiveButton();
  };

  function updateActiveButton(){
    document.querySelectorAll(".sidebar button").forEach((btn) => btn.classList.remove("active"));
    if(currentRoom === "global") document.getElementById("globalBtn").classList.add("active");
    else {
      const privateDiv = document.getElementById("privateRooms");
      Array.from(privateDiv.children).forEach((btn) => {
        if(btn.dataset.room === currentRoom) btn.classList.add("active");
      });
    }
  }

  window.createPrivateRoom = function() {
    const other = prompt("ชื่อเพื่อนที่อยากคุยด้วย:");
    if (!other) return;
    const roomName = `private-${username}-${other}`;
    messages[roomName] = messages[roomName] || [];
    currentRoom = roomName;
    renderMessages();
    updateSidebar();
  };

  function updateSidebar() {
    const privateDiv = document.getElementById("privateRooms");
    privateDiv.innerHTML = "";
    Object.keys(messages).filter(r => r.startsWith("private")).forEach(room => {
      const btn = document.createElement("button");
      btn.textContent = "💌 " + room.replace(`private-${username}-`, "");
      btn.dataset.room = room;
      btn.onclick = () => { currentRoom = room; renderMessages(); updateActiveButton(); };
      privateDiv.appendChild(btn);
    });
  }

  window.sendMessage = function(e) {
    if (e) e.preventDefault();
    const input = document.getElementById("messageInput");
    const text = input.value.trim();
    if (!text) return;

    messages[currentRoom].push({ user: username, text });
    renderMessages();

    if(currentRoom === "global") sendMessageSocket(text);
    input.value = "";
  };

  function renderMessages() {
    const chat = document.getElementById("chatArea");
    chat.innerHTML = "";
    messages[currentRoom].forEach(m => {
      const div = document.createElement("div");
      div.className = m.user === username ? "msg self" : "msg";
      div.textContent = `${m.user}: ${m.text}`;
      chat.appendChild(div);
    });
  }

  window.logout = function() {
    localStorage.removeItem("username");
    window.location.href = "login.html";
  };

  // --- INIT ---
  joinGlobal();
  updateActiveButton();
});
