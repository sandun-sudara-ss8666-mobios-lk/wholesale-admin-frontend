import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  useUserRole,
  useIsSuperAdmin,
  useIsMainVendor,
  useIsWholesaleManager,
  useIsVendorAdmin,
  useIsSubVendor,
} from '../../hooks/useUserData';
import { useState, useEffect } from 'react';

function isAuthenticated() {
  const user = localStorage.getItem('access_token');
  return !!user; // Returns true if user is authenticated
}

function ProtectedRoute({ children, roles, roleTypes }) {
  const location = useLocation();
  const userData = useSelector((state) => state.auth?.userData);
  const userRole = useUserRole();
  const isSuperAdmin = useIsSuperAdmin();
  const isMainVendor = useIsMainVendor();
  const isWholesaleManager = useIsWholesaleManager();
  const isVendorAdmin = useIsVendorAdmin();
  const isSubVendor = useIsSubVendor();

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

  if (location.pathname.startsWith("/central-catalog/") && !isSuperAdmin) return <Navigate to="/403" replace />;

  if (roles && roles.length > 0) {
    let hasAccess = false;

    // Sub-vendors have no wholesale catalog access per contract Section 2
    if (isSubVendor) {
      hasAccess = false;
    } else if (
      (roles.includes('Admin') || roles.includes('WholesaleManager') || roles.includes('MainVendor')) &&
      isWholesaleManager
    ) {
      // Super Admin and MainVendor have the same wholesale management capabilities
      hasAccess = true;
    } else if (
      (roles.includes('Vendor') || roles.includes('VendorAdmin')) &&
      (isVendorAdmin || isMainVendor)
    ) {
      hasAccess = true;
    } else if (roles.includes(userRole)) {
      hasAccess = true;
    }

    if (!hasAccess) {
      if (isAuthenticated()) {
        return <Navigate to="/403" replace />;
      }
      return userRole === 'Admin'
        ? <Navigate to="/adminLogin" replace />
        : <Navigate to="/" replace />;
    }
  }

  if (roleTypes && roleTypes.length > 0) {
    if (!userData?.roleType || !roleTypes.includes(userData.roleType)) {
      return <Navigate to="/403" replace />;
    }
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  roles: PropTypes.array,
  roleTypes: PropTypes.arrayOf(PropTypes.string),
};

export { ProtectedRoute };
