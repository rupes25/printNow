import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {ownerApi} from "../api/axios";
import "../css/ownerCSS/OwnerPriceZone.css";
import "../css/componentCSS/PriceForm.css";

const OwnerPriceEdit = () => {
    const { serviceId } = useParams();
    const navigate = useNavigate();
    const [service, setService] = useState(null);
    const [price, setPrice] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadService = async () => {
            try {
                const response = await ownerApi.get("/owner/shop/service/" + encodeURIComponent(serviceId));
                const selectedService = response.data.data;
                if (!selectedService) {
                    throw new Error("Service not found.");
                }

                if (isMounted) {
                    setService(selectedService);
                    setPrice(String(selectedService.price));
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.userMessage || "Unable to load service.");
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        loadService();

        return () => {
            isMounted = false;
        };
    }, [serviceId]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (isUpdating) return;
        const parsedPrice = Number(price);

        if (price === "" || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
            setError("Enter a valid non-negative price.");
            return;
        }

        setIsUpdating(true);
        setError("");

        try {
            const response = await ownerApi.put(`/owner/shop/service/${encodeURIComponent(serviceId)}/price`, {
                price: parsedPrice,
            });
            setService(response.data.data);
            setPrice(String(response.data.data.price));
            toast.success("Price updated successfully.");
            navigate("/owner/pricing?shopId=" + service.shopId);
        } catch (err) {
            setError(err.userMessage || "Unable to update price.");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="price-zone-page">
            <header className="price-zone-header">
                <button className="zone-back-button" onClick={() => navigate(service ? "/owner/pricing?shopId=" + service.shopId : "/owner/pricing")}>
                    ←
                </button>
                <div className="app-logo">Print<span>NOW</span></div>
            </header>

            <main className="price-zone-main">
                <section className="price-editor-section">
                    <div className="editor-heading">
                        <div>
                            <span>PRINTNOW PRICING</span>
                            <h2>Update service price</h2>
                        </div>
                    </div>

                    {isLoading && <p className="pricing-status">Loading service...</p>}
                    {error && <p className="pricing-error">{error}</p>}

                    {!isLoading && service && (
                        <form className="price-form" onSubmit={handleSubmit}>
                            <div className="price-header">
                                <span className="price-label">SERVICE PRICE</span>
                                <h2>{service.printName}</h2>
                                <p>{service.description}</p>
                            </div>

                            <div className="price-row">
                                <div className="print-type">
                                    <div className="print-icon">₹</div>
                                    <div>
                                        <strong>Current price</strong>
                                        <small>₹{service.price} per page/image</small>
                                    </div>
                                </div>

                                <label className="new-price" htmlFor="new-price">
                                    <span>₹</span>
                                    <input
                                        id="new-price"
                                        type="number"
                                        min="0"
                                        step="0.01" max="99999999.99"
                                        value={price}
                                        onChange={(event) => setPrice(event.target.value)}
                                        disabled={isUpdating}
                                        required
                                    />
                                </label>
                            </div>

                            <button className="save-price-btn" type="submit" disabled={isUpdating}>
                                {isUpdating ? "Updating..." : "Update Price"}
                                <span>→</span>
                            </button>
                        </form>
                    )}
                </section>
            </main>
        </div>
    );
};

export default OwnerPriceEdit;