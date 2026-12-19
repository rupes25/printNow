import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {authApi} from "../api/axios"
import "../css/commonCSS/Login.css";
import { useAuth } from "../auth/useAuth";


const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const { refreshUser, isLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting || isLoading) return;
    setIsSubmitting(true);
    setError("");

    try {
      const response = await authApi.post("/login", {
        email,
        password,
      });

      const user = await refreshUser();
      if (!user || user.id !== response.data.user?.id) {
        const message = "Could not verify your session. Enable cookies and log in again.";
        setError(message);
        toast.error(message, { id: "session" });
        return;
      }
      toast.success("Login successful.", { id: "auth" });
      navigate("/" + user.role + "/home", { replace: true });
    } catch (err) {
      setError(err.userMessage || "Unable to log in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <span>Print<span>NOW</span></span>
      </div>

      <div className="login-container">
        <div className="login-info">
          <span className="login-label">WELCOME BACK</span>
          <h1>
            Your prints
            <br />
            are waiting.
          </h1>

          <p>
            Login to manage your documents, create print jobs,
            and keep everything in one place.
          </p>

          <div className="login-decoration">
            <div className="mini-paper">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="decoration-line"></div>
          </div>
        </div>

        <div className="login-card">
          <div className="card-heading">
            <h2>Login</h2>
            <p>Enter your details to continue.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>
              </div>

              <input
                id="password"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <p className="request-form-error">{error}</p>}
            <button className="login-btn" type="submit" disabled={isLoading || isSubmitting}>
              Login
              <span>→</span>
            </button>
          </form>

          <div className="signup-text">
            Don't have an account?
            <button type="button" onClick={() => navigate("/signup")}>
              Create one
            </button>
          </div>
        </div>
      </div>

      <div className="login-footer">
        <span>© 2026 PrintNOW</span>
        <span>Printing made simple.</span>
      </div>
    </div>
  );
};

export default Login;
