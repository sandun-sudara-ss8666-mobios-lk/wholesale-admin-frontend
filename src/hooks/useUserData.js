import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import store from '../app/store';


// for roleType
export const useUserType = () => {
    const userData =
        useSelector((state) => state.auth.userData);
  const [userType, setUserType] = useState('');

  useEffect(() => {
    if (userData) {
      if (userData.roleType === 'admin') {
        setUserType('Admin');
      } else if (userData.roleType === 'sub-admin') {
        setUserType('Sub Admin');
      } else if (userData.roleType === 'vendor') {
        setUserType('Vendor');
      } else if (userData.roleType === 'sub-vendor') {
        setUserType('Sub Vendor');
      } else {
        setUserType('invalid');
      }
    }
  }, [userData]);

  return userType;
};

// for user role
export const useUserRole = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setUserRole('Admin');
      } else if (userData.role === 'vendor') {
        setUserRole('Vendor');
      } else {
        setUserRole('invalid');
      }
    }
  }, [userData]);

  return userRole;
};

// for user role id
export const useUserId = () => {
  const userData = useSelector((state) => state.auth.userData);
    const [useUserId, setUseUserId] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
          //setUseUserId(null);
          setUseUserId(userData.id);
      } else if (userData.role === 'vendor') {
        if (userData.roleType === 'sub-vendor') {
            setUseUserId(userData?.main_vendor?.id);
        } else {
            setUseUserId(userData.id);
        }
      } else {
          setUseUserId(null);
      }
    }
  }, [userData]);

  return useUserId;
};

// Global hook to get Vendor ID synchronously from Redux without extra re-renders
export const useVendorId = () => {
  return useSelector((state) => {
    const userData = state.auth?.userData;
    if (!userData) return null;
    if (userData.role === 'admin') return '';
    if (userData.role === 'vendor') {
      return userData.roleType === 'sub-vendor'
        ? userData?.main_vendor?.id
        : userData?.id;
    }
    return null;
  });
};

// Global function to get Vendor ID anywhere (even outside React components)
export const getGlobalVendorId = () => {
  const userData = store.getState()?.auth?.userData;
  if (!userData) return null;
  if (userData.role === 'admin') return '';
  if (userData.role === 'vendor') {
    return userData.roleType === 'sub-vendor'
      ? userData?.main_vendor?.id
      : userData?.id;
  }
  return null;
};

// for user name
export const useUserName = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useUserName, setuseUserName] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setuseUserName(userData.name); // Return just the user name
      } else if (userData.role === 'vendor') {
        if (userData.f_name != null) {
          setuseUserName(userData.f_name + ' ' + userData.l_name); // Return just the user name
        } else {
          setuseUserName(userData.name); // Return just the user name
        }

      } else {
        setuseUserName(null); // Return null if no user name found
      }
    }
  }, [userData]);

  return useUserName;
};

// for user shop id
export const useShopId = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [useShopId, setuseShopId] = useState(null);

  useEffect(() => {
    if (userData) {
      if (userData.role === 'admin') {
        setuseShopId(null);
      } else if (userData.role === 'vendor') {
        setuseShopId(userData.shop.id); // Return just the role ID
      } else {
        setuseShopId(null); // Return null if no role found
      }
    }
  }, [userData]);

  return useShopId;
};

// for user phone
export const useUserPhone = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (userData) {
      setPhone(userData.phone || '');
    }
  }, [userData]);

  return phone;
};

// for user email
export const useUserEmail = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (userData) {
      setEmail(userData.email || '');
    }
  }, [userData]);

  return email;
};

// for user image
export const useUserImage = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [image, setImage] = useState('');

  useEffect(() => {
    if (userData) {
      setImage(userData.image || '');
    }
  }, [userData]);

  return image;
};

// for shop name
export const useShopName = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [shopName, setShopName] = useState('');

  useEffect(() => {
    if (userData && userData.shop) {
      setShopName(userData.shop.name || '');
    }
  }, [userData]);

  return shopName;
};

