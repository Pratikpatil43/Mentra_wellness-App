import React, { useState, useEffect } from "react";
import "./Chat.css";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [breathingModal, setBreathingModal] = useState(false);
  const [phase, setPhase] = useState("inhale");
  const [timer, setTimer] = useState(5);

  // 🚀 Check if user already got first XP
  const [xpAwarded, setXpAwarded] = useState(
    () => sessionStorage.getItem("xpAwarded") === "true"
  );

  // Fetch chat history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await fetch("http://localhost:3000/api/ai/history", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setHistory(data.history || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchHistory();
  }, []);

  // Load selected conversation
  const loadHistory = (chat) => {
    const loadedMessages = [
      { text: chat.userMessage, sender: "user" },
      { text: chat.aiResponse, sender: "ai" },
    ];
    setMessages(loadedMessages);
    setCurrentChatId(chat.id);
  };

  const startNewChat = () => {
    setMessages([]);
    setInput("");
    setCurrentChatId(null);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    setMessages((prev) => [...prev, { text: input, sender: "user" }]);
    setInput("");
    setLoading(true);

    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: input, chatId: currentChatId }),
      });
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { text: data.reply || "AI did not respond.", sender: "ai" },
      ]);

      // 🎉 Award XP on first chat only
      if (!xpAwarded) {
        try {
          await fetch("http://localhost:3000/api/users/add-xp", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ xp: 100 }),
          });

          toast.success("🎉 Congrats! You earned 100 XP coins for your first chat!");
          sessionStorage.setItem("xpAwarded", "true");
          setXpAwarded(true);
        } catch (err) {
          console.error("Failed to award XP:", err);
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { text: "Error contacting AI.", sender: "ai" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Breathing animation
  useEffect(() => {
    if (!breathingModal) return;
    const sequence = [
      { phase: "inhale", duration: 5 },
      { phase: "hold", duration: 4 },
      { phase: "exhale", duration: 5 },
    ];
    let i = 0;
    let seconds = sequence[i].duration;
    setPhase(sequence[i].phase);
    setTimer(seconds);

    const interval = setInterval(() => {
      seconds -= 1;
      setTimer(seconds);
      if (seconds <= 0) {
        i = (i + 1) % sequence.length;
        setPhase(sequence[i].phase);
        seconds = sequence[i].duration;
        setTimer(seconds);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [breathingModal]);

  return (
    <div className="chat-wrapper">
      {/* Left Sidebar */}
      <div className="chat-sidebar">
        <div className="history-header">
          <b>Chat History</b>
          <button className="new-chat-btn" onClick={startNewChat}>
            + New Chat
          </button>
        </div>
        <div className="history-list">
          {history.length === 0 ? (
            <div className="history-empty">No previous chats</div>
          ) : (
            history.map((h) => (
              <div
                key={h.id}
                className="history-item"
                title={h.userMessage}
                onClick={() => loadHistory(h)}
              >
                {h.userMessage}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat */}
      <div className="chat-main">
      <div className="chat-header">
  <span>AI Assistant</span>
  <button 
    className="menu-toggle"
    onClick={() => 
      document.querySelector(".chat-sidebar").classList.toggle("active")
    }
  >
    ☰
  </button>
</div>


        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-message ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          {loading && <div className="chat-message ai">AI is typing...</div>}
        </div>

        {/* Input Area */}
        <div className="chat-input-container">
          <div
            className="breathing-circle-small"
            onClick={() => setBreathingModal(true)}
            title="Start Breathing Exercise"
          >
            🌀
          </div>
          <input
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button onClick={sendMessage}>Send</button>
        </div>

        {/* Breathing Modal */}
        {breathingModal && (
          <div
            className="breathing-modal"
            onClick={() => setBreathingModal(false)}
          >
            <div
              className={`breathing-circle-large ${phase}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="phase-text">{phase.toUpperCase()}</div>
              <div className="timer">{timer}s</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
