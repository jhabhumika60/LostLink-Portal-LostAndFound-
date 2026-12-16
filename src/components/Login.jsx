
import { useState } from "react";
import { getUsers, saveUsers } from "../utils/storage";

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [isForgot, setIsForgot] = useState(false);

  const [username, setUsername] = useState(
    localStorage.getItem("lostlink_remembered_username") || ""
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(
    !!localStorage.getItem("lostlink_remembered_username")
  );
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const users = getUsers();

    if (isForgot) {
      const identifier = username.trim().toLowerCase();

      const index = users.findIndex(
        (u) =>
          u.username.toLowerCase() === identifier ||
          u.email.toLowerCase() === identifier
      );

      if (index === -1) {
        setMessage("Account not found. Check your username or email.");
        return;
      }

      if (
        password.length < 8 ||
        !/[!@#$%^&*(),.?":{}|<>]/.test(password)
      ) {
        setMessage("Password needs 8 characters and a special character.");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Passwords do not match!");
        return;
      }

      users[index].password = password;
      saveUsers(users);

      setIsForgot(false);
      setIsRegister(false);
      setUsername("");
      setPassword("");
      setConfirmPassword("");
      setMessage("Demo password reset successful! Please login.");
      return;
    }

    if (isRegister) {
      const cleanUsername = username.trim();
      const cleanEmail = email.trim().toLowerCase();

      const exists = users.some(
        (u) =>
          u.username.toLowerCase() === cleanUsername.toLowerCase() ||
          u.email.toLowerCase() === cleanEmail
      );

      if (exists) {
        setMessage("Username or email already exists!");
        return;
      }

      if (
        password.length < 8 ||
        !/[!@#$%^&*(),.?":{}|<>]/.test(password)
      ) {
        setMessage("Password needs 8 characters and a special character.");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Passwords do not match!");
        return;
      }

      users.push({
        username: cleanUsername,
        email: cleanEmail,
        password: password
      });

      saveUsers(users);

      setIsRegister(false);
      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setMessage("Account created! Please login.");
      return;
    }

    const enteredUsername = username.trim().toLowerCase();

    const user = users.find(
      (u) =>
        (u.username.toLowerCase() === enteredUsername ||
          u.email.toLowerCase() === enteredUsername) &&
        u.password === password
    );

    if (user) {
      if (rememberMe) {
        localStorage.setItem(
          "lostlink_remembered_username",
          user.username
        );
      } else {
        localStorage.removeItem("lostlink_remembered_username");
      }

      onLogin(user);
    } else {
      setMessage("Incorrect username/email or password.");
    }
  }

  function changePage() {
    setIsRegister(!isRegister);
    setIsForgot(false);
    setUsername("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setMessage("");
  }

  function openForgotPassword() {
    setIsForgot(true);
    setIsRegister(false);
    setPassword("");
    setConfirmPassword("");
    setMessage("");
  }

  function backToLogin() {
    setIsForgot(false);
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setMessage("");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-form-side">
          <div className="mobile-logo">🔎 LostLink</div>

          <div className="auth-top">
            <span>
              {isForgot
                ? "Remembered your password?"
                : isRegister
                ? "Already have an account?"
                : "Don't have an account?"}
            </span>

            <button
              type="button"
              onClick={isForgot ? backToLogin : changePage}
            >
              {isForgot ? "SIGN IN" : isRegister ? "SIGN IN" : "SIGN UP"}
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <h1>
              {isForgot
                ? "Reset Password"
                : isRegister
                ? "Create Account"
                : "Login"}
            </h1>

            <p className="auth-subtitle">
              {isForgot
                ? "Enter your registered username or email and choose a new password."
                : isRegister
                ? "Create your account to get started."
                : "Don't have an account? Create your account"}
            </p>

            {(isRegister || isForgot) && (
              <>
                <label>{isForgot ? "USERNAME OR EMAIL" : "USERNAME"}</label>
                <input
                  type="text"
                  placeholder={isForgot ? "Enter username or email" : "Enter username"}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </>
            )}

            {isRegister && (
              <>
                <label>EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </>
            )}

            {!isRegister && !isForgot && (
              <>
                <label>USERNAME</label>
                <input
                  type="text"
                  placeholder="Enter username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </>
            )}

            <label>{isForgot ? "NEW PASSWORD" : "PASSWORD"}</label>
            <input
              type="password"
              placeholder={isForgot ? "Enter new password" : "Enter password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {(isRegister || isForgot) && (
              <>
                <label>CONFIRM PASSWORD</label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                <p className="password-help">
                  Minimum 8 characters and one special character.
                </p>
              </>
            )}

            {!isRegister && !isForgot && (
              <div className="remember-row">
                <label className="remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>

                <button
                  type="button"
                  onClick={openForgotPassword}
                  className="forgot-button"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

            <button className="auth-submit" type="submit">
              {isForgot ? "RESET PASSWORD" : isRegister ? "SIGN UP" : "LOGIN"}
            </button>
          </form>

          <p className="auth-footer">
            LostLink · Helping lost items find their way home.
          </p>
        </div>

        <div className="auth-welcome-side">
          <div className="welcome-brand">LOSTLINK</div>

          <div className="welcome-message">
            <p className="welcome-small">YOUR COMMUNITY LOST & FOUND</p>

            <h2>
              {isForgot ? (
                <>Reset<br />Password.</>
              ) : isRegister ? (
                <>Join Us<br />Today.</>
              ) : (
                <>Welcome<br />Back.</>
              )}
            </h2>

            <p>
              {isForgot
                ? "Get back to helping lost items find their way home."
                : isRegister
                ? "Together, we can help people reconnect with their belongings."
                : "Find your belongings. Help others. Make every connection count."}
            </p>

            <div className="welcome-decoration">
              <span>🔍</span>
              <span>📦</span>
              <span>✓</span>
            </div>
          </div>

          <p className="welcome-bottom">
            Every lost item deserves to be found.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
