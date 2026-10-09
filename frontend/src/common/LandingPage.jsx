import { useNavigate } from "react-router-dom";
import "../css/commonCSS/Landing.css";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <nav className="navbar">
        <div className="logo" onClick={() => navigate("/")}>
          Print<span>NOW</span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
          <button onClick={() => navigate("/login")}>Login</button>
          <button
            className="signup-btn"
            onClick={() => navigate("/signup")}
          >
            Sign up
          </button>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="badge">
              <span>●</span> Printing made simple
            </div>

            <h1>
              Print smarter.
              <br />
              <span>Print NOW.</span>
            </h1>

            <p>
              Upload your documents, customize your print settings,
              and get your prints without the hassle.
            </p>

            <button
              className="primary-btn"
              onClick={() => navigate("/login")}
            >
              Print Now <span>→</span>
            </button>
          </div>

          <div className="hero-card">
            <div className="card-top">
              <span>PRINTNOW</span>
              <span className="ready">● READY</span>
            </div>

            <div className="paper">
              <div className="paper-logo">P</div>
              <div className="line large"></div>
              <div className="line"></div>
              <div className="line"></div>
              <div className="line short"></div>

              <div className="paper-bottom">
                <span>DOCUMENT</span>
                <span>01</span>
              </div>
            </div>

            <div className="printer-slot"></div>
          </div>
        </section>

        <section id="features" className="features">
          <div className="section-heading">
            <span>WHY PRINTNOW</span>
            <h2>Everything you need to print.</h2>
          </div>

          <div className="feature-grid">
            <div className="feature">
              <div className="feature-icon">↑</div>
              <h3>Easy Upload</h3>
              <p>Upload your documents in just a few clicks.</p>
            </div>

            <div className="feature">
              <div className="feature-icon">⚙</div>
              <h3>Customize</h3>
              <p>Choose paper, copies, color and other settings.</p>
            </div>

            <div className="feature">
              <div className="feature-icon">✓</div>
              <h3>Print Fast</h3>
              <p>Send your print job and get things done quickly.</p>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="cta">
          <span>READY TO PRINT?</span>
          <h2>Just upload. We handle the rest.</h2>

          <button
            className="primary-btn"
            onClick={() => navigate("/login")}
          >
            Start Printing <span>→</span>
          </button>
        </section>
      </main>

      <footer>
        <div className="logo">
          Print<span>NOW</span>
        </div>

        <p>© 2026 PrintNOW. Printing made simple.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
