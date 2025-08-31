// controllers/authController.js
const {admin,db} = require("../config/Firebase"); // your firebase config
require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require("nodemailer");



// Register
// Register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, gender } = req.body; // 👈 include gender
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    if (!gender) return res.status(400).json({ error: "Gender is required" });

    // Check if email exists
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (!snapshot.empty) return res.status(400).json({ error: "Email already registered" });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const userRef = db.collection("users").doc();
    await userRef.set({
      email,
      password: hashedPassword,
      name,
      gender, // 👈 save gender in Firestore
      createdAt: new Date(),
      wallet: { xp: 20, dailyChats: 0, dailyReset: new Date().toDateString(), firstChatBonus: false }
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};


// Login
// Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    // Find user
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (snapshot.empty) return res.status(401).json({ error: "Invalid credentials" });

    let userDoc;
    snapshot.forEach(doc => { userDoc = { id: doc.id, ...doc.data() }; });

    // Compare password
    const isMatch = await bcrypt.compare(password, userDoc.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // Wallet defaults
    const wallet = userDoc.wallet || { xp: 0, dailyChats: 0, dailyReset: new Date().toDateString(), firstChatBonus: false, lastLogin: null };
    const today = new Date().toDateString();
    let xpAdded = 0;

    if (wallet.lastLogin !== today) {
      xpAdded = 20;
      wallet.xp += xpAdded;
      wallet.lastLogin = today;
    }

    await db.collection("users").doc(userDoc.id).update({ wallet });

    // Generate JWT
    const token = jwt.sign(
      { 
        uid: userDoc.id, 
        email: userDoc.email,
        name: userDoc.name,
        gender: userDoc.gender || "male" // 👈 include gender in token
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      uid: userDoc.id,
      name: userDoc.name,
      email: userDoc.email,
      gender: userDoc.gender || "male", // 👈 send back gender
      xpAdded,
      currentXP: wallet.xp
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};



// Define Levels with XP + Titles
const levels = [
  { level: 0, xp: 0, title: "Newcomer (just started)" },
  { level: 1, xp: 50, title: "Hope Seeker" },
  { level: 2, xp: 120, title: "Mindful Beginner" },
  { level: 3, xp: 200, title: "Mood Explorer" },
  { level: 4, xp: 320, title: "Resilience Builder" },
  { level: 5, xp: 500, title: "Calm Creator" },
  { level: 6, xp: 750, title: "Balance Keeper" },
  { level: 7, xp: 1100, title: "🛡 Wellness Guardian" },
  { level: 8, xp: 1600, title: "Positivity Leader" },
  { level: 9, xp: 2200, title: "Mental Master" },
  { level: 10, xp: 3000, title: "Wellness Legend (Max Level)" }
];

// Helper to get current level object
const getLevelFromXP = (xp) => {
  let currentLevel = levels[0];
  for (const lvl of levels) {
    if (xp >= lvl.xp) currentLevel = lvl;
    else break;
  }
  return currentLevel;
};

// Get wallet + Level info
exports.getWallet = async (req, res) => {
  try {
    const { uid } = req.user;

    const userRef = db.collection("users").doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const wallet = userDoc.data().wallet || { xp: 0 };
    const xp = wallet.xp;

    // Current level
    const currentLevel = getLevelFromXP(xp);

    // Next level (if exists)
    const nextLevel = levels.find(lvl => lvl.level === currentLevel.level + 1) || null;

    // Stored level in DB
    const storedLevel = userDoc.data().level || 0;
    let levelUpMessage = null;

    if (currentLevel.level > storedLevel) {
      await userRef.update({ level: currentLevel.level });
      levelUpMessage = `🎉 Congrats! You unlocked **${currentLevel.title}** (Level ${currentLevel.level}) 🚀`;
    }

    res.status(200).json({
      wallet,
      level: currentLevel.level,
      title: currentLevel.title,
      nextLevel: nextLevel ? {
        level: nextLevel.level,
        xpRequired: nextLevel.xp,
        title: nextLevel.title,
        xpRemaining: nextLevel.xp - xp
      } : null,
      progress: nextLevel ? ((xp - currentLevel.xp) / (nextLevel.xp - currentLevel.xp) * 100).toFixed(2) : "100",
      levelUpMessage
    });

  } catch (error) {
    console.error("Get wallet error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
};


// Forgot Password
// controllers/authController.js


// Temporary store for reset codes (in production, use DB or Redis)
const resetCodes = {}; // { "user@example.com": "123456" }

exports.sendResetCode = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    // Check if user exists
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (snapshot.empty) return res.status(404).json({ error: "Email not found" });

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    resetCodes[email] = code; // store temporarily

    // Create transporter (example Gmail SMTP)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "mentra.wellness@gmail.com",
        pass: "xfuwfoagfwgerlra", // app password
      },
    });

    // Send email
    await transporter.sendMail({
      from: "Mentra Wellness mentra.wellness@gmail.com",
      to: email,
      subject: "Password Reset Code",
      text: `Your password reset code is: ${code}\nDo not share this with anyone.`,
    });

    res.status(200).json({ message: "Reset code sent to your email" });
  } catch (err) {
    console.error("Send reset code error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email, newPassword, code } = req.body;
    if (!email || !newPassword || !code) {
      return res.status(400).json({ error: "Email, new password, and code are required" });
    }

    // Verify code
    if (!resetCodes[email] || resetCodes[email] !== code) {
      return res.status(400).json({ error: "Invalid or expired code" });
    }

    // Check if user exists
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (snapshot.empty) return res.status(404).json({ error: "Email not found" });

    let userDoc;
    snapshot.forEach(doc => {
      userDoc = { id: doc.id, ...doc.data() };
    });

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password in Firestore
    await db.collection("users").doc(userDoc.id).update({ password: hashedPassword });

    // Remove used code
    delete resetCodes[email];

    res.status(200).json({ message: "Password updated successfully. You can now log in with the new password." });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};






// 🔹 Get user profile (protected route)
exports.getProfile = async (req, res) => {
  try {
    const { uid } = req.user;
    const userRef = db.collection("users").doc(uid);
    const doc = await userRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = doc.data();
    delete userData.passwordHash; // hide password hash

    res.status(200).json({
      success: true,
      profile: userData,
    });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};























// Test route: GET /debug-users
exports.debugUsers = async (req, res) => {
  try {
    const snap = await db.collection("users").get();

    if (snap.empty) {
      return res.status(404).json({ message: "No users found in Firestore" });
    }

    const users = [];
    snap.forEach(doc => {
      users.push({ id: doc.id, ...doc.data() });
    });

    res.json({ count: users.length, users });
  } catch (err) {
    console.error("Debug error:", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};




// Delete user account (protected route)
exports.deleteAccount = async (req, res) => {
  try {
    const { uid } = req.user; // get UID from authenticated user

    const userRef = db.collection("users").doc(uid);

    // Check if user exists
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    // Delete all subcollections if any (optional, e.g., chats, history)
    const subcollections = await userRef.listCollections();
    for (const subcol of subcollections) {
      const snapshot = await subcol.get();
      const batch = db.batch();
      snapshot.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }

    // Delete user document
    await userRef.delete();

    res.status(200).json({ message: "Account and all user data deleted successfully" });
  } catch (err) {
    console.error("Delete account error:", err);
    res.status(500).json({ error: "Failed to delete account" });
  }
};
