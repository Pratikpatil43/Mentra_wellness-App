const { GoogleGenerativeAI } = require("@google/generative-ai");
const { db } = require("../config/Firebase");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 🔹 Gemini helper with retry + fallback
// 🔹 Retry helper with exponential backoff
async function withRetry(fn, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      // Retry only on 503
      if (err.response?.status === 503 && i < retries - 1) {
        console.warn(`503 from Gemini, retrying in ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
        delay *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
}

// 🔹 Gemini helper with retry + fallback
async function callGemini(message, modelName = "gemini-2.5-pro") {
  const model = genAI.getGenerativeModel({ model: modelName });
  const requestBody = {
    contents: [
      { role: "user", parts: [{ text: message }] }
    ]
  };

  try {
    const result = await withRetry(() => model.generateContent(requestBody));

    let aiResponse = "";
    if (result?.response?.candidates?.length > 0) {
      const parts = result.response.candidates[0].content.parts;
      if (parts && parts.length > 0) {
        aiResponse = parts.map(p => p.text || "").join(" ");
      }
    }

    if (!aiResponse.trim()) aiResponse = "⚠️ No response generated.";
    return { reply: aiResponse };

  } catch (err) {
    console.error(`Gemini error with ${modelName}:`, err.message);

    // 🔹 Fallback to flash if pro fails
    if (modelName === "gemini-2.5-pro") {
      console.log("⚡ Falling back to gemini-1.5-flash...");
      return callGemini(message, "gemini-1.5-flash");
    }

    return { reply: "⚠️ No response generated." };
  }
}

// 🔹 Chat controller
const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim().length < 2) {
      return res.status(400).json({ error: "Message must not be empty" });
    }

    // 🔹 Get user document
    const userRef = db.collection("users").doc(req.user.uid);
    const userDoc = await userRef.get();
    if (!userDoc.exists) return res.status(404).json({ error: "User not found" });

    const user = userDoc.data();
    let wallet = user.wallet || { xp: 0, firstChatBonus: false };

    // 🔹 Give first-chat bonus only once
    if (!wallet.firstChatBonus) {
      wallet.xp += 100;
      wallet.firstChatBonus = true;
    }

    // 🔹 Update wallet in Firestore
    await userRef.update({ wallet });

    // 🔹 Call Gemini AI
    const { reply } = await callGemini(message);

    // 🔹 Save chat history
    await db.collection("chats").add({
      userId: req.user.uid,
      userMessage: message,
      aiResponse: reply,
      timestamp: new Date()
    });

    res.json({ reply, wallet });

  } catch (error) {
    console.error("Error in /chat:", error);
    res.status(500).json({ error: "Failed to get AI response" });
  }
};



// 🔹 History controller

const getChatHistory = async (req, res) => {
  try {
    const userId = req.user.uid; // 👈 comes from your auth middleware

    // ✅ Fetch only chats belonging to this user
    const snapshot = await db
      .collection("chats")
      .where("userId", "==", userId)
      .orderBy("timestamp", "asc")
      .get();

    // ✅ If no chats found
    if (snapshot.empty) {
      return res.status(404).json({ error: "No chat history found" });
    }

    // ✅ Map Firestore docs to JSON
    const history = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.json({ history });
  } catch (error) {
    console.error("Error fetching history:", error);
    return res.status(500).json({ error: "Failed to fetch chat history" });
  }
};

module.exports = {
  chatWithAI,
  getChatHistory,
};
