import { useState, useRef, useEffect } from 'react';
import { io } from 'socket.io-client';
import './App.css';

// Connect to the Socket.IO backend
const socket = io("http://localhost:4000");

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Welcome! I'm your Nexus AI assistant. How can I assist you today?", sender: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isBotTyping]);

  useEffect(() => {
    // Listen for successful connection
    socket.on("connect", () => {
      console.log("Connected to backend via Socket.IO");
    });

    // Listen for replies from the backend
    socket.on("reply", (replyText) => {
      setIsBotTyping(false);
      const botMessage = { 
        id: Date.now(), 
        text: replyText, 
        sender: 'bot' 
      };
      setMessages((prev) => [...prev, botMessage]);
    });

    return () => {
      socket.off("connect");
      socket.off("reply");
    };
  }, []);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = { id: Date.now(), text: inputValue, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsBotTyping(true);

    // Send the message to the backend via socket
    socket.emit("message", inputValue);
  };

  return (
    <div className="app-container">
      <div className="chat-wrapper">
        <header className="chat-header">
          <div className="header-info">
            <div className="bot-avatar">
              <div className="status-dot"></div>
            </div>
            <div>
              <h1>Nexus AI</h1>
              <p>Online and connected</p>
            </div>
          </div>
          <button className="options-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="12" cy="5" r="1"></circle>
              <circle cx="12" cy="19" r="1"></circle>
            </svg>
          </button>
        </header>

        <div className="messages-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-wrapper ${msg.sender === 'user' ? 'user' : 'bot'}`}>
              {msg.sender === 'bot' && (
                <div className="message-avatar bot-avatar-small"></div>
              )}
              <div className="message-bubble">
                <p>{msg.text}</p>
                <span className="timestamp">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          
          {isBotTyping && (
            <div className="message-wrapper bot">
              <div className="message-avatar bot-avatar-small"></div>
              <div className="message-bubble typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <form className="input-area" onSubmit={handleSendMessage}>
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message here..." 
            className="chat-input"
          />
          <button type="submit" className="send-btn" disabled={!inputValue.trim() || isBotTyping}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
