// ✅ Vite-friendly SockJS import (no "global is not defined" error)
import SockJS from "sockjs-client/dist/sockjs.min.js";

// STOMP client
import { Client } from "@stomp/stompjs";

let stompClient = null;
let currentUserId = null;

// ----------------------------------------------
// CONNECT WEBSOCKET
// ----------------------------------------------
export function connectSocket(userId, onMessageReceived) {
  if (stompClient && currentUserId === userId) {
    console.log("Already connected");
    return;
  }

  if (stompClient) {
    stompClient.deactivate();
  }
  currentUserId = userId;
  stompClient = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
    
    connectHeaders: {
      login : userId,
      userId: userId
    },

    reconnectDelay: 0,

    debug: (str) => {
      console.log("STOMP:", str);
    },

    onConnect: () => {
      console.log("🔗 WebSocket Connected as:", userId);

      // 🔥 Subscribe to user's private queue
      const subscription = stompClient.subscribe(`/user/queue/messages`, (message) => {
        console.log("📨 Raw WebSocket message received:", message.body);
        const body = JSON.parse(message.body);
        console.log("📨 Parsed message:", body);
        onMessageReceived(body);
      });
      console.log("🔍 Subscribed to:", `/user/queue/messages`);
      
      // DEBUG: Also subscribe to topic for testing
      const topicSubscription = stompClient.subscribe("/topic/messages", (message) => {
        console.log("📢 Broadcast message received:", message.body);
        const body = JSON.parse(message.body);
        onMessageReceived(body);
      });
      console.log("🔍 Also subscribed to: /topic/messages");
    },

  });

  stompClient.activate();
}

// ----------------------------------------------
// DISCONNECT WEBSOCKET
// ----------------------------------------------
export function disconnectSocket() {
  if (stompClient) {
    console.log("🔌 Disconnecting WebSocket");
    stompClient.deactivate();
    stompClient = null;
  }
}

// ----------------------------------------------
// SEND PRIVATE MESSAGE WITH CHAT ID
// ----------------------------------------------
export function sendPrivateMessage(senderId, receiverId, content, chatId) {
  if (!stompClient || !stompClient.connected) {
    console.warn("⚠ STOMP not connected yet");
    return;
  }

  const msg = {
    senderId,
    receiverId,
    content,
    timestamp: Date.now(),
    chatId: chatId,
  };

  console.log("📤 Sending message:", msg);

  stompClient.publish({
    destination: "/app/chat/private",
    body: JSON.stringify(msg),
  });
}