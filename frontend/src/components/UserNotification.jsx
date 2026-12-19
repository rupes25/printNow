
import "../css/componentCSS/UserNotification.css";

const UserNotification = ({ request }) => {
  const statusLabel = request.status.toLowerCase();
  const message = {
    PENDING: "Your print request is waiting for shop approval.",
    ACCEPTED: "The shop owner accepted your print request.",
    REJECTED: "The shop declined your print request.",
    COMPLETED: "Your printing request has been completed.",
  }[request.status] || "Your print request status was updated.";

  return (
    <article className="user-notification">
      <div className="notification-header">
        <div className="notification-icon">P</div>

        <div>
          <span className="notification-label">PRINT REQUEST</span>
          <h3>{request.documentName}</h3>
        </div>

        <span className={`notification-status ${statusLabel}`}>
          {request.status}
        </span>
      </div>

      <div className="notification-details">
        <div>
          <span>SHOP</span>
          <strong>{request.shop?.name || "Shop"}</strong>
        </div>

        <div>
          <span>PRICE</span>
          <strong>₹{request.totalPrice.toFixed(2)}</strong>
        </div>
      </div>

      <div className="notification-message">
        {message}
        <details>
          <summary>Request details</summary>
          <p>{request.serviceName} · {request.pages} pages × {request.copies} copies</p>
          <p>{request.printMode} · {request.side} side</p>
          {request.files.map((file, index) => <p key={index}>{file.name}</p>)}
        </details>
      </div>
    </article>
  );
};

export default UserNotification;
