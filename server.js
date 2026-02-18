import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// メモリ保存（簡易）
let messages = [];

// HTMLを返す
app.get("/", (req, res) => {
res.send(`
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<title>チャット</title>

<style>
body{
font-family:sans-serif;
background:#111;
color:white;
margin:0;
display:flex;
flex-direction:column;
height:100vh;
}

#messages{
flex:1;
overflow:auto;
padding:10px;
}

.msg{
background:#222;
margin:5px;
padding:8px;
border-radius:8px;
}

#inputArea{
display:flex;
padding:10px;
background:#000;
}

input{
flex:1;
font-size:16px;
padding:8px;
}

button{
padding:8px;
}
</style>
</head>
<body>

<div id="messages"></div>

<div id="inputArea">
<input id="input" placeholder="メッセージ">
<button onclick="send()">送信</button>
</div>

<script src="/socket.io/socket.io.js"></script>

<script>
const socket = io();

const messagesDiv =
document.getElementById("messages");

// 過去メッセージ
socket.on("init", msgs=>{
msgs.forEach(addMessage);
});

// 新規メッセージ
socket.on("chat", addMessage);

function addMessage(msg){
const div = document.createElement("div");
div.className="msg";
div.textContent = msg;
messagesDiv.appendChild(div);
messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function send(){

const input =
document.getElementById("input");

if(!input.value)return;

socket.emit("chat", input.value);

input.value="";
}

</script>

</body>
</html>
`);
});

// Socket通信
io.on("connection", socket=>{

// 過去送信
socket.emit("init", messages);

// 受信
socket.on("chat", msg=>{

messages.push(msg);

// 全員に送信
io.emit("chat", msg);

});

});

server.listen(PORT, ()=>{
console.log("Server running");
});
