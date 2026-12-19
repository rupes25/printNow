
import OwnerShop from "../components/OwnerShop";
import PrintCard from "../components/PrintCard";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../css/ownerCSS/OwnerPriceChange.css";
import { useEffect, useState } from "react";
import {ownerApi} from "../api/axios";

const OwnerPriceChange = () => {
  const navigate = useNavigate();

  const [params, setParams] = useSearchParams();
  const shopId = params.get("shopId");
  const [shops, setShops] = useState([]);
  const [shop, setShop] = useState(null);
  const [services, setServices] = useState([]);
  const [isLoadingShop, setIsLoadingShop] = useState(true);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadPricingData = async () => {
      setIsLoadingShop(true);
      setError("");

      try {
        const shopResponse = await ownerApi.get("/owner/shop/getshop");
        const list = shopResponse.data.shops;
        const ownerShop = shopId ? list.find((item) => item._id === shopId) : list[0];

        if (!isMounted) return;

        setShops(list);
        setShop(ownerShop);
        setServices([]);
        if (shopId && !ownerShop) setError("Shop not found.");
        setIsLoadingShop(false);

        if (!ownerShop) return;

        setIsLoadingServices(true);
        const servicesResponse = await ownerApi.get(`/owner/shop/${ownerShop._id}/services`);

        if (isMounted) {
          setServices(servicesResponse.data?.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.userMessage || "Unable to load pricing details.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingShop(false);
          setIsLoadingServices(false);
        }
      }
    };

    loadPricingData();

    return () => {
      isMounted = false;
    };
  }, [shopId]);


  return (
    <div className="price-change-page">
      <header className="price-header">
        <button
          className="price-back-button"
          onClick={() => navigate("/owner")}
        >
          ←
        </button>

        <div className="app-logo">
          Print<span>NOW</span>
        </div>
      </header>

      <main className="price-main">

        {/* COMPACT HERO */}

        {/* <section className="price-hero">
          <div className="hero-decoration decoration-one"></div>
          <div className="hero-decoration decoration-two"></div>

          <div className="price-hero-content">
            <span className="price-eyebrow">
              PRICING MANAGEMENT
            </span>

            <h1>
              Your prices.
              <span> Your control.</span>
            </h1>

            <p>
              Manage your printing rates and keep your shop pricing
              up to date for every customer.
            </p>

            <div className="hero-stats">
              <div>
                <strong>02</strong>
                <span>Print types</span>
              </div>

              <div>
                <strong>₹</strong>
                <span>Flexible rates</span>
              </div>

              <div>
                <strong>LIVE</strong>
                <span>Pricing</span>
              </div>
            </div>
          </div>

          <div className="price-visual">
            <div className="price-circle"></div>

            <div className="floating-price-card card-back">
              <span>DOUBLE SIDE</span>
              <strong>₹2</strong>
              <small>/ page</small>
            </div>

            <div className="floating-price-card card-front">
              <div className="floating-card-top">
                <span>PRINTNOW</span>
                <span className="live-dot">● LIVE</span>
              </div>

              <span className="floating-label">
                CURRENT RATE
              </span>

              <strong>₹2.00</strong>

              <div className="mini-line"></div>
              <div className="mini-line short"></div>
            </div>
          </div>
        </section> */}

        {/* SHOP */}

        {error && <p className="pricing-error">{error}</p>}

        <section className="shop-section">
          <div className="section-heading">
            {shops.length > 0 && (
              <select className="shop-picker" aria-label="Shop" value={shop?._id || ""}
                onChange={(event) => setParams({ shopId: event.target.value })}>
                {!shop && <option value="">Choose a shop</option>}
                {shops.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </select>
            )}
          </div>

          {isLoadingShop && <p className="pricing-status">Loading shop...</p>}

          {!isLoadingShop && shop && (
            <div className="shop-card-wrapper">
              <OwnerShop showBtn={false} props={shop} />
              <button className="shop-btn" onClick={() => navigate("/owner/shopcreate", { state: { shop } })}>Edit shop</button>
              <button className="shop-btn" onClick={() => navigate("/owner/services", { state: { shopId: shop._id } })}>Add service</button>
            </div>
          )}

          {!isLoadingShop && !shop && !error && (
            <div className="pricing-empty-state">
              <p>No shop created yet.</p>
              <button onClick={() => navigate("/owner/shopcreate")}>Create Shop</button>
            </div>
          )}
        </section>

        {/* PRICING CARDS */}

        <section className="pricing-options">
          <div className="pricing-heading">
            <div>
              <span>PRINT CATEGORIES</span>
              <h2>Manage your rates</h2>
            </div>

            <p>
              Select a category to update its price.
            </p>
          </div>

          {isLoadingServices && <p className="pricing-status">Loading services...</p>}

          {!isLoadingServices && shop && services.length === 0 && (
            <p className="pricing-status">No services created yet.</p>
          )}

          {!isLoadingServices && services.length > 0 && (
            <div className="print-cards-grid">
              {services.map((service) => (
                <PrintCard key={service._id} service={service} />
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
};

export default OwnerPriceChange;

