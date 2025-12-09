import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiMessageCircle, FiUser } from 'react-icons/fi';
import { getUserChats } from '../api/chat';
import { fetchUser } from '../api/user';
import { fetchItemById } from '../api/items';

const ChatList = () => {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userNames, setUserNames] = useState({});
  const [itemNames, setItemNames] = useState({});
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchChats = async () => {
      try {
        console.log('Fetching chats for user:', currentUserId);
        const res = await getUserChats(currentUserId);
        console.log('Chat response:', res);
        const chatData = res.data || [];
        console.log('Chat data with items:', chatData);
        setChats(chatData);
        
        // Fetch user names for all other users
        const userIds = new Set();
        chatData.forEach(chat => {
          if (chat.ownerId !== currentUserId) userIds.add(chat.ownerId);
          if (chat.borrowerId !== currentUserId) userIds.add(chat.borrowerId);
        });
        
        const namePromises = Array.from(userIds).map(async (userId) => {
          try {
            const userRes = await fetchUser(userId);
            return { userId, name: userRes.data.fullName || 'User' };
          } catch (err) {
            console.error('Failed to fetch user:', userId, err);
            return { userId, name: 'User' };
          }
        });
        
        const userNameResults = await Promise.all(namePromises);
        const nameMap = {};
        userNameResults.forEach(({ userId, name }) => {
          nameMap[userId] = name;
        });
        
        setUserNames(nameMap);
        
        // Fetch item names for all items
        const itemIds = new Set();
        chatData.forEach(chat => {
          if (chat.itemId) itemIds.add(chat.itemId);
        });
        
        const itemPromises = Array.from(itemIds).map(async (itemId) => {
          try {
            const itemRes = await fetchItemById(itemId);
            return { itemId, name: itemRes.data.name || 'Item' };
          } catch (err) {
            console.error('Failed to fetch item:', itemId, err);
            return { itemId, name: 'Item' };
          }
        });
        
        const itemNameResults = await Promise.all(itemPromises);
        const itemNameMap = {};
        itemNameResults.forEach(({ itemId, name }) => {
          itemNameMap[itemId] = name;
        });
        
        setItemNames(itemNameMap);
      } catch (err) {
        console.error('Failed to load chats:', err);
      } finally {
        setLoading(false);
      }
    };

    if (currentUserId) {
      fetchChats();
    }
  }, [currentUserId]);

  const getOtherUserName = (chat) => {
    const otherUserId = chat.ownerId === currentUserId ? chat.borrowerId : chat.ownerId;
    return userNames[otherUserId] || 'Loading...';
  };
  
  const getItemName = (chat) => {
    return itemNames[chat.itemId] || 'Loading...';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e3f2fd] to-[#f0f4ff] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#128C7E] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e3f2fd] to-[#f0f4ff]">
      <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl overflow-hidden" style={{height: 'calc(100vh - 4rem)', margin: '2rem auto'}}>
        {/* Header */}
        <div className="bg-gradient-to-r from-[#128C7E] to-[#075E54] text-white px-6 py-5 shadow-lg">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-full hover:bg-white/20 transition-all duration-200"
            >
              <FiArrowLeft size={20} className="text-white" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <FiMessageCircle size={20} className="text-white" />
              </div>
              <h1 className="text-xl font-semibold text-white">Messages</h1>
            </div>
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          {chats.length === 0 ? (
            <div className="text-center text-gray-500 py-16">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiMessageCircle size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">No conversations yet</h3>
              <p className="text-gray-500">Start chatting with someone!</p>
            </div>
          ) : (
            <div className="">
              {chats.map((chat, index) => (
                <div
                  key={chat.id}
                  onClick={() => navigate(`/chat/${chat.id}?userName=${encodeURIComponent(getOtherUserName(chat))}&itemName=${encodeURIComponent(getItemName(chat))}`)}
                  className={`p-4 hover:bg-white cursor-pointer transition-all duration-200 border-b border-gray-100 ${
                    index === 0 ? 'bg-white' : 'bg-gray-50'
                  } hover:shadow-sm`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#128C7E] to-[#075E54] flex items-center justify-center text-white font-bold text-lg shadow-md">
                      {getOtherUserName(chat).charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{getOtherUserName(chat)}</h3>
                        <span className="text-xs text-gray-500">12:30 PM</span>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                          {getItemName(chat)}
                        </span>
                      </div>
                      {chat.lastMessage && (
                        <p className="text-sm text-gray-600 truncate">
                          {chat.lastMessage}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {chat.hasUnread && (
                        <div className="w-5 h-5 bg-[#128C7E] rounded-full flex items-center justify-center">
                          <span className="text-xs text-white font-bold">1</span>
                        </div>
                      )}
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatList;