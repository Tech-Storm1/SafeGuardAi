import React, { useState, useEffect, useRef } from 'react';
import { restrictionsAPI } from '../api/axios';
import { Send, User, MessageCircle } from 'lucide-react';

const Chat = () => {
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [ws, setWs] = useState(null);
  const messagesEndRef = useRef(null);
  const [myUserId, setMyUserId] = useState(parseInt(localStorage.getItem('user_id'), 10));

  useEffect(() => {
    const initChat = async () => {
      let uid = myUserId;
      if (!uid || isNaN(uid)) {
        try {
          // Fetch from generic profile endpoint if user_id is missing from localStorage
          const profRes = await restrictionsAPI.getContacts().then(res => restrictionsAPI.api.get('profile/').catch(() => null)).catch(() => null); // Quick hack to get profile
          // Wait, restrictionsAPI doesn't have api exported directly. Let's use fetch or axios.
        } catch(e) {}
      }
      fetchContacts();
    };
    initChat();
  }, []);

  useEffect(() => {
    if (myUserId && !isNaN(myUserId)) {
      connectWebSocket(myUserId);
    } else {
      // Fetch user ID
      const token = localStorage.getItem('access');
      fetch(`http://${window.location.hostname}:8000/api/profile/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.id) {
          localStorage.setItem('user_id', data.id);
          setMyUserId(data.id);
        }
      });
    }
  }, [myUserId]);

  useEffect(() => {
    return () => {
      if (ws) ws.close();
    };
  }, [ws]);

  const connectWebSocket = (uid) => {
    const wsHost = window.location.hostname;
    const socket = new WebSocket(`ws://${wsHost}:8000/ws/chat/${uid}/`);
    socket.onopen = () => console.log("Chat WebSocket connected");
    socket.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === 'chat') {
        const msg = data.message;
        // Add to messages if it belongs to the active conversation
        setMessages(prev => {
          // If we sent it, or if it came from the active contact
          const isActiveConv = (msg.sender === myUserId) || (activeContact && msg.sender === activeContact.id);
          if (isActiveConv) {
            // Prevent duplicates (since REST might have fetched it or we already appended it)
            if (!prev.find(m => m.id === msg.id)) {
              return [...prev, msg];
            }
          }
          return prev;
        });
      }
    };
    setWs(socket);
  };

  const fetchContacts = async () => {
    try {
      const res = await restrictionsAPI.getContacts();
      setContacts(res.data);
      if (res.data.length > 0) {
        setActiveContact(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to fetch contacts", err);
    }
  };

  useEffect(() => {
    if (activeContact) {
      fetchHistory(activeContact.id);
    }
  }, [activeContact]);

  const fetchHistory = async (contactId) => {
    try {
      const res = await restrictionsAPI.getChatHistory(contactId);
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to fetch chat history", err);
    }
  };

  useEffect(() => {
    const container = document.getElementById('chat-messages-container');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeContact || !ws) return;

    const payload = {
      receiver_id: activeContact.id,
      content: inputText
    };

    ws.send(JSON.stringify(payload));
    setInputText('');
  };

  return (
    <div className="h-[calc(100vh-100px)] flex gap-6 animate-fade-in font-sans p-4 lg:p-0 w-full max-w-7xl mx-auto">
      {/* Sidebar */}
      <div className="w-1/3 bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] border border-dashboard-border/50 shadow-xl overflow-hidden flex flex-col">
        <div className="p-6 border-b border-white/5 bg-surface-900/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageCircle className="text-dashboard-neon-blue h-5 w-5" />
            Messages
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {contacts.map(contact => (
            <div 
              key={contact.id}
              onClick={() => setActiveContact(contact)}
              className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${activeContact?.id === contact.id ? 'bg-dashboard-neon-blue/20 border-dashboard-neon-blue/50 border' : 'bg-surface-900/30 hover:bg-surface-800/50 border border-transparent'}`}
            >
              <div className="h-10 w-10 rounded-full bg-surface-700 flex items-center justify-center">
                <User className="h-5 w-5 text-gray-300" />
              </div>
              <div>
                <h3 className="text-white font-bold">{contact.name}</h3>
                <p className="text-xs text-gray-400">{contact.role}</p>
              </div>
            </div>
          ))}
          {contacts.length === 0 && (
            <p className="text-gray-500 text-center text-sm p-4">No contacts available.</p>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] border border-dashboard-border/50 shadow-xl overflow-hidden flex flex-col relative">
        {activeContact ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-white/5 bg-surface-900/50 flex items-center gap-4 z-10">
              <div className="h-12 w-12 rounded-full bg-surface-700 flex items-center justify-center">
                <User className="h-6 w-6 text-gray-300" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{activeContact.name}</h2>
                <p className="text-sm text-dashboard-neon-blue">{activeContact.role}</p>
              </div>
            </div>
            
            {/* Messages */}
            <div id="chat-messages-container" className="flex-1 overflow-y-auto p-6 space-y-6 z-10">
              {messages.map((msg, idx) => {
                const isMe = msg.sender === myUserId;
                return (
                  <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl p-4 ${isMe ? 'bg-dashboard-neon-blue text-white rounded-br-none shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-surface-800 text-gray-200 rounded-bl-none border border-white/5'}`}>
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className={`text-[10px] mt-2 text-right ${isMe ? 'text-blue-200' : 'text-gray-500'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-surface-900/50 border-t border-white/5 z-10">
              <form onSubmit={sendMessage} className="flex gap-4">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder={`Message ${activeContact.name}...`}
                  className="flex-1 bg-surface-800 border border-surface-600 rounded-full px-6 py-4 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors"
                />
                <button type="submit" disabled={!inputText.trim()} className="bg-dashboard-neon-blue hover:bg-blue-600 text-white rounded-full h-14 w-14 flex items-center justify-center transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(59,130,246,0.4)]">
                  <Send className="h-5 w-5 ml-1" />
                </button>
              </form>
            </div>
            
            {/* Background Decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-dashboard-neon-blue/5 rounded-full blur-3xl pointer-events-none"></div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 h-full">
            <MessageCircle className="h-16 w-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">Select a contact to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
