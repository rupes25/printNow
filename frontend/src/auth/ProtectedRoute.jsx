import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";

const homeForRole = (role) => (role === "owner" ? "/owner/home" : "/user/home");

const ProtectedRoute = ({ children, role }) => {
    const { user, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <div className="route-loading">Checking authentication...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (role && user.role !== role) {
        return <Navigate to={homeForRole(user.role)} replace />;
    }

    return children || <Outlet />;
};

export default ProtectedRoute;
