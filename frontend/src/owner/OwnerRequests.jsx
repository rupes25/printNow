
import Navbar from "../components/Navbar";
import StudentPrintRequest from "../components/StudentPrintRequest";
import { useEffect, useState } from "react";
import {ownerApi} from "../api/axios";
import "../css/ownerCSS/OwnerRequests.css";

const OwnerRequests = () => {
  const [pending, setPending] = useState([]);
  const [active, setActive] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingRequestId, setProcessingRequestId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadRequests = async () => {
      try {
        const [pendingResponse, acceptedResponse, completedResponse] = await Promise.all([
          ownerApi.get("/owner/requests/pending"),
          ownerApi.get("/owner/requests/accepted"),
          ownerApi.get("/owner/requests/completed"),
        ]);
        if (isMounted) {
          setPending(pendingResponse.data?.requests || []);
          setActive(acceptedResponse.data?.requests || []);
          setCompleted(completedResponse.data?.requests || []);
        }
      } catch {
        if (isMounted) setActionError("Unable to load print requests.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadRequests();
    const refreshInterval = window.setInterval(loadRequests, 5000);
    return () => {
      isMounted = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  const acceptRequest = async (requestId) => {
    setProcessingRequestId(requestId);
    setActionError("");
    try {
      const response = await ownerApi.patch(`/owner/requests/${requestId}/accept`);
      updateFromResponse(response.data.request);
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to accept request.");
    } finally {
      setProcessingRequestId(null);
    }
  };

  const completeRequest = async (requestId) => {
    setProcessingRequestId(requestId);
    setActionError("");
    try {
      const response = await ownerApi.patch(`/owner/requests/${requestId}/complete`);
      updateFromResponse(response.data.request);
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to complete request.");
    } finally {
      setProcessingRequestId(null);
    }
  };

  const updateFromResponse = (request) => {
    setPending((current) => current.filter((item) => item._id !== request._id));
    setActive((current) => current.filter((item) => item._id !== request._id));
    setCompleted((current) => current.filter((item) => item._id !== request._id));
    if (request.status === "ACCEPTED") setActive((current) => [request, ...current]);
    if (request.status === "COMPLETED") setCompleted((current) => [request, ...current]);
  };
  return (
    <div className="owner-requests-page">
      <Navbar />

      <main className="requests-main">
        <section className="requests-hero">
          <div>
            <span className="requests-eyebrow">REQUEST CENTER</span>

            <h1>
              Manage your
              <span> print requests.</span>
            </h1>

            <p>
              Review incoming orders, track approved jobs, and keep completed
              requests organized in one place.
            </p>
          </div>

          <div className="request-summary">
            <div>
              <strong>03</strong>
              <span>Request stages</span>
            </div>

            <div className="summary-divider"></div>

            <div>
              <strong>LIVE</strong>
              <span>Dashboard</span>
            </div>
          </div>
        </section>

        <section className="request-board">
          {actionError && <p className="request-action-error">{actionError}</p>}
          {/* PENDING */}

          <div className="request-column pending-column">
            <div className="column-header">
              <div className="column-heading">
                <div className="column-icon pending-icon">!</div>

                <div>
                  <span>PENDING</span>
                  <h2>New Requests</h2>
                </div>
              </div>

              <span className="column-count">{pending.length}</span>
            </div>

            <p className="column-description">
              Requests waiting for your approval.
            </p>

            <div className="column-scroll">
              <div className="column-list">
                {isLoading ? <p>Loading requests...</p> : pending.length === 0 ? <p>No pending requests.</p> : pending.map((request) => (
                  <StudentPrintRequest key={request._id} request={request} onAccept={acceptRequest} processingRequestId={processingRequestId} />
                ))}
              </div>
            </div>
          </div>

          <div className="request-column completed-column">
            <div className="column-header">
              <div className="column-heading">
                <div className="column-icon completed-icon">✓</div>

                <div>
                  <span>ACCEPTED / COMPLETED</span>
                  <h2>Active and finished</h2>
                </div>
              </div>

              <span className="column-count completed-count">{active.length + completed.length}</span>
            </div>

            <p className="column-description">
              Accepted requests and completed jobs.
            </p>

            <div className="column-scroll">
              <div className="column-list">
                {active.map((request) => <StudentPrintRequest key={request._id} request={request} onComplete={completeRequest} processingRequestId={processingRequestId} />)}
                {completed.map((request) => <StudentPrintRequest key={request._id} request={request} />)}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default OwnerRequests;
