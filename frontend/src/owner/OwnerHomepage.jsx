import { useState, useEffect } from "react";
import { ownerApi } from "../api/axios";
import { useAuth } from "../auth/useAuth";
import OwnerShop from "../components/OwnerShop";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import "../css/ownerCSS/OwnerHomepage.css";

const OwnerHomepage = () => {
  const navigate = useNavigate();

  const { user } = useAuth();
  const [shops, setShops] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    ownerApi.get("/owner/shop/getshop").then(({ data }) => {
      if (mounted) setShops(data.shops);
    }).catch(() => setError("Unable to load shops."));

    const loadPending = async () => {
      try {
        const { data } = await ownerApi.get("/owner/requests/pending");
        if (mounted) setPending(data.requests.length);
      } catch {
        if (mounted) setPending("Unavailable");
      }
    };
    loadPending();
    const timer = window.setInterval(loadPending, 5000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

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
              OWNER DASHBOARD · {user.name}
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
                  <small>PENDING</small>
                  <strong>{pending ?? "…"}</strong>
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
        <section className="owner-section">
          <div className="section-heading"><h2>Your shops</h2></div>
          {error || (!shops ? "Loading shops..." : !shops.length && "Create your first shop to add services.")}
          <div className="owner-actions">
            {shops?.map((shop) => (
              <OwnerShop key={shop._id} props={shop} owner />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default OwnerHomepage;


