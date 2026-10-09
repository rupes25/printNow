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

  const [shop, setShop] = useState(stateShop || null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShopData = async () => {
      if (!shopId) {
        setError("Shop information is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const requests = [userApi.get(`/user/shop/${shopId}/services`)];

        if (!stateShop) {
          requests.push(userApi.get(`/user/shop/${shopId}`));
        }

        const responses = await Promise.all(requests);
        const servicesResponse = responses[0];

        setServices(Array.isArray(servicesResponse.data?.data)
          ? servicesResponse.data.data
          : []);

        if (!stateShop) {
          setShop(responses[1].data?.shop || null);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load this shop's services.");
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, [shopId, stateShop]);

  if (error && !shop) {
    return (

      <div className="shop-option-page">
        <h2>{error}</h2>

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

          {loading ? (
            <p className="service-state">Loading printing services...</p>
          ) : error ? (
            <p className="service-state service-error">{error}</p>
          ) : services.length === 0 ? (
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