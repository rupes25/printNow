
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ownerApi } from "../api/axios";
import "../css/componentCSS/PriceForm.css";

const PriceForm = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadServices = async () => {
      try {
        const shopResponse = await ownerApi.get("/owner/shop/getshop");
        const results = await Promise.all(shopResponse.data.shops.map(async (shop) => {
          const response = await ownerApi.get("/owner/shop/" + shop._id + "/services");
          return response.data.data.map((service) => ({ ...service, shopName: shop.name }));
        }));
        if (isMounted) setServices(results.flat());
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.userMessage || "Unable to load printing prices.");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadServices();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="price-form">
      <div className="price-header">
        <div>
          <span className="price-label">PRINTING SERVICES</span>
          <h2>Shop prices</h2>
          <p>Select a service to update the price customers will pay.</p>
        </div>
      </div>

      <div className="price-table">
        <div className="table-head">
          <span>PRINT TYPE</span>
          <span>CURRENT PRICE</span>
          <span>UPDATE</span>
        </div>

        {isLoading && <p className="pricing-status">Loading printing prices...</p>}
        {error && <p className="pricing-error">{error}</p>}
        {!isLoading && !error && services.length === 0 && (
          <p className="pricing-status">Create a shop and printing service to manage prices.</p>
        )}
        {services.map((service) => (
        <div className="price-row" key={service._id}>
          <div className="print-type">
            <div className="print-icon">P</div>

            <div>
              <strong>{service.printName}</strong>
              <small>{service.shopName} · {service.description}</small>
            </div>
          </div>

          <div className="old-price">
            ₹{service.price}
          </div>

          <div className="new-price">
            <button
              className="price-edit-button"
              type="button"
              onClick={() => navigate(`/owner/pricing/zone/${service._id}`)}
            >
              Change price
            </button>
          </div>
        </div>
        ))}
      </div>

      <div className="price-note">
        <span>i</span>
        Prices are shown per page/image.
      </div>

    </section>
  );
};

export default PriceForm;
