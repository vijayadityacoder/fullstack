import API from './axiosConfig';

// Start new chat
export const startChat = (data) => API.post('/api/chat/start', data);

// Get user's all chats
export const getUserChats = (userId) => API.get(`/api/chat/user/${userId}`);

// Get messages for a specific chat
export const getChatMessages = (chatId) => API.get(`/api/chat/${chatId}/messages`);

// Send message
export const sendMessage = (chatId, data) => API.post(`/api/chat/${chatId}/messages`, data);

// Get chat details
export const getChatDetails = (chatId) => API.get(`/api/chat/${chatId}/details`);