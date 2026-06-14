import PropTypes from "prop-types";
import { Navigate } from "react-router-dom";

// adminOnly=true => only admins can access
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;

  if (adminOnly) {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user?.role !== "admin") return <Navigate to="/" replace />;
    } catch {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  adminOnly: PropTypes.bool,
};

export default ProtectedRoute;
