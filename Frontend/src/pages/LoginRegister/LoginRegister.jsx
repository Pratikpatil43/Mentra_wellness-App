// src/components/LoginRegister.jsx
import React, { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Modal.css";

// ✅ Import avatars
import malephoto from "../../assets/malephoto.png";
import femalephoto from "../../assets/femalephoto.png";

export const LoginRegister = ({ visible, onClose }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const url = isRegister
      ? "http://localhost:3000/api/users/register"
      : "http://localhost:3000/api/users/login";

    const payload = isRegister
      ? { name, email, password, gender }
      : { email, password };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        if (isRegister) {
          toast.success("✅ Registration successful! Please log in.");
          setIsRegister(false);
          setName("");
          setPassword("");
          setGender("");
        } else {
          const chosenName = data.name || email.split("@")[0];
          const chosenGender = data.gender || "male";
          const avatar = chosenGender === "female" ? femalephoto : malephoto;

          sessionStorage.setItem("token", data.token);
          sessionStorage.setItem(
            "user",
            JSON.stringify({
              name: chosenName,
              email: data.email || email,
              gender: chosenGender,
              avatar,
            })
          );

          toast.success(`✅ Welcome back, ${chosenName}!`);
          window.dispatchEvent(new Event("userLoggedIn"));
          onClose();
        }
      } else {
        // ✅ Specific error handling
        if (isRegister && data.message.includes("email already exists")) {
          toast.error("❌ Email already exists! Try logging in.");
        } else {
          toast.error(data.message || "❌ Invalid credentials!");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Server error, please try again later!");
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <h2>{isRegister ? "Register" : "Login"}</h2>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? isRegister
                ? "Registering..."
                : "Logging in..."
              : isRegister
              ? "Register"
              : "Login"}
          </button>
        </form>

        <p className="toggle-text">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <span onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? "Login" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
};
