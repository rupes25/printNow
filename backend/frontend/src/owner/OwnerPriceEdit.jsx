import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadService = async () => {
            try {
                const shopResponse = await ownerApi.get("/owner/shop/getshop");
                const ownerShop = shopResponse.data?.shops?.[0];

                if (!ownerShop) {
                    throw new Error("No shop created yet.");
                }

                const servicesResponse = await ownerApi.get(`/owner/shop/${ownerShop._id}/services`);
                const selectedService = servicesResponse.data?.data?.find(
                    (item) => item._id === serviceId
                );

                if (!selectedService) {
                    throw new Error("Service not found.");
                }

                if (isMounted) {
                    setService(selectedService);
                    setPrice(String(selectedService.price));
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.response?.data?.message || err.message || "Unable to load service.");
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
        const parsedPrice = Number(price);

        if (price === "" || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
            setError("Enter a valid non-negative price.");
            return;
        }

        setIsUpdating(true);
        setError("");

        try {
            const response = await ownerApi.put(`/owner/shop/service/${serviceId}/price`, {
                price: parsedPrice,
            });
            setService(response.data.data);
            setPrice(String(response.data.data.price));
            setMessage("Price updated successfully.");
            window.setTimeout(() => navigate("/owner/pricing"), 700);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update price.");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="price-zone-page">
            <header className="price-zone-header">
                <button className="zone-back-button" onClick={() => navigate("/owner/pricing")}>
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
                    {message && <p className="pricing-success">{message}</p>}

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
                                        step="0.01"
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