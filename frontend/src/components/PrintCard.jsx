import { useNavigate } from "react-router-dom";
import "../css/componentCSS/PrintCard.css";

const formatValue = (value) => value.replace("black-white", "Black & White").replace("color", "Color").replace("single", "Single Side").replace("double", "Double Side");

const PrintCard = ({ service }) => {
  const navigate = useNavigate();
  const printModes = service.printMode.map(formatValue).join(" & ");
  const sides = service.side.map(formatValue).join(" & ");

  return (
    <article className="print-card">
      <div className="print-card-image">
        <div className="document-icon">
          <span>PDF</span>
        </div>

        <span className="print-badge">PRINT SERVICE</span>
      </div>

      <div className="print-card-content">
        <div className="print-card-heading">
          <div>
            <h3>{service.printName}</h3>
            <p>{service.description}</p>
          </div>

          <div className="print-rate">
            ₹{service.price}<span>/page</span>
          </div>
        </div>

        <div className="print-card-info">
          <span>{printModes}</span>
          <span>•</span>
          <span>{sides}</span>
        </div>

        <button
          className="change-price-btn"
          onClick={() => navigate(`/owner/pricing/zone/${service._id}`)}
        >
          Change Price
          <span>→</span>
        </button>
      </div>
    </article>
  );
};

export default PrintCard;
