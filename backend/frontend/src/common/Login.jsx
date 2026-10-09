import { useState } from "react";
import { useNavigate } from "react-router-dom";
// import {authApi} from "../api/axios";
import {authApi} from "../api/axios"
import "../css/commonCSS/Login.css";
import { useAuth } from "../auth/useAuth";


const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await authApi.post("/login", {
        email,
        password,
      });

      alert("Login successful");
      console.log(response.data);

      setEmail("");
      setPassword("");

      const authenticatedUser = await refreshUser();
      const role = authenticatedUser?.role || response.data.user?.role || response.data.role;

      if (role === "user") {
        navigate("/user/home", { replace: true });
      } else {
        navigate("/owner/home", { replace: true });
      }
    } catch (err) {
      alert("Error in login");
      console.log(err);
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
                <button type="button">Forgot password?</button>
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

            <button className="login-btn" type="submit">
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