// for shop address
export const useShopAddress = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [shopAddress, setShopAddress] = useState('');

  useEffect(() => {
    if (userData && userData.shop) {
      setShopAddress(userData.shop.address);
    }
  }, [userData]);

  return shopAddress;
};

// for shop contact number
export const useShopContactNumber = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [shopContactNumber, setShopContactNumber] = useState('');

  useEffect(() => {
    if (userData && userData.shop) {
      setShopContactNumber(userData.shop.contact || '');
    }
  }, [userData]);

  return shopContactNumber;
};

// for shop image
export const useShopImage = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [shopImage, setShopImage] = useState('');

  useEffect(() => {
    if (userData && userData.shop) {
      setShopImage(userData.shop.image || '');
    }
  }, [userData]);

  return shopImage;
};

// for shop banner
export const useShopBanner = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [shopBanner, setShopBanner] = useState('');

  useEffect(() => {
    if (userData && userData.shop && userData.shop.banners && userData.shop.banners.length > 0) {
      setShopBanner(userData.shop.banners[0].banner_image || '');
    }
  }, [userData]);

  return shopBanner;
};

// for shop Banner ID
export const useShopBannerId = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [shopBannerId, setShopBannerId] = useState('');

  useEffect(() => {
    if (userData && userData.shop && userData.shop.banners && userData.shop.banners.length > 0) {
      setShopBannerId(userData.shop.banners[0].id || '');
    }
  }, [userData]);

  return shopBannerId;
};

// for refresh token
export const useRefreshToken = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [refreshToken, setRefreshToken] = useState('');

  useEffect(() => {
    if (userData) {
      setRefreshToken(userData.refresh_token || '');
    }
  }, [userData]);

  return refreshToken;
};

// for side property
export const useSideProperty = () => {
  const userData = useSelector((state) => state.auth.userData);
  const [sideProperty, setSideProperty] = useState('');

  useEffect(() => {
    if (userData && userData.property) {
      setSideProperty(userData.property);
    }
  }, [userData]);

  return sideProperty;
};

// Check if current user is Super Admin
export const useIsSuperAdmin = () => {
  const userData = useSelector((state) => state.auth?.userData);
  return userData?.role === 'admin' && (userData?.roleType === 'admin' || !userData?.roleType);
};

// Check if current user is the single MainVendor operator (wholesale operator slot='main')
export const useIsMainVendor = () => {
  const userData = useSelector((state) => state.auth?.userData);
  if (!userData || userData.role !== 'vendor') return false;
  return Boolean(
    userData.isMainVendor ||
    userData.is_main_vendor ||
    userData.roleType === 'main-vendor' ||
    userData.wholesaleOperator === 'main' ||
    userData.slot === 'main' ||
    localStorage.getItem('is_main_vendor') === 'true'
  );
};

// Wholesale Manager (Super Admin OR MainVendor - have the same wholesale management capabilities)
export const useIsWholesaleManager = () => {
  const isSuperAdmin = useIsSuperAdmin();
  const isMainVendor = useIsMainVendor();
  return isSuperAdmin || isMainVendor;
};

// Regular Vendor Admin (owns shop, sets overrides, manages templates & orders)
export const useIsVendorAdmin = () => {
  const userData = useSelector((state) => state.auth?.userData);
  const isMainVendor = useIsMainVendor();
  return userData?.role === 'vendor' && userData?.roleType !== 'sub-vendor' && !isMainVendor;
};

// Sub-vendor (no wholesale catalog access per contract Section 2)
export const useIsSubVendor = () => {
  const userData = useSelector((state) => state.auth?.userData);
  return userData?.roleType === 'sub-vendor';
};

// Server session cutoff for vendor login (Increment 3)
// Retains previousLoginAt across refreshes; never derived from browser time
export const useSessionCutoff = () => {
  const userData = useSelector((state) => state.auth?.userData);
  const previousLoginAt =
    userData?.previousLoginAt ??
    localStorage.getItem('wholesale_previous_login_at') ??
    null;
  const firstLogin =
    userData?.firstLogin ??
    (localStorage.getItem('wholesale_first_login') === 'true') ??
    (previousLoginAt === null);

  return { previousLoginAt, firstLogin };
};
