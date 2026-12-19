import { useAuth } from "../auth/useAuth";
import { Link } from "react-router-dom";
import { useState } from "react";
import ProfilePicInfo from "./ProfilePicInfo";
import "../css/componentCSS/Navbar.css";

const Navbar = () => {
  const { user } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  return (
    <nav className="app-navbar">
      <Link className="app-logo" to={"/" + user.role + "/home"}>
        Print<span>NOW</span>
      </Link>

      <div className="profile-wrapper">
        <button
          className="profile-button"
          onClick={() => setShowProfile((prev) => !prev)}
          aria-label="Open profile menu"
        >
          <span className="profile-avatar">{user.name?.charAt(0).toUpperCase()}</span>
        </button>

        {showProfile && <ProfilePicInfo />}
      </div>
    </nav>
  );
};

export default Navbar;
