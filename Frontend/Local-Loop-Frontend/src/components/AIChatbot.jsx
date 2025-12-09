import React, { useState } from "react";
import { FiX, FiSend, FiMapPin, FiMail, FiExternalLink } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const AIChatbot = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  // Global function for clickable links in messages
  React.useEffect(() => {
    window.navigateToItem = (itemInfo) => {
      console.log("Item clicked:", itemInfo);
      // Parse item info and show toast for now
      alert(`Item: ${itemInfo}`);
    };

    return () => {
      delete window.navigateToItem;
    };
  }, [navigate]);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm LocalLoop AI 👋\n\nI can help you find items to borrow in your community. Just tell me what you're looking for!",
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { id: Date.now(), text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    const query = input;
    setInput("");
    setIsLoading(true);

    // Add typing indicator
    const typingMessage = {
      id: Date.now() + 0.5,
      sender: "bot",
      isTyping: true,
    };
    setMessages((prev) => [...prev, typingMessage]);

    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch("http://localhost:8080/api/chatbot/ask", {
        method: "POST",
        headers,
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      // Remove typing indicator and add real response
      setMessages((prev) => prev.filter((msg) => !msg.isTyping));

      const botReply = {
        id: Date.now() + 1,
        text: data.summary?.message || "I'm here to help!",
        sender: "bot",
        items: data.items || [],
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (error) {
      // Remove typing indicator and add error message
      setMessages((prev) => prev.filter((msg) => !msg.isTyping));

      const errorReply = {
        id: Date.now() + 1,
        text: "Sorry, I'm having trouble connecting. Please try again!",
        sender: "bot",
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed right-6 bottom-6 z-50 group"
        >
          <div className="relative">
            <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-1 rounded-full shadow-2xl">
              <div className="bg-white p-3 rounded-full hover:bg-gray-50 transition-all duration-300 group-hover:scale-105">
                <div className="w-8 h-8 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-purple-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.09 0 2.14-.18 3.12-.5l3.38 1.69c.28.14.61-.08.61-.39v-3.45C21.36 17.56 22 14.88 22 12c0-5.52-4.48-10-10-10zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                    <circle cx="9" cy="12" r="1" />
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="15" cy="12" r="1" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
          </div>
          <div className="absolute -top-14 right-0 bg-gray-900 text-white px-3 py-2 rounded-xl text-sm opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap shadow-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Ask me anything!
            </div>
            <div className="absolute -bottom-1 right-4 w-2 h-2 bg-gray-900 rotate-45"></div>
          </div>
        </button>
      )}

      {isOpen && (
        <div className="fixed right-6 bottom-6 z-50 w-80 h-[500px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden backdrop-blur-sm">
          <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.09 0 2.14-.18 3.12-.5l3.38 1.69c.28.14.61-.08.61-.39v-3.45C21.36 17.56 22 14.88 22 12c0-5.52-4.48-10-10-10z" />
                  </svg>
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h3 className="font-bold text-lg">AI Assistant</h3>
                <p className="text-xs opacity-90 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Online now
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/20 p-2 rounded-full transition-all duration-200 hover:rotate-90"
            >
              <FiX size={20} />
            </button>
          </div>

          <div className="flex flex-col h-[420px]">
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs ${
                      msg.sender === "user" ? "" : "max-w-full"
                    }`}
                  >
                    <div
                      className={`px-4 py-3 rounded-2xl text-sm shadow-lg ${
                        msg.sender === "user"
                          ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                          : "bg-white text-gray-800 border border-gray-200 shadow-md"
                      }`}
                    >
                      {msg.isTyping ? (
                        <div className="flex items-center gap-1">
                          <div className="flex gap-1">
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0ms" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "150ms" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "300ms" }}
                            ></div>
                          </div>
                          <span className="text-gray-500 ml-2"></span>
                        </div>
                      ) : (
                        <div
                          className="whitespace-pre-line"
                          dangerouslySetInnerHTML={{
                            __html: msg.text
                              .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                              .replace(
                                /\* \[(.*?)\]\(click:(.*?)\)/g,
                                '• <span class="text-purple-600 font-semibold cursor-pointer hover:text-purple-800 hover:underline transition-colors" onclick="window.navigateToItem && window.navigateToItem(\'$2\');">$1</span>'
                              )
                              .replace(/\n/g, "<br>"),
                          }}
                        />
                      )}
                    </div>

                    {msg.items && msg.items.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {msg.items.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => navigate(`/item/${item.id}`)}
                            className="bg-gradient-to-r from-blue-50 to-purple-50 border border-purple-200 rounded-xl p-3 text-xs cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-200 group"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-semibold text-purple-800 group-hover:text-purple-900 flex items-center gap-1">
                                {item.name}
                                <FiExternalLink
                                  size={12}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                                />
                              </h4>
                              <span
                                className={`px-2 py-1 rounded-full text-xs ${
                                  item.available
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {item.available ? "Available" : "Not Available"}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-2">
                              {item.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <FiMapPin size={12} />
                                {item.location?.full}
                              </div>
                              <div className="flex items-center gap-1">
                                <FiMail size={12} />
                                {item.owner?.email}
                              </div>
                            </div>
                            <div className="flex justify-between items-center mt-2 pt-2 border-t border-purple-200">
                              <span className="text-purple-600 font-medium">
                                ₹{item.deposit} deposit
                              </span>
                              {item.isOwnItem && (
                                <span className="text-orange-600 text-xs font-medium">
                                  Your Item
                                </span>
                              )}
                            </div>
                            {item.message && (
                              <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded-lg">
                                <span className="text-xs text-orange-700">
                                  {item.message}
                                </span>
                              </div>
                            )}
                            <div className="mt-2 text-center">
                              <span className="text-xs text-purple-600 font-medium group-hover:text-purple-800">
                                👆 Click to view details
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-white border-t border-gray-100">
              <div className="flex gap-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading}
                  className={`text-white p-3 rounded-2xl transition-all duration-200 ${
                    isLoading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-xl hover:scale-105 hover:from-indigo-600 hover:to-purple-700"
                  }`}
                >
                  {isLoading ? (
                    <div className="w-[18px] h-[18px] border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <FiSend size={18} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIChatbot;
