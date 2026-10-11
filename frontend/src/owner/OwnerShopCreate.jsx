import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {ownerApi} from "../api/axios";
import "../css/ownerCSS/OwnerShopCreate.css";

const OwnerShopCreate = () => {
  const navigate = useNavigate();

  const [name, setname] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState("");
  const [review, setReview] = useState("");
  const [status, setStatus] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      alert("Please choose a shop image");
      return;
    }

    try {
      setIsSubmitting(true);
      const imageData = new FormData();
      imageData.append("file", imageFile);
      const uploadResponse = await ownerApi.post("/images/upload", imageData);

      const response = await ownerApi.post("/owner/shop/register", {
        name,
        imageUrl: uploadResponse.data.imageUrl,
        description,
        rating: Number(rating),
        review: Number(review),
        status,
      });

      alert("Shop registered successfully");
      console.log(response);
      navigate('/owner/services', { state: { shopId: response.data.shop?._id } })

      setname("");
      setDescription("");
      setRating("");
      setReview("");
      setStatus("");
      setImageFile(null);
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong");
      console.log(err);
    } finally {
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
            Create your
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
              <span>NEW SHOP</span>
              <h2>Shop information</h2>
            </div>

            <div className="form-status">
              <span></span>
              Ready to create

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
                  {imageFile?.name || "Upload a clear image of your printing shop"}
                </span>
              </div>

              <label className="upload-button">
                Choose image
                <input
                  id="shopImage"
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleImageChange}
                />
              </label>
            </div>

            <div className="form-divider"></div>

            <div className="form-group">
              <label htmlFor="shopName">Shop name</label>

              <input
                id="shopName"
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
                minLength={20}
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
                id="review"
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
              {isSubmitting ? "Uploading image..." : "Create shop"}
              <span>→</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default OwnerShopCreate;
