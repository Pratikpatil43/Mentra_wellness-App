import React, { useState, useEffect } from "react"; 
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Journal.css";

export const Journal = () => {
  const [entry, setEntry] = useState("");
  const [entries, setEntries] = useState([]);
  const [reflection, setReflection] = useState("");
  const [search, setSearch] = useState(""); 
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false); // ⏳ save button loader
  const [earnedToday, setEarnedToday] = useState(false); // 🚫 XP once a day

  const prompts = [
    "What is one small thing that brought you joy today?",
    "What challenge did you overcome recently?",
    "What are you grateful for right now?",
    "How can you take better care of yourself tomorrow?",
  ];
  const [currentPrompt, setCurrentPrompt] = useState(prompts[0]);

  // Fetch past entries
  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:3000/api/users/mood/getjournal", {
          method: "GET",
          headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch entries");
        const data = await res.json();
        const list = data.entries || data.data || data.journals || [];
        setEntries(list);

        // check if already earned XP today
        if (list.length > 0) {
          const today = new Date().toDateString();
          const hasTodayEntry = list.some(e =>
            new Date(e.date || e.createdAt || e.timestamp).toDateString() === today
          );
          setEarnedToday(hasTodayEntry);
        }
      } catch (error) {
        console.error(error);
        toast.error("Failed to load journal entries ❌");
      } finally {
        setLoading(false);
      }
    };

    fetchEntries();
  }, []);

  // Save entry
  const handleSave = async () => {
    if (!entry.trim()) return;

    try {
      setSaving(true);
      const res = await fetch("http://localhost:3000/api/users/mood/journal", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
        body: JSON.stringify({ entry }),
      });

      if (!res.ok) throw new Error("Failed to save entry");

      const data = await res.json();

      // 🎉 Check XP logic
      if (!earnedToday) {
        toast.success("Journaling successful! 🎉 You earned 20 XP.");
        setEarnedToday(true);
      } else {
        toast.success("Entry saved successfully ✅");
      }

      const now = new Date();
      const formattedDate = now.toISOString();
      setEntries([{ date: formattedDate, text: entry }, ...entries]);
      setEntry("");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save entry ❌");
    } finally {
      setSaving(false);
    }
  };

  // New prompt
  const handleNewPrompt = () => {
    const random = prompts[Math.floor(Math.random() * prompts.length)];
    setCurrentPrompt(random);
  };

  // Filter entries by search
  const filteredEntries = entries.filter((e) => {
    const dateStr = new Date(
      e.date || e.createdAt || e.timestamp || Date.now()
    ).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).toLowerCase();
    
    return dateStr.includes(search.toLowerCase());
  });

  return (
    <div className="journal-container">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      <div className="journal-left">
        <div className="card">
          <h2>How are you feeling today?</h2>
          <textarea
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="Let it all out..."
          />
          <div className="actions">
            <button 
              className="primary" 
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Entry"}
            </button>
            <button 
              className="secondary" 
              onClick={() => toast.info("Scroll right to see past entries.")}
            >
              View Past Entries
            </button>
          </div>
        </div>

        {reflection && (
          <div className="card ai-reflection">
            <h3>AI Reflection</h3>
            <p>{reflection}</p>
          </div>
        )}
      </div>

      <div className="journal-right">
        <div className="card entries-card">
          <h3>Past Entries</h3>

          {/* 🔎 Search bar */}
          <input
            type="text"
            placeholder="Search by date, month, or year..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-box"
          />

          <div className="entries-scroll">
            {loading ? (
              <div className="loader">
                <div className="spinner"></div>
                <p>Loading your thoughts...</p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <p>No matching entries found.</p>
            ) : (
              <ul>
                {filteredEntries.map((e, i) => (
                  <li key={i}>
                    <span className="date">
                      {new Date(
                        e.date || e.createdAt || e.timestamp || Date.now()
                      ).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                    <p>{e.text || e.entry}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="card prompt-card">
          <h3>Need a prompt?</h3>
          <p>{currentPrompt}</p>
          <button className="secondary" onClick={handleNewPrompt}>
            Get another one
          </button>
        </div>
      </div>
    </div>
  );
};
