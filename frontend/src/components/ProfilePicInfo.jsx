
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import "../css/componentCSS/ProfilePicInfo.css";

const ProfilePicInfo = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [busy, setBusy] = useState(false);
  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } catch {
      setBusy(false);
    }
  };

  return (
    <div className="profile-menu">
      <div className="profile-header">
        <div className="profile-large-avatar">{user?.username.charAt(0)}</div>

        <div>
          <h4>{user.name}</h4>
          <p>{user?.username || "PrintNOW account"}</p>
        </div>
      </div>

      <div className="profile-details">
        <div className="profile-detail">
          <span>Email</span>
          <strong>{user?.email || "-"}</strong>
        </div>

        <div className="profile-detail">
          <span>Role</span>
          <strong className="role-badge">{user?.role || "-"}</strong>
        </div>
      </div>

      <div className="profile-divider"></div>

      <button className="logout-btn" disabled={busy} onClick={handleLogout}>
        <span className="logout-icon">↪</span>
        Logout
      </button>
    </div>
  );
};

export default ProfilePicInfo;
