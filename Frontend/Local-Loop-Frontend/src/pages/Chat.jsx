import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { getChatDetails, getChatMessages } from "../api/chat";
import { fetchUser } from "../api/user";
import { connectSocket, disconnectSocket, sendPrivateMessage } from "../utils/socket";

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [otherUserId, setOtherUserId] = useState("");
  const [otherUserName, setOtherUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const currentUserId = localStorage.getItem("userId");
  const { chatId } = useParams();

  useEffect(() => {
    if (!currentUserId || !chatId) return;

    loadMessages();
    connectSocket(currentUserId, (incomingMsg) => {
      console.log("📨 Received real-time message:", incomingMsg);
      setMessages((prev) => [...prev, incomingMsg]);
    });
    return () => {
      // Cleanup on unmount
      disconnectSocket();
    };
  }, [currentUserId, chatId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadMessages = async () => {
    try {
      // Load messages
      const messagesResponse = await getChatMessages(chatId);
      setMessages(messagesResponse.data);
      
      // Load chat details to get participants
      const chatResponse = await getChatDetails(chatId);
      const chatData = chatResponse.data;
      
      // Determine other user ID
      const otherId = chatData.ownerId === currentUserId ? chatData.borrowerId : chatData.ownerId;
      setOtherUserId(otherId);
      
      // Fetch other user's name
      if (otherId && otherId !== "unknown") {
        try {
          const userResponse = await fetchUser(otherId);
          const userName = userResponse.data.fullName || userResponse.data.name || userResponse.data.username || "Unknown User";
          setOtherUserName(userName);
        } catch (error) {
          console.error("Failed to fetch user details:", error);
          setOtherUserName("Unknown User");
        }
      }
      
      console.log("Chat participants:", {
        currentUser: currentUserId,
        otherUser: otherId,
        owner: chatData.ownerId,
        borrower: chatData.borrowerId
      });
      
    } catch (error) {
      console.error("Failed to load chat data:", error);
      setOtherUserId("unknown");
    } finally {
      setLoading(false);
    }
  };

  const sendMsg = () => {
    console.log("Send button clicked", { text: text.trim(), otherUserId, chatId });

    if (!text.trim()) {
      console.log("Empty text, not sending");
      return;
    }

    // Send message even if otherUserId is unknown - backend will handle it
    sendPrivateMessage(currentUserId, otherUserId || "unknown", text, parseInt(chatId));

    // Show instantly in UI
    // setMessages((prev) => [
    //   ...prev,
    //   {
    //     senderId: currentUserId,
    //     receiverId: otherUserId || "unknown",
    //     content: text,
    //     timestamp: Date.now(),
    //   },
    // ]);

    setText("");
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMsg();
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading chat...</div>;
  }

return (
  <div className="flex flex-col h-[calc(98vh-64px)] overflow-hidden bg-gradient-to-b from-[#e3f2fd] to-[#f0f4ff]">

    {/* Chat Header (always visible) */}
    <div className="p-4 bg-gradient-to-r from-[#128C7E] to-[#075E54] text-white shadow-lg shrink-0 sticky top-0 z-20">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <span className="text-lg font-bold">{otherUserName ? otherUserName.charAt(0).toUpperCase() : 'U'}</span>
        </div>
        <div>
          <h1 className="text-lg font-semibold">{otherUserName || 'Unknown User'}</h1>
          {/* <p className="text-sm text-green-100">Online</p> */}
        </div>
      </div>
    </div>

    {/* Messages (scroll only here) */}
    <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{backgroundImage: "url('data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z'/%3E%3C/g%3E%3C/svg%3E')"}}>
      {messages.map((m, i) => {
        const isOwn = m.senderId === currentUserId;
        return (
          <div key={i} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
            <div
              className={`px-4 py-3 rounded-2xl max-w-xs shadow-sm relative ${
                isOwn 
                  ? "bg-[#DCF8C6] text-gray-800 rounded-br-md" 
                  : "bg-white text-gray-800 rounded-bl-md"
              }`}
            >
              <p className="text-sm leading-relaxed">{m.content || m.message}</p>
              <div className={`text-xs text-gray-500 mt-1 text-right`}>
                {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </div>
              {/* Message tail */}
              <div className={`absolute top-0 w-0 h-0 ${
                isOwn 
                  ? "right-0 border-l-8 border-l-[#DCF8C6] border-t-8 border-t-transparent" 
                  : "left-0 border-r-8 border-r-white border-t-8 border-t-transparent"
              }`}></div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>

    {/* Input (always visible) */}
    <div className="p-4 bg-[#f0f0f0] border-t border-gray-200 sticky bottom-0 shrink-0 z-20">
      <div className="flex items-center space-x-3 bg-white rounded-full p-2 shadow-sm">
        <input
          className="flex-1 px-4 py-2 bg-transparent focus:outline-none text-gray-700 placeholder-gray-500"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
        />
        <button
          onClick={sendMsg}
          disabled={!text.trim()}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
            text.trim()
              ? "bg-[#128C7E] text-white hover:bg-[#075E54] shadow-md"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path>
          </svg>
        </button>
      </div>
    </div>

  </div>
);



  
};

export default Chat;