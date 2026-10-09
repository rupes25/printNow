import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {userApi} from "../api/axios";
import "../css/componentCSS/UserPrintDetails.css";

const UserPrintDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedShop = location.state?.shop;
  const selectedService = location.state?.service;
  const [documentName, setDocumentName] = useState("");
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState(1);
  const [copies, setCopies] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedShop?._id || !selectedService?._id) {
      setError("Select a shop and printing service before submitting.");
      return;
    }

    if (files.length === 0) {
      setError("Select at least one file.");
      return;
    }

    setIsSubmitting(true);

    try {
      await userApi.post("/user/print-request", {
        shopId: selectedShop._id,
        serviceId: selectedService._id,
        documentName: documentName.trim(),
        files: files.map((file) => ({
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
        })),
        printSettings: {
          pages: Number(pages),
          copies: Number(copies),
          printMode: selectedService.printMode?.[0],
          side: selectedService.side?.[0],
        },
      });
      setSuccess("Print request submitted. Waiting for shop approval.");
      window.setTimeout(() => navigate("/user"), 700);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit print request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="print-details-card">

      {/* HEADER */}
      <div className="print-details-header">
        <div>
          <span className="print-details-label">PRINT REQUEST</span>

          <h2>Document details</h2>

          <p>
            Add your document information and upload the files you want
            to print.
          </p>
        </div>

        <div className="request-number">
          <span>REQUEST</span>
          <strong>#01</strong>
        </div>
      </div>

      <div className="print-details-divider"></div>

      <form onSubmit={handleSubmit}>

        {/* USER INFORMATION */}
        <div className="user-info-row">

          <div className="user-info-item">
            <span className="info-label">USERNAME</span>
            <strong>{selectedShop?.name || "Selected shop"}</strong>
          </div>

          <div className="user-info-item">
            <span className="info-label">PHONE NUMBER</span>
            <strong>{selectedService?.printName || "Select a service"}</strong>
          </div>

        </div>

        <div className="user-info-row">
          <div className="form-group">
            <label htmlFor="pages">Pages</label>
            <input id="pages" type="number" min="1" value={pages} onChange={(e) => setPages(e.target.value)} required />
          </div>
          <div className="form-group">
            <label htmlFor="copies">Copies</label>
            <input id="copies" type="number" min="1" value={copies} onChange={(e) => setCopies(e.target.value)} required />
          </div>
        </div>

        {/* DOCUMENT NAME */}
        <div className="form-group">
          <label htmlFor="docName">
            Document name
          </label>

          <span className="field-hint">
            Give your print request a recognizable name.
          </span>

          <input
            id="docName"
            type="text"
            value={documentName}
            onChange={(e) => setDocumentName(e.target.value)}
            placeholder="e.g. DBMS Assignment"
            required
          />
        </div>

        {/* FILE UPLOAD */}
        <div className="form-group">

          <label htmlFor="upload">
            Upload files
          </label>

          <span className="field-hint">
            You can select multiple PDF or image files.
          </span>

          <label
            htmlFor="upload"
            className="file-upload-box"
          >
            <div className="upload-symbol">
              ↑
            </div>

            <div className="upload-text">
              <strong>
                Choose your files
              </strong>

              <span>
                PDF, JPG, PNG and other supported files
              </span>
            </div>

            {/* <span className="browse-text">
              Browse
            </span> */}

            <input
              id="upload"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              onChange={handleFileChange}
            />
          </label>

        </div>

        {/* SELECTED FILES */}
        {files.length > 0 && (
          <div className="selected-files">

            <div className="selected-files-heading">
              <span>SELECTED FILES</span>
              <strong>{files.length}</strong>
            </div>

            <div className="file-list">
              {files.map((file, index) => (
                <div
                  className="file-item"
                  key={`${file.name}-${index}`}
                >
                  <div className="file-icon">
                    {file.name.toLowerCase().endsWith(".pdf")
                      ? "PDF"
                      : "IMG"}
                  </div>

                  <div className="file-info">
                    <strong>{file.name}</strong>

                    <span>
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* NOTE */}
        <div className="print-details-note">
          <span>i</span>

          <p>
            Make sure you upload the correct documents before submitting
            your print request.
          </p>
        </div>

        {error && <p className="request-form-error">{error}</p>}
        {success && <p className="request-form-success">{success}</p>}

        {/* SUBMIT */}
        <button
          type="submit"
          className="submit-print-request"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit print request"}
          <span>→</span>
        </button>

      </form>
    </section>
  );
};

export default UserPrintDetails;