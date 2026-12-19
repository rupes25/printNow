import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../auth/useAuth";
import {authApi} from "../api/axios";
import "../css/commonCSS/Signup.css";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const { refreshUser, isLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || isLoading) return;
    setIsSubmitting(true);
    setError("");

    try {
      const response = await authApi.post("/register", {
        name,
        email,
        username,
        role,
        phoneNo,
        password,
      });

      const user = await refreshUser();
      if (!user || user.id !== response.data.user?.id) {
        const message = "Could not verify your session. Enable cookies and log in again.";
        setError(message);
        toast.error(message, { id: "session" });
        return;
      }
      toast.success("Account created successfully.", { id: "auth" });
      navigate("/" + user.role + "/home", { replace: true });
    } catch (err) {
      setError(err.userMessage || "Unable to register.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-brand">
        {/* <div className="signup-logo">P</div> */}
        <span>Print<span>NOW</span></span>
      </div>

      <div className="signup-container">
        <div className="signup-info">
          <span className="signup-label">GET STARTED</span>

          <h1>
            Create your
            <br />
            <span>PrintNOW</span> account.
          </h1>

          <p>
            Create an account and get a simpler way to manage
            your documents and print jobs.
          </p>

          <div className="signup-points">
            <div>✓ Easy document management</div>
            <div>✓ Quick printing workflow</div>
            <div>✓ Everything in one place</div>
          </div>
        </div>

        <div className="signup-card">
          <div className="card-heading">
            <h2>Create account</h2>
            <p>Fill in your details to get started.</p>
          </div>

          <form onSubmit={handleFormSubmit}>
            <div className="form-grid">
              <div className="input-group">
                <label htmlFor="name">Full name</label>
                <input
                  id="name" minLength={3} maxLength={30}
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="username">Username</label>
                <input
                  id="username" pattern="[a-zA-Z0-9_]{3,15}" title="Use 3–15 letters, numbers or underscores"
                  type="text"
                  required
                  placeholder="johndoe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="input-group full-width">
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
                <label htmlFor="phoneNo">Phone number</label>
                <input
                  id="phoneNo" pattern="[0-9]{10}" title="Enter 10 digits"
                  type="tel"
                  required
                  placeholder="9876543210"
                  value={phoneNo}
                  onChange={(e) => setPhoneNo(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="role">Account type</label>

                <select
                  id="role"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="" disabled>
                    Select role
                  </option>
                  <option value="user">User</option>
                  <option value="owner">Owner</option>
                </select>
              </div>

              <div className="input-group full-width">
                <label htmlFor="password">Password</label>
                <input
                  id="password" minLength={8} maxLength={72}
                  type="password"
                  required
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="request-form-error">{error}</p>}
            <button className="signup-submit" type="submit" disabled={isLoading || isSubmitting}>
              Create account
              <span>→</span>
            </button>
          </form>

          <div className="login-text">
            Already have an account?
            <button type="button" onClick={() => navigate("/login")}>
              Login
            </button>
          </div>
        </div>
      </div>

      <footer className="signup-footer">
        <span>© 2026 PrintNOW</span>
        <span>Printing made simple.</span>
      </footer>
    </div>
  );
};

export default Signup;
