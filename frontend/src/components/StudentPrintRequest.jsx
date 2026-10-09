import "../css/componentCSS/StudentPrintRequest.css";

const StudentPrintRequest = ({ request, onAccept, onComplete, processingRequestId }) => {
  const isPending = request.status === "PENDING";
  const isAccepted = request.status === "ACCEPTED";
  const studentName = request.user?.name || request.user?.username || "User";

  return (
    <article className="print-request-card">
      <div className="request-header">
        <div className="student-avatar">{studentName.charAt(0).toUpperCase()}</div>

        <div>
          <h3>{studentName}</h3>
          <span>Print request</span>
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
          <strong>₹{request.totalPrice}</strong>
        </div>
      </div>

      <div className="request-footer">
        {isPending && (
          <button className="approve-btn" onClick={() => onAccept(request._id)} disabled={processingRequestId === request._id}>
            {processingRequestId === request._id ? "Accepting..." : "Accept"}
            <span>→</span>
          </button>
        )}

        {isAccepted && (
          <button className="approve-btn" onClick={() => onComplete(request._id)} disabled={processingRequestId === request._id}>
            {processingRequestId === request._id ? "Completing..." : "Complete"}
            <span>→</span>
          </button>
        )}

        {!isPending && !isAccepted && <span className="request-status">Completed</span>}
      </div>
    </article>
  );
};

export default StudentPrintRequest;
