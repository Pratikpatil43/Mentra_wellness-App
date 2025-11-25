# 🌿 Mentra Wellness — Mental Wellness Web App (MERN Stack + Firebase)

Mentra Wellness is a full-stack mental wellness web application designed to help users manage stress, track emotions, practice mindfulness, and get personalized wellness insights.  
Built with the **MERN Stack** and **Firebase**, it focuses on providing a smooth, secure, and user-friendly experience.

---

## 🚀 Features

### 🧘 User Wellness Features  
- Mood Tracking (daily emotion logging)  
- Guided Meditation Sessions  
- Stress Level Assessment  
- Journaling & Private Notes  
- Personalized Wellness Dashboard  
- Streak Tracking for Habit Building  
- Quotes & Affirmations (dynamic updates)

### 👥 User Authentication  
- Firebase Authentication  
- Email/Password Login  
- Google Login  
- Secure JWT session management

### 📊 Analytics & Insights  
- Mood Trends  
- Weekly and Monthly Reports  
- Activity Graphs

### 🎨 UI/UX  
- Responsive modern UI  
- Clean dashboard  
- Smooth navigation and transitions  
- Light/Dark mode (optional if implemented)

---

## 🛠️ Tech Stack

### **Frontend**
- React.js  
- React Router  
- Context API / Redux (if used)  
- Tailwind CSS / Material UI  
- Chart.js / Recharts  

### **Backend**
- Node.js  
- Express.js  
- REST APIs  

### **Database & Services**
- **Firebase Auth**
- **Firebase Firestore**
- **Firebase Storage** (for media, profile images)

### **Other Tools**
- JWT  
- bcrypt  
- dotenv  
- Validator  
- Git + GitHub  

---

## 📁 Project Structure

Mentra-Wellness/
├── backend/
│ ├── controllers/
│ ├── models/
│ ├── routes/
│ ├── middlewares/
│ ├── utils/
│ ├── server.js
├── frontend/
│ ├── src/
│ ├── public/
│ ├── package.json
└── README.md





---

## ⚙️ Getting Started (Local Setup)

### **1️⃣ Clone the Repository**
```bash
git clone https://github.com/your-username/Mentra-Wellness.git
cd Mentra-Wellness

cd Backend
npm install


cd Frontend
npm install

Environment Variables

Create .env files in Backend:


EMAIL_PASS = your_EMAIL_PASS
EMAIL_USER = your_EMAIL_USER
FIREBASE_API_KEY = your_FIREBASE_API_KEY
FIREBASE_SERVICE_ACCOUNT = your_FIREBASE_SERVICE_ACCOUNT
GEMINI_API_KEY = your_GEMINI_API_KEY
JWT_SECRET = your_JWT_SECRET
PORT = your_PORT

▶️ Start the App
Backend
npm start

Frontend
npm run dev



