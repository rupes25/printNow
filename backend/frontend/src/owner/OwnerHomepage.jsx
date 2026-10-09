import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import "../css/ownerCSS/OwnerHomepage.css";

const OwnerHomepage = () => {
  const navigate = useNavigate();

  const actions = [
    {
      number: "01",
      title: "View Requests",
      description:
        "Review incoming print requests, check document details, and approve or reject orders.",
      button: "View all requests",
      route: "/owner/request",
      icon: "↗",
      className: "requests",
    },
    {
      number: "02",
      title: "Manage Pricing",
      description:
        "Keep your printing rates updated so customers always see the latest prices.",
      button: "Change price",
      route: "/owner/pricing",
      icon: "₹",
      className: "pricing",
    },
    {
      number: "03",
      title: "Create a Shop",
      description:
        "Set up a new printing shop and start accepting print requests from users.",
      button: "Create a new shop",
      route: "/owner/shopcreate",
      icon: "+",
      className: "create",
    },
  ];

  return (
    <div className="owner-page">
      <Navbar />

      <main className="owner-main">
        <section className="owner-hero">
          <div className="hero-content">
            <span className="hero-eyebrow">
              OWNER DASHBOARD
            </span>

            <h1>
              Run your print business
              <span> smarter.</span>
            </h1>

            <p>
              Manage requests, update your pricing, and create new shops —
              everything you need is right here.
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="paper-card paper-back"></div>

            <div className="paper-card paper-main">
              <div className="paper-top">
                <span>PrintNOW</span>
                <span className="paper-status">ACTIVE</span>
              </div>

              <div className="paper-line large"></div>
              <div className="paper-line"></div>
              <div className="paper-line short"></div>

              <div className="paper-bottom">
                <div>
                  <small>REQUESTS</small>
                  <strong>Manage</strong>
                </div>

                <div>
                  <small>PRICING</small>
                  <strong>Update</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="owner-section">
          <div className="section-heading">
            <div>
              <span>QUICK ACTIONS</span>
              <h2>What do you want to do?</h2>
            </div>

            <p>
              Choose an action to manage your PrintNOW business.
            </p>
          </div>

          <div className="owner-actions">
            {actions.map((action) => (
              <article
                className={`owner-action-card ${action.className}`}
                key={action.number}
              >
                <div className="action-top">
                  <span className="action-number">{action.number}</span>

                  <div className="action-icon">
                    {action.icon}
                  </div>
                </div>

                <div className="action-content">
                  <h3>{action.title}</h3>

                  <p>{action.description}</p>

                  <button
                    onClick={() => navigate(action.route)}
                    className="action-button"
                  >
                    {action.button}
                    <span>→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default OwnerHomepage;


