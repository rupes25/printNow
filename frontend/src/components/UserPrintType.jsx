import { useNavigate } from "react-router-dom"

const formatPrintMode = (mode) => (
    mode === "black-white" ? "Black & White" : "Color"
);

const formatSide = (side) => (
    side === "single" ? "Single Side" : "Double Side"
);

const UserPrintType = ({ service, shop }) => {
    const navigate = useNavigate()

    const documentLabel = service.printName.split(" ")[0].slice(0, 8).toUpperCase();

    return (
        <article className="print-card">
            <div className="print-card-image">
                <div className="document-icon">
                    <span>{documentLabel}</span>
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
                    <span>{[service.pdf && "PDF", service.image && "JPG / PNG"].filter(Boolean).join(" · ")}</span>
                    {service.printMode.map((mode) => (
                        <span key={mode}>{formatPrintMode(mode)}</span>
                    ))}
                    <span>•</span>
                    {service.side.map((side) => (
                        <span key={side}>{formatSide(side)}</span>
                    ))}
                </div>

                <button
                    className="change-price-btn"
                    onClick={() => navigate("/user/printdetails", {
                        state: { shop, service, submissionId: crypto.randomUUID() },
                    })}
                >
                    Print Now
                    <span>→</span>
                </button>
            </div>
        </article>
    )
}

export default UserPrintType
