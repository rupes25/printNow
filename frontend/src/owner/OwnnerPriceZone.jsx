
import PriceForm from "../components/PriceForm";
import { useNavigate } from "react-router-dom";
import "../css/ownerCSS/OwnerPriceZone.css";

const OwnnerPriceZone = () => {
  const navigate = useNavigate();

  return (
    <div className="price-zone-page">
      <header className="price-zone-header">
        <button
          className="zone-back-button"
          onClick={() => navigate("/owner/pricing")}
        >
          ←
        </button>

        <div className="app-logo">
          Print<span>NOW</span>
        </div>
      </header>

      <main className="price-zone-main">
        <section className="zone-hero">
          <div className="quote-decoration quote-left">“</div>
          <div className="quote-decoration quote-right">”</div>

          <div className="zone-hero-content">
            <span className="zone-eyebrow">PRICE CONTROL</span>

            <h1>
              The right price makes
              <span> every print count.</span>
            </h1>

            <p>
              Set clear and competitive rates for your customers.
              Small pricing decisions can create a better printing
              experience.
            </p>

            <div className="quote-strip">
              <span className="quote-mark">✦</span>

              <p>
                “Simple pricing. Clear choices. Better service.”
              </p>
            </div>
          </div>

          <div className="zone-decoration">
            <div className="deco-circle"></div>
            <div className="deco-ring"></div>

            <div className="rate-preview">
              <span>EXAMPLE RATE</span>
              <strong>₹2</strong>
              <small>per page</small>

              <div className="rate-line"></div>
              <div className="rate-line short"></div>
            </div>
          </div>
        </section>

        <section className="price-editor-section">
          <div className="editor-heading">
            <div>
              <span>PRINTNOW PRICING</span>
              <h2>Set your printing rates</h2>
            </div>

            <div className="editor-status">
              <span></span>
              Pricing editor
            </div>
          </div>

          <div className="price-form-wrapper">
            <PriceForm />
          </div>
        </section>

        <div className="zone-footer">
          <span>✦</span>
          <p>
            Keep your rates updated so customers always know what
            they will pay.
          </p>
        </div>
      </main>
    </div>
  );
};

export default OwnnerPriceZone;



