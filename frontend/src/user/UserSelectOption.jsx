import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import OwnerShop from "../components/OwnerShop";
import "../css/userCSS/UserShopOption.css";
import UserPrintType from "../components/UserPrintType";
import Navbar from "../components/Navbar";
import {userApi} from "../api/axios";

const UserShopOption = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { shopId: routeShopId } = useParams();
  const stateShop = location.state?.shop;
  const shopId = routeShopId || stateShop?._id;

  const [shop, setShop] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const fetchShopData = async () => {
      try {
        if (!shopId) throw new Error();
        const url = "/user/shop/" + encodeURIComponent(shopId);
        const [details, options] = await Promise.all([userApi.get(url), userApi.get(url + "/services")]);
        if (mounted) {
          setShop(details.data.shop);
          setServices(options.data.data);
          setError("");
        }
      } catch (err) {
        if (mounted) setError(err.userMessage || "Unable to load this shop's services.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchShopData();
    const timer = shopId && window.setInterval(fetchShopData, 15000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [shopId]);

  if (loading) return <p className="service-state">Loading shop...</p>;
  if (error || !shop) {
    return (

      <div className="shop-option-page">
        <h2>{error || "Shop unavailable."}</h2>

        <button onClick={() => navigate("/user")}>
          Back to shops
        </button>
      </div>
    );
  }

  return (
    <div className="shop-option-page">

      <Navbar />

      {/* <header className="shop-option-header">
        <button
          className="back-button"
          onClick={() => navigate("/user")}
        >
          ←
        </button>

        <div className="app-logo">
          Print<span>NOW</span>
        </div>
      </header> */}

      <main className="shop-option-main">

        <section className="selected-shop-section">

          <div className="section-label">
            SELECTED SHOP
          </div>

          <h1>
            Your printing shop
          </h1>

          <p>
            Review the shop details and choose your printing option.
          </p>

          <div className="selected-shop-card">
            <OwnerShop
              props={shop}
              showBtn={false}
            />
          </div>

        </section>

        <section className="printing-options">
          <h2>Choose printing option</h2>

          {services.length === 0 ? (
            <p className="service-state">
              This shop has not added any printing services yet.
            </p>
          ) : (
            services.map((service) => (
              <UserPrintType key={service._id} service={service} shop={shop} />
            ))
          )}

        </section>

      </main>
    </div>
  );
};

export default UserShopOption;