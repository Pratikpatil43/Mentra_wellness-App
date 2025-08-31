// src/pages/Profile/Profile.jsx
import React, { useEffect, useState } from "react";
import "./Profile.css";
import maleAvatar from "../../assets/malephoto.png";
import femaleAvatar from "../../assets/femalephoto.png";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        const userProfile = data.profile || data;
        setProfile(userProfile);

        if (userProfile.gender) {
          sessionStorage.setItem("gender", userProfile.gender);
          const avatar = userProfile.gender === "female" ? femaleAvatar : maleAvatar;
          sessionStorage.setItem("user", JSON.stringify({ ...userProfile, avatar }));
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="profile-page">Loading...</div>;
  if (!profile) return <div className="profile-page">No profile found</div>;

  const xp = profile.wallet?.xp || 0;
  const level = profile.level || 1;
  const xpProgress = ((xp % 3000) / 3000) * 100;

  const streak = profile.wallet?.lastJournalEntry
    ? Math.floor((new Date() - new Date(profile.wallet.lastJournalEntry)) / (1000 * 60 * 60 * 24)) + 1
    : 0;

  const gender = profile.gender || "male";
  const avatarImg = gender === "female" ? femaleAvatar : maleAvatar;

  // Delete account handler
  const handleDeleteAccount = async () => {
    if (!password) return;

    setDeleting(true);

    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/users/deleteaccount", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Your account has been deleted successfully.");
        sessionStorage.clear();
        window.location.href = "/";
      } else {
        alert(data.error || "Failed to delete account. Please check your password.");
      }
    } catch (err) {
      console.error("Delete account error:", err);
      alert("Something went wrong while deleting your account.");
    } finally {
      setDeleting(false);
      setShowModal(false);
      setPassword("");
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card wide">
        {/* Left Section */}
        <div className="profile-left">
          <div className="profile-photo-container">
            <img src={avatarImg} alt="AI Avatar" className="profile-photo" />
          </div>
          <div className="profile-info">
            <h2>{profile.name}</h2>
            <p className="profile-email">{profile.email}</p>
            <p className="profile-level">Level {level}</p>
          </div>
        </div>

        {/* Right Section */}
        <div className="profile-right">
          <div className="xp-section">
            <p className="xp-title">Experience Points</p>
            <div className="xp-bar">
              <div className="xp-progress" style={{ width: `${xpProgress}%` }}></div>
            </div>
            <p className="xp-count">{xp} / 3000 XP</p>
          </div>

          <div className="streak-section">
            <p className="streak-title">Current Streak</p>
            <h3 className="streak-value">{streak} Day(s)</h3>
          </div>

          {/* Delete Account Button */}
          <div className="delete-account-container">
            <button
              className="delete-account-btn"
              onClick={() => setShowModal(true)}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Confirm Account Deletion</h2>
            <p>⚠️ All your data will be permanently deleted. This action cannot be undone.</p>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="modal-input"
            />

            <div className="modal-buttons">
              <button
                className="modal-cancel-btn"
                onClick={() => { setShowModal(false); setPassword(""); }}
              >
                Cancel
              </button>
              <button
                className="modal-delete-btn"
                onClick={handleDeleteAccount}
                disabled={deleting || !password}
              >
                {deleting ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
