import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserRole } from '../../hooks/useUserData';
import { useState, useEffect } from 'react';

function isAuthenticated() {
  const user = localStorage.getItem('access_token');
  return !!user; // Returns true if user is authenticated
}

function ProtectedRoute({ children, roles }) {
  const location = useLocation();
  const userRole = useUserRole();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userRole !== undefined) {
      setLoading(false);
    }
  }, [userRole]);

  if (loading) {
    return <div>Loading...</div>; // Show a loading indicator while roles are being fetched
  }

  
  if (!isAuthenticated()) {
    return userRole === 'Admin' 
      ? <Navigate to="/adminLogin" state={{ from: location }} replace />
      : <Navigate to="/" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0) {
    if (!userRole || !roles.includes(userRole)) {
      if (isAuthenticated()) {
        return <Navigate to="/403" replace />;
      }
      return userRole === 'Admin' 
        ? <Navigate to="/adminLogin" replace />
        : <Navigate to="/" replace />;
    }
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  roles: PropTypes.array,
};

export { ProtectedRoute };
