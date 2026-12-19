import { useEffect, useState } from "react";
import OwnerShop from "../components/OwnerShop";
import {userApi} from "../api/axios";
import UserNotification from "../components/UserNotification";

import "../css/userCSS/UserHomepage.css";
import Navbar from "../components/Navbar";

const UserHomepage = () => {
  const [shopError, setShopError] = useState("");
  const [loadingShops, setLoadingShops] = useState(true);
  const [shopDetail, setShopDetail] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    const shopData = async () => {
      try {
        const response = await userApi.get("/user/shops");

        setShopDetail(response.data.shops);
        setShopError("");
      } catch {
        setShopError("Unable to load printing shops.");
      } finally {
        setLoadingShops(false);
      }
    };

    shopData();
    const timer = window.setInterval(shopData, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadRequests = async () => {
      try {
        const response = await userApi.get("/user/print-requests");
        if (isMounted) {
          setRequestError("");
          setRequests(response.data.requests);
        }
      } catch {
        if (isMounted) setRequestError("Unable to load print requests.");
      } finally {
        if (isMounted) setIsLoadingRequests(false);
      }
    };

    loadRequests();
    const refreshInterval = window.setInterval(loadRequests, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  return (
    <div className="user-homepage">
      <Navbar />

      <main className="user-layout">

        {/* LEFT SIDE */}
        <section className="user-content">

          {/* QUOTE / DESCRIPTION */}
          <section className="welcome-card">
            <div className="welcome-content">
              <span className="welcome-label">PRINTNOW</span>

              <h1>
                Print what matters.
                <span> Print it smarter.</span>
              </h1>

              <p>
                Find a nearby printing shop, choose your preferred service,
                and send your document without the usual hassle.
              </p>
            </div>

            <div className="welcome-decoration">
              <div className="paper paper-one"></div>
              <div className="paper paper-two"></div>
              <div className="paper paper-three">
                <span>PRINT</span>
                <strong>NOW</strong>
              </div>
            </div>
          </section>

          {/* SHOPS */}
          <section className="shops-section">

            <div className="shops-heading">
              <div>
                <span className="section-label">AVAILABLE SHOPS</span>
                <h2>Choose a printing shop</h2>
              </div>

              <div className="shop-count">
                <strong>{shopDetail.length}</strong>
                <span>shops</span>
              </div>
            </div>

            <p className="shops-description">
              Select a shop to view its printing options and send your
              document.
            </p>

            <div className="shops-container">
              {loadingShops ? <p>Loading shops...</p> : shopError ? <p>{shopError}</p> : shopDetail.length > 0 ? (
                <div className="shops-grid">
                  {shopDetail.map((shop) => (
                    <OwnerShop
                      key={shop._id}
                      props={shop}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-shops">
                  <span>✦</span>
                  <h3>No printing shops available</h3>
                  <p>
                    Printing shops will appear here once they are registered.
                  </p>
                </div>
              )}
            </div>

          </section>

        </section>

        {/* RIGHT SIDE — TASK STATUS */}
        <aside className="task-sidebar">

          <div className="task-sidebar-header">
            <div>
              <span className="section-label">ACTIVITY</span>
              <h2>Task status</h2>
            </div>

            <span className="live-indicator">
              <span></span>
              {requestError ? "Offline" : "Live"}
            </span>
          </div>

          <p className="task-description">
            Track your printing requests and their current status.
          </p>

          <div className="task-scroll">
            <div className="task-list">

              {isLoadingRequests ? (
                <p className="task-state">Loading requests...</p>
              ) : requestError ? (
                <p className="task-state">{requestError}</p>
              ) : requests.length > 0 ? (
                requests.map((request) => (
                  <UserNotification key={request._id} request={request} />
                ))
              ) : (
                <p className="task-state">No print requests yet.</p>
              )}

            </div>
          </div>

        </aside>

      </main>
    </div>
  );
};

export default UserHomepage;