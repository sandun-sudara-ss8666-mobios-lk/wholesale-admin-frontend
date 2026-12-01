import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

// for Dashboard user name
export const useDashboardUserName = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useDashboardUserName, setuseDashboardUserName] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setuseDashboardUserName(userData.name); 
      } else if (userData.role === 'vendor') {
        setuseDashboardUserName(userData.f_name); 
      } else {
        setuseDashboardUserName(null); 
      }
    }
  }, [userData]);
  
  return useDashboardUserName;
};

// for user order shop id
export const useOrderShopId = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useOrderShopId, setuseOrderShopId] = useState(null);
  //console.log("userData", userData);
  //console.log("useOrderShopId", useOrderShopId);  
  useEffect(() => {
    if (userData) {
      if (userData?.role === 'admin') {
        setuseOrderShopId(''); 
      } else if (userData?.role === 'vendor') {
        setuseOrderShopId(userData?.shop?.id);
      } else {
        setuseOrderShopId(null);
      }
    }
  }, [userData]);
  
  return useOrderShopId;
};

// for user order id
export const useOrderUserId = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useOrderUserId, setuseOrderUserId] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setuseOrderUserId(''); 
      } else if (userData.role === 'vendor') {
        setuseOrderUserId(userData.id);
      } else {
        setuseOrderUserId(null);
      }
    }
  }, [userData]);
  
  return useOrderUserId;
};

// for Billing Date
export const useBillingDate = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useBillingDate, setuseBillingDate] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setuseBillingDate(''); 
      } else if (userData.role === 'vendor') {
        setuseBillingDate(userData.billing_date);
      } else {
        setuseBillingDate(null);
      }
    }
  }, [userData]);
  
  return useBillingDate;
};

// for user media id
export const useMediaUserId = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useMediaUserId, setuseMediaUserId] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setuseMediaUserId("ADMIN"); 
      } else if (userData.role === 'vendor') {
        setuseMediaUserId(userData.id);
      } else {
        setuseMediaUserId(null);
      }
    }
  }, [userData]);
  
  return useMediaUserId;
};

// for sub role id
export const useSubId = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useSubId, setuseSubId] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.roleType === 'admin') {
        setuseSubId(null); 
      } else if (userData.roleType === 'sub-admin') {
        setuseSubId(userData.id); 
      } else {
        setuseSubId(null); 
      }
    }
  }, [userData]);
  
  return useSubId;
};

// for sub user role
export const useSubUserRole = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [userSubRole, setSubUserRole] = useState('');

  useEffect(() => {
    if (userData) {
      if (userData.roleType === 'admin') {
        setSubUserRole('Admin');
      } else if (userData.roleType === 'sub-admin') {
        setSubUserRole('SubAdmin');
      } else {
        setSubUserRole('invalid');
      }
    }
  }, [userData]);

  return userSubRole;
};

export { useVendorId, getGlobalVendorId } from './useUserData';