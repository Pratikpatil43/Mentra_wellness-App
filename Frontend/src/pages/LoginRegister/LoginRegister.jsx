import React, { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Modal.css";

import malephoto from "../../assets/malephoto.png";
import femalephoto from "../../assets/femalephoto.png";

export const LoginRegister = ({ visible, onClose }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [isForgot, setIsForgot] = useState(false); // 🔹 forgot flow toggle
  const [step, setStep] = useState(1); // 🔹 step 1: email, step 2: code+new pass

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const [resetCode, setResetCode] = useState("");

  const [loading, setLoading] = useState(false);

  // 🔹 Register / Login Submit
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
        toast.error(data.error || "❌ Invalid credentials!");
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Server error, please try again later!");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Send Reset Code
  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/api/users/sendresetcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("📩 Reset code sent to your email!");
        setStep(2); // move to code+new pass
      } else {
        toast.error(data.error || "❌ Email not found!");
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Server error!");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Reset Password with Code
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/api/users/forgetpass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword: password, code: resetCode }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("✅ Password reset successful! Please login.");
        setIsForgot(false);
        setStep(1);
        setPassword("");
        setResetCode("");
      } else {
        toast.error(data.error || "❌ Invalid code!");
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Server error!");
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

        <h2>
          {isForgot
            ? step === 1
              ? "Forgot Password"
              : "Reset Password"
            : isRegister
            ? "Register"
            : "Login"}
        </h2>

        {/* 🔹 Forgot Password UI */}
        {isForgot ? (
          <form onSubmit={step === 1 ? handleSendResetCode : handleResetPassword}>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {step === 2 && (
              <>
                <input
                  type="text"
                  placeholder="Enter reset code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  required
                />

                <input
                  type="password"
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </>
            )}

            <button type="submit" disabled={loading}>
              {loading
                ? step === 1
                  ? "Sending..."
                  : "Resetting..."
                : step === 1
                ? "Send Reset Code"
                : "Update Password"}
            </button>

            <p className="toggle-text">
              Remembered your password?{" "}
              <span
                onClick={() => {
                  setIsForgot(false);
                  setStep(1);
                }}
              >
                Back to Login
              </span>
            </p>
          </form>
        ) : (
          /* 🔹 Login / Register UI */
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

            {!isRegister && (
              <p className="toggle-text">
                Forgot password?{" "}
                <span
                  onClick={() => {
                    setIsForgot(true);
                    setStep(1);
                  }}
                >
                  Reset here
                </span>
              </p>
            )}
          </form>
        )}

        {/* 🔹 Switch Login/Register */}
        {!isForgot && (
          <p className="toggle-text">
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <span onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? "Login" : "Register"}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};
