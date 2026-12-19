import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import toast from "react-hot-toast";
import { userApi, warn } from "../api/axios";
import "../css/componentCSS/UserPrintDetails.css";

const UserPrintDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedShop = location.state?.shop;
  const selectedService = location.state?.service;
  const [documentName, setDocumentName] = useState("");
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState(0);
  const [copies, setCopies] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [printMode, setPrintMode] = useState(selectedService?.printMode?.[0]);
  const [side, setSide] = useState(selectedService?.side?.[0]);
  const { user } = useAuth();

  if (!selectedShop?._id || !selectedService?._id || !location.state.submissionId) {
    return <Navigate to="/user/home" replace />;
  }

  const formats = [selectedService.pdf && ".pdf", selectedService.image && ".jpg,.jpeg,.png"].filter(Boolean).join(",");
  const total = Math.round(selectedService.price * 100) * pages * Number(copies) / 100;

  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    setPages(0);
    setFiles([]);
    setError("");
    if (!selectedFiles.length) return;
    if (selectedFiles.length > 10 || selectedFiles.reduce((sum, file) => sum + file.size, 0) > 25 * 1048576
        || selectedFiles.some((file) => !file.size || file.size > 10 * 1048576
          || !formats.split(",").some((format) => file.name.toLowerCase().endsWith(format)))) {
      e.target.value = "";
      const message = "Check the file formats and limits. Choose up to 10 files, 10 MB each and 25 MB total.";
      setError(message);
      warn(message);
      return;
    }

    const data = new FormData();
    data.append("shopId", selectedShop._id);
    data.append("serviceId", selectedService._id);
    selectedFiles.forEach((file) => data.append("files", file));
    setChecking(true);
    const loading = toast.loading("Checking files and counting pages…", { id: "files" });
    try {
      const response = await userApi.post("/user/print-pages", data);
      setPages(response.data.pages);
      setFiles(selectedFiles);
      toast("Files checked. Review your total before submitting.", { id: loading });
    } catch (err) {
      setError(err.userMessage || "Unable to check files.");
      e.target.value = "";
      toast.dismiss(loading);
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || checking) return;
    if (!files.length || !pages || !documentName.trim()) {
      const message = "Enter a document name and select valid files.";
      setError(message);
      warn(message);
      return;
    }

    const data = new FormData();
    files.forEach((file) => data.append("files", file));
    const request = {
      submissionId: location.state.submissionId,
      shopId: selectedShop._id,
      serviceId: selectedService._id,
      price: selectedService.price,
      documentName: documentName.trim(),
      printSettings: { pages, copies: Number(copies), printMode, side },
    };
    data.append("request", new Blob([JSON.stringify(request)], { type: "application/json" }));
    setIsSubmitting(true);
    setError("");
    toast.dismiss("files");
    const loading = toast.loading("Uploading files and submitting request…");
    try {
      await userApi.post("/user/print-request", data, { timeout: 180000 });
      toast.success("Files uploaded and print request submitted.");
      navigate("/user/home", { replace: true });
    } catch (err) {
      setError(err.userMessage || "Failed to submit print request.");
    } finally {
      toast.dismiss(loading);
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
          <span>TOTAL</span>
          <strong>₹{total.toFixed(2)}</strong>
        </div>
      </div>

      <div className="print-details-divider"></div>

      <form onSubmit={handleSubmit}>

        <div className="user-info-row">
          <div className="form-group">
            <label htmlFor="mode">Print mode</label>
            <select id="mode" value={printMode} onChange={(e) => setPrintMode(e.target.value)}>
              {selectedService.printMode.map((mode) => <option key={mode} value={mode}>{mode === "color" ? "Color" : "Black & White"}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="side">Printing side</label>
            <select id="side" value={side} onChange={(e) => setSide(e.target.value)}>
              {selectedService.side.map((item) => <option key={item} value={item}>{item === "double" ? "Double Side" : "Single Side"}</option>)}
            </select>
          </div>
        </div>
        {/* USER INFORMATION */}
        <div className="user-info-row">

          <div className="user-info-item">
            <span className="info-label">USERNAME</span>
            <strong>{user.username}</strong>
          </div>

          <div className="user-info-item">
            <span className="info-label">PHONE NUMBER</span>
            <strong>{user.phoneNo}</strong>
          </div>

        </div>

        <div className="user-info-row">
          <div className="form-group">
            <label htmlFor="pages">Pages</label>
            <input id="pages" type="number" value={pages} readOnly />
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
            id="docName" maxLength={255}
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
            Up to 10 files, 10 MB each and 25 MB total. Pages are counted on selection.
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
                {formats}
              </span>
            </div>

            {/* <span className="browse-text">
              Browse
            </span> */}

            <input
              id="upload"
              type="file"
              accept={formats}
              disabled={checking || isSubmitting}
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
            {selectedShop.name} · {selectedService.printName} · {printMode} · {side} side<br />
            ₹{selectedService.price} × {pages} pages × {copies} copies = ₹{total.toFixed(2)}
          </p>
        </div>

        {error && <p className="request-form-error">{error}</p>}

        {/* SUBMIT */}
        <button
          type="submit"
          className="submit-print-request"
          disabled={isSubmitting || checking}
        >
          {isSubmitting ? "Submitting..." : "Submit print request"}
          <span>→</span>
        </button>

      </form>
    </section>
  );
};

export default UserPrintDetails;