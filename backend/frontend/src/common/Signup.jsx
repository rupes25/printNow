import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await authApi.post("/register", {
        name,
        email,
        username,
        role,
        phoneNo,
        password,
      });

      console.log(response.data);
      alert("Account created successfully");

      setName("");
      setEmail("");
      setUsername("");
      setRole("");
      setPhoneNo("");
      setPassword("");

      navigate("/login");
    } catch (err) {
      alert("Error in registering the user");
      console.log(err);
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
                  id="name"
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
                  id="username"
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
                  id="phoneNo"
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
                  id="password"
                  type="password"
                  required
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button className="signup-submit" type="submit">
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
