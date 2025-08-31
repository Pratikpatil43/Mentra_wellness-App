// controllers/moodController.js

const { db } = require('../config/Firebase');

// Check-in mood
// Mood Check-in (only first of the day gives XP)
const checkInMood = async (req, res) => {
  try {
    const { mood, note } = req.body;

    if (!note || !mood) {
      return res.status(400).json({ success: false, message: "note and mood are required" });
    }

    // Find user by email
    const usersRef = db.collection("users");
    const snapshot = await usersRef.where("email", "==", req.user.email).limit(1).get();

    if (snapshot.empty) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const userDoc = snapshot.docs[0];
    const userRef = userDoc.ref;

    // Mood entry
    const moodEntry = {
      mood,
      note,
      timestamp: new Date().toISOString()
    };

    await userRef.collection("moods").add(moodEntry);

    // Wallet update (once per day)
    let wallet = userDoc.data().wallet || { xp: 0 };
    const today = new Date().toDateString();
    let xpReward = 0;

    if (wallet.lastMoodCheckin !== today) {
      xpReward = 20;
      wallet.xp += xpReward;
      wallet.lastMoodCheckin = today;
    }

    await userRef.update({ wallet });

    res.status(201).json({
      success: true,
      message: xpReward > 0
        ? `Mood check-in saved successfully. You earned +${xpReward} XP 🎉`
        : "Mood check-in saved successfully. (XP already claimed today)",
      data: moodEntry,
      wallet
    });

  } catch (error) {
    console.error("Error in checkInMood:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// Journal entry (only first of the day gives XP)
const journalEntry = async (req, res) => {
  try {
    const { entry } = req.body;
    if (!entry) {
      return res.status(400).json({ success: false, message: "Entry is required" });
    }

    // Find user by email
    const usersRef = db.collection("users");
    const snapshot = await usersRef.where("email", "==", req.user.email).limit(1).get();

    if (snapshot.empty) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const userDoc = snapshot.docs[0];
    const userRef = userDoc.ref;

    // Journal entry
    const journalEntry = {
      entry,
      timestamp: new Date().toISOString()
    };

    await userRef.collection("journal").add(journalEntry);

    // Wallet update (once per day)
    let wallet = userDoc.data().wallet || { xp: 0 };
    const today = new Date().toDateString();
    let xpReward = 0;

    if (wallet.lastJournalEntry !== today) {
      xpReward = 20;
      wallet.xp += xpReward;
      wallet.lastJournalEntry = today;
    }

    await userRef.update({ wallet });

    res.status(201).json({
      success: true,
      message: xpReward > 0
        ? `Journal entry saved successfully. You earned +${xpReward} XP 📖✨`
        : "Journal entry saved successfully. (XP already claimed today)",
      data: journalEntry,
      wallet
    });

  } catch (error) {
    console.error("Error in journalEntry:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// Get mood history
const getMoodHistory = async (req, res) => {
  try {
    const snapshot = await db.collection("users")
      .doc(req.user.uid) // uid from token
      .collection("moods")
      .orderBy("timestamp", "desc")
      .get();

    if (snapshot.empty) {
      return res.status(200).json({
        success: true,
        message: "No mood history found",
        data: []
      });
    }

    const moods = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.status(200).json({
      success: true,
      message: "Mood history fetched successfully",
      data: moods
    });

  } catch (error) {
    console.error("Error in getMoodHistory:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Journal entry
// Journal entry (with +20 XP reward)


// Get journal entries
const getJournalEntries = async (req, res) => {
  try {
    const snapshot = await db.collection("users")
      .doc(req.user.uid)
      .collection("journal")
      .orderBy("timestamp", "desc")
      .get();

    if (snapshot.empty) {
      return res.status(200).json({
        success: true,
        message: "No journal entries found",
        data: []
      });
    }

    const entries = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.status(200).json({
      success: true,
      message: "Journal entries fetched successfully",
      data: entries
    });

  } catch (error) {
    console.error("Error in getJournalEntries:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { checkInMood, getMoodHistory, journalEntry, getJournalEntries };
