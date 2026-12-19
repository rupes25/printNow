
import { useNavigate } from "react-router-dom";
import "../css/componentCSS/OwnerShop.css"

const OwnerShop = ({ props = {}, showBtn = true, owner = false }) => {
  const navigate = useNavigate();

  const handlePrintNow = () => {
    if (owner) {
      navigate(`/owner/pricing?shopId=${props._id}`);
      return;
    }
    navigate(`/user/shopoption/${props._id}`, {
      state: {
        shop: props,
      },
    });
  };

  return (
    <article className="shop-card">
      <div className="shop-image">
        {props.image ? (
          <img src={props.image} alt={props.name || "Shop"} />
        ) : (
          <div className="image-placeholder">PRINT</div>
        )}

        {props.status && (
          <span className={`shop-status ${props.status.toLowerCase()}`}>
            <span></span>
            {props.status}
          </span>
        )}
      </div>

      <div className="shop-content">
        <div className="shop-heading">
          <div>
            <h3>{props.name || "Print Shop"}</h3>
            <span className="shop-location">Print service</span>
          </div>

          {props.rating != null && (
            <div className="shop-rating">
              ★ {props.rating}
            </div>
          )}
        </div>

        <p className="shop-description">
          {props.description ||
            "Quality printing made simple, fast and convenient."}
        </p>

        <div className="shop-meta">
          <span>● {props.review || 0} reviews</span>
          <span>•</span>
          <span>Fast printing</span>
        </div>

        {showBtn && (
          <button
            className="shop-btn"
            onClick={handlePrintNow}
          >
            {owner ? "Manage shop" : "Print Now"}
            <span>→</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default OwnerShop;
