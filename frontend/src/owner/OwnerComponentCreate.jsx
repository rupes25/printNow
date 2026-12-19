import { useState } from "react";
import toast from "react-hot-toast";
import { ownerApi, warn } from "../api/axios";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import "../css/ownerCSS/OwnerComponentCreate.css";

const OwnerComponentCreate = () => {

    const { state } = useLocation();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const service = state?.service;
    const [formData, setFormData] = useState(service || {
        pdf: true,
        image: true,
        available: true,
        printName: "",
        description: "",
        price: "",
        printMode: [],
        side: [],
    });

    if (!state?.shopId) return <Navigate to="/owner/pricing" replace />;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleMultiSelect = (field, value) => {
        setFormData((prev) => {
            const exists = prev[field].includes(value);

            return {
                ...prev,
                [field]: exists
                    ? prev[field].filter((item) => item !== value)
                    : [...prev[field], value],
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isSubmitting) return;
        if (!formData.printMode.length) return warn("Select at least one print mode.");
        if (!formData.side.length) return warn("Select at least one printing side.");
        if (!formData.pdf && !formData.image) return warn("Select a file format.");
        if (!formData.printName.trim() || !formData.description.trim()) return warn("Enter the service name and description.");

        const printData = {
            printName: formData.printName.trim(),
            description: formData.description.trim(),
            price: Number(formData.price),
            printMode: formData.printMode,
            side: formData.side,
            pdf: formData.pdf,
            image: formData.image,
            available: formData.available,
            shopId: state.shopId,
        };

        setIsSubmitting(true);
        try {
            if (service) await ownerApi.put("/owner/shop/service/" + service._id, printData);
            else await ownerApi.post("/owner/shop/service", printData);
            toast.success(service ? "Service updated." : "Service created successfully.");
            navigate("/owner/pricing?shopId=" + state.shopId);
        } catch (err) {
            if (!err.userMessage) toast.error("Unable to save service.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="component-create-card">

            {/* HEADER */}
            <div className="component-create-header">
                <div>
                    <span className="component-eyebrow">
                        PRINT SERVICE
                    </span>

                    <h2>{service ? "Update printing option" : "Create printing option"}</h2>

                    <p>
                        Add your service details and select all facilities
                        available at your shop.
                    </p>
                </div>

                <button className="component-header-mark" aria-label="Back to shop"
                    onClick={() => navigate("/owner/pricing?shopId=" + state.shopId)}>←</button>
            </div>

            <div className="component-divider"></div>

            <form onSubmit={handleSubmit}>

                {/* SERVICE DETAILS */}
                <div className="form-section-heading">
                    <span>01</span>

                    <div>
                        <strong>Service details</strong>
                        <small>Basic information about your service</small>
                    </div>
                </div>

                <div className="component-field">
                    <label htmlFor="printName">
                        Print type <b>*</b>
                    </label>

                    <input
                        id="printName"
                        name="printName"
                        type="text"
                        value={formData.printName}
                        onChange={handleChange}
                        placeholder="e.g. Document Printing"
                        maxLength={60}
                        required
                    />
                </div>

                <div className="component-field">
                    <label htmlFor="description">
                        Description <b>*</b>
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="e.g. Fast and high quality document printing"
                        rows={2}
                        maxLength={200}
                        required
                    />
                </div>

                <div className="component-field">
                    <label htmlFor="price">
                        Price per page or image <b>*</b>
                    </label>

                    <div className="price-input">
                        <span>₹</span>

                        <input
                            id="price"
                            name="price"
                            type="number"
                            value={formData.price}
                            onChange={handleChange}
                            placeholder="2"
                            min="0"
                            step="0.01" max="99999999.99"
                            required
                        />

                        <small>/ page</small>
                    </div>
                </div>

                {/* FACILITIES */}
                <div className="form-section-heading facilities-heading">
                    <span>02</span>

                    <div>
                        <strong>Available facilities</strong>
                        <small>Select all facilities your shop provides</small>
                    </div>
                </div>

                <div className="component-field">
                    <label>File formats and availability</label>
                    <div className="service-options">
                        {["pdf", "image", "available"].map((field) => (
                            <label key={field}>
                                <input type="checkbox" checked={formData[field]}
                                    onChange={() => setFormData({ ...formData, [field]: !formData[field] })} />
                                {{ pdf: "PDF", image: "JPG / PNG", available: "Available" }[field]}
                            </label>
                        ))}
                    </div>
                </div>

                {/* PRINT MODE */}
                <div className="component-field">
                    <label>
                        Print mode <b>*</b>
                    </label>

                    <div className="facility-grid">

                        <label
                            className={`facility-card ${formData.printMode.includes("black-white")
                                ? "selected"
                                : ""
                                }`}
                        >
                            <input
                                type="checkbox"
                                checked={formData.printMode.includes("black-white")}
                                onChange={() =>
                                    handleMultiSelect(
                                        "printMode",
                                        "black-white"
                                    )
                                }
                            />

                            <div className="facility-icon">
                                B/W
                            </div>

                            <div className="facility-text">
                                <strong>Black & White</strong>
                                <span>Standard printing</span>
                            </div>

                            <div className="facility-check">
                                ✓
                            </div>
                        </label>

                        <label
                            className={`facility-card ${formData.printMode.includes("color")
                                ? "selected"
                                : ""
                                }`}
                        >
                            <input
                                type="checkbox"
                                checked={formData.printMode.includes("color")}
                                onChange={() =>
                                    handleMultiSelect(
                                        "printMode",
                                        "color"
                                    )
                                }
                            />

                            <div className="facility-icon color">
                                CLR
                            </div>

                            <div className="facility-text">
                                <strong>Color</strong>
                                <span>Full color printing</span>
                            </div>

                            <div className="facility-check">
                                ✓
                            </div>
                        </label>

                    </div>
                </div>

                {/* PRINT SIDE */}
                <div className="component-field">
                    <label>
                        Printing side <b>*</b>
                    </label>

                    <div className="facility-grid">

                        <label
                            className={`facility-card ${formData.side.includes("single")
                                ? "selected"
                                : ""
                                }`}
                        >
                            <input
                                type="checkbox"
                                checked={formData.side.includes("single")}
                                onChange={() =>
                                    handleMultiSelect(
                                        "side",
                                        "single"
                                    )
                                }
                            />

                            <div className="side-icon">
                                <span>1</span>
                            </div>

                            <div className="facility-text">
                                <strong>Single Side</strong>
                                <span>One-sided printing</span>
                            </div>

                            <div className="facility-check">
                                ✓
                            </div>
                        </label>

                        <label
                            className={`facility-card ${formData.side.includes("double")
                                ? "selected"
                                : ""
                                }`}
                        >
                            <input
                                type="checkbox"
                                checked={formData.side.includes("double")}
                                onChange={() =>
                                    handleMultiSelect(
                                        "side",
                                        "double"
                                    )
                                }
                            />

                            <div className="side-icon double">
                                <span>1</span>
                                <span>2</span>
                            </div>

                            <div className="facility-text">
                                <strong>Double Side</strong>
                                <span>Two-sided printing</span>
                            </div>

                            <div className="facility-check">
                                ✓
                            </div>
                        </label>

                    </div>
                </div>

                {/* SELECTED OPTIONS */}
                <div className="selected-summary">
                    <div className="summary-title">
                        <span>SELECTED FACILITIES</span>

                        <strong>
                            {formData.printMode.length + formData.side.length}
                        </strong>
                    </div>

                    <div className="summary-list">

                        {formData.printMode.map((mode) => (
                            <span key={mode}>
                                {mode === "color"
                                    ? "Color"
                                    : "Black & White"}
                            </span>
                        ))}

                        {formData.side.map((item) => (
                            <span key={item}>
                                {item === "single"
                                    ? "Single Side"
                                    : "Double Side"}
                            </span>
                        ))}

                        {formData.printMode.length === 0 &&
                            formData.side.length === 0 && (
                                <small>
                                    Select facilities above
                                </small>
                            )}

                    </div>
                </div>

                {/* INFO */}
                <div className="component-note">
                    <span>i</span>

                    <p>
                        Customers will see these facilities when they choose
                        your printing service.
                    </p>
                </div>

                {/* SUBMIT */}
                <button
                    type="submit"
                    className="create-component-btn" disabled={isSubmitting}
                >
                    {service ? "Update printing option" : "Create printing option"}
                    <span>→</span>
                </button>

            </form>
        </section>
    );
};

export default OwnerComponentCreate;