import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ownerApi, warn } from "../api/axios";
import { useLocation, useNavigate } from "react-router-dom";
import "../css/ownerCSS/OwnerShopCreate.css";

const OwnerShopCreate = () => {
  const navigate = useNavigate();
  const shop = useLocation().state?.shop;

  const [name, setname] = useState(shop?.name ?? "");
  const [description, setDescription] = useState(shop?.description ?? "");
  const [rating, setRating] = useState(shop?.rating ?? "");
  const [review, setReview] = useState(shop?.review ?? "");
  const [status, setStatus] = useState(shop?.status ?? "");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(shop?.image ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && (!["image/jpeg", "image/png"].includes(file.type) || file.size > 10485760 || !file.size)) {
      e.target.value = "";
      setImageFile(null);
      setImagePreview(shop?.image || "");
      warn("Choose a JPG or PNG image up to 10 MB.");
      return;
    }
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : shop?.image || "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;
    if (!imageFile && !shop?.image) return warn("Please choose a shop image.");
    if (name.trim().length < 3 || description.trim().length < 10) return warn("Check the shop name and description.");

    const loading = toast.loading(imageFile ? "Uploading shop image…" : "Saving shop…");
    try {
      setIsSubmitting(true);
      let imageUrl = shop?.image;
      if (imageFile) {
        const imageData = new FormData();
        imageData.append("file", imageFile);
        const upload = await ownerApi.post("/images/upload", imageData);
        imageUrl = upload.data.imageUrl;
        toast.loading("Image uploaded. Saving shop…", { id: loading });
      }
      const details = { name, imageUrl, description, rating: Number(rating), review: Number(review), status };
      const response = shop
        ? await ownerApi.put("/owner/shop/" + shop._id, details)
        : await ownerApi.post("/owner/shop/register", details);

      const shopId = response.data.shop._id;
      toast.success(shop ? "Shop updated." : "Shop registered successfully.");
      if (shop) navigate("/owner/pricing?shopId=" + shopId);
      else navigate("/owner/services", { state: { shopId } });
    } catch (err) {
      if (!err.userMessage) toast.error("Unable to save shop.");
    } finally {
      toast.dismiss(loading);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="shop-create-page">
      <header className="shop-create-header">
        <button
          className="back-button"
          onClick={() => navigate("/owner")}
        >
          ←
        </button>

        <div className="app-logo">
          Print<span>NOW</span>
        </div>
      </header>

      <main className="shop-create-main">
        <section className="shop-create-intro">
          <span className="intro-label">SHOP MANAGEMENT</span>

          <h1>
            {shop ? "Update your" : "Create your"}
            <span> printing shop.</span>
          </h1>

          <p>
            Add your shop details and make it ready for customers to discover
            and send print requests.
          </p>

          <div className="intro-points">
            <div>
              <span>01</span>
              <p>Set your shop identity</p>
            </div>

            <div>
              <span>02</span>
              <p>Add customer-facing details</p>
            </div>

            <div>
              <span>03</span>
              <p>Start accepting requests</p>
            </div>
          </div>
        </section>

        <section className="shop-form-card">
          <div className="form-card-header">
            <div>
              <span>{shop ? "EDIT SHOP" : "NEW SHOP"}</span>
              <h2>Shop information</h2>
            </div>

            <div className="form-status">
              <span></span>
              Ready to save

            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="image-upload">
              {imagePreview ? (
                <img className="upload-preview" src={imagePreview} alt="Shop preview" />
              ) : (
                <div className="upload-icon">↑</div>
              )}

              <div className="upload-content">
                <strong>Shop image</strong>
                <span>
                  {imageFile?.name || "Choose a JPG or PNG up to 10 MB."}
                </span>
              </div>

              <label className="upload-button">
                Choose image
                <input
                  id="shopImage"
                  name="shopImage"
                  type="file"
                  accept="image/jpeg,image/png"
                  aria-required={!shop?.image}
                  disabled={isSubmitting}
                  onChange={handleImageChange}
                />
              </label>
            </div>

            <div className="form-divider"></div>

            <div className="form-group">
              <label htmlFor="shopName">Shop name</label>

              <input
                id="shopName" minLength={3} maxLength={30}
                type="text"
                placeholder="e.g. Campus Print Hub"
                required
                value={name}
                onChange={(e) => setname(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>

              <textarea
                id="description"
                placeholder="Tell customers what makes your shop useful..."
                required
                minLength={10} maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status">Shop status</label>

                <select
                  id="status"
                  required
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">Select status</option>
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="rating">Rating</label>

                <div className="input-with-symbol">
                  <input
                    id="rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    placeholder="4.5"
                    required
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                  />
                  <span>★</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="review">Number of reviews</label>

              <input
                id="review" max="1000"
                type="number"
                min="0"
                placeholder="120"
                required
                value={review}
                onChange={(e) => setReview(e.target.value)}
              />
            </div>

            <div className="form-note">
              <span>i</span>
              Make sure your shop information is accurate. Customers will see
              these details while choosing a printing shop.
            </div>

            <button type="submit" className="create-shop-button" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : shop ? "Update shop" : "Create shop"}
              <span>→</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default OwnerShopCreate;
