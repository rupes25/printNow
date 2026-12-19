import toast from "react-hot-toast";
import { ownerApi } from "../api/axios";
import "../css/componentCSS/StudentPrintRequest.css";

const StudentPrintRequest = ({ request, onUpdate, processingRequestId }) => {
  const isPending = request.status === "PENDING";
  const isAccepted = request.status === "ACCEPTED";
  const download = async (file) => {
    const loading = toast.loading("Downloading document…", { id: file.fileId });
    try {
      const { data } = await ownerApi.get("/owner/requests/" + request._id + "/files/" + file.fileId, { responseType: "blob" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(data);
      link.download = file.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (err) {
      if (!err.userMessage) toast.error("Unable to download this file.");
    } finally {
      toast.dismiss(loading);
    }
  };
  const studentName = request.user?.name || request.user?.username || "User";

  return (
    <article className="print-request-card">
      <div className="request-header">
        <div className="student-avatar">{studentName.charAt(0).toUpperCase()}</div>

        <div>
          <h3>{studentName}</h3>
          <span>{request.shop.name} · @{request.user.username}</span>
        </div>

        <span className="request-status">{request.status}</span>
      </div>

      <div className="request-details">
        <div className="request-detail">
          <span>DOCUMENT</span>
          <strong>{request.documentName}</strong>
        </div>

        <div className="request-detail">
          <span>TOTAL PRICE</span>
          <strong>₹{request.totalPrice.toFixed(2)}</strong>
        </div>
      </div>

      <p>{request.serviceName} · {request.pages} pages × {request.copies} copies · {request.printMode} · {request.side} side</p>
      {request.files.map((file, index) => file.fileId ? (
        <button className="file-download" key={file.fileId} onClick={() => download(file)}>Download {file.name}</button>
      ) : <p key={index}>{file.name} (file unavailable)</p>)}
      <div className="request-footer">
        {isPending && (
          <button className="reject-btn" disabled={!!processingRequestId} onClick={() => onUpdate(request._id, "reject")}>
            Reject
          </button>
        )}
        {(isPending || isAccepted) && (
          <button className="approve-btn" disabled={!!processingRequestId}
            onClick={() => onUpdate(request._id, isPending ? "accept" : "complete")}>
            {processingRequestId === request._id ? "Saving..." : isPending ? "Accept" : "Complete"}
            <span>→</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default StudentPrintRequest;
