import { useState } from "react";
import ProfilePicInfo from "./ProfilePicInfo";
import "../css/componentCSS/Navbar.css";

const Navbar = () => {
  const [showProfile, setShowProfile] = useState(false);

  return (
    <nav className="app-navbar">
      <div className="app-logo">
        Print<span>NOW</span>
      </div>

      <div className="profile-wrapper">
        <button
          className="profile-button"
          onClick={() => setShowProfile((prev) => !prev)}
          aria-label="Open profile menu"
        >
          <span className="profile-avatar">U</span>
        </button>

        {showProfile && <ProfilePicInfo />}
      </div>
    </nav>
  );
};

export default Navbar;
