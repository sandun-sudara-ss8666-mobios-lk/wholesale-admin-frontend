import {Avatar, Box, CircularProgress, Container, Grid, Typography} from '@mui/material';
import CheckListIcon from '../../../assets/icons/checklist.png';
import VendorListTable from '../../../components/Vendor/VendorListTable';
import {useEffect, useState} from 'react';
import {apiPost} from '../../../api/apiManager';
import {useSubId, useSubUserRole} from '../../../hooks/useSpecialData';
import {useSelector} from 'react-redux';
import {Navigate} from 'react-router-dom';
import VendorManagement from './VendorManagement';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function AssignedVendorList() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState({ criteria: 'vendorName', query: '' });
  const [subAdmins, setSubAdmins] = useState([]);
  const subAdminId = useSubId();
  const userRole = useSubUserRole();

  useEffect(() => {
    const fetchVendors = async () => {
      if (userRole === 'Admin' || (userRole === 'SubAdmin' && subAdminId !== null)) {
        try {
          let response;
          const requestBody = {
            sub_admin_id: subAdminId,
            sort_by: "LATEST_SELLER",
            page: currentPage,
            limit: 10,
          };

          if (searchQuery.criteria === 'vendorName') {
            requestBody.name = searchQuery.query;
          } else if (searchQuery.criteria === 'shopName') {
            requestBody.shop_name = searchQuery.query;
          } else if (searchQuery.criteria === 'status') {
            requestBody.status = searchQuery.query;
          } else if (searchQuery.criteria === 'subAdminName') {
            requestBody.sub_admin_id = searchQuery.query;
          }

          response = await apiPost({
            path: '/vendor/list',
            requestBody,
          });

          const formattedVendors = response.data.data.data.map((vendor) => ({
            id: vendor.id,
            name: `${vendor.f_name} ${vendor.l_name}`,
            shopName: vendor.shop?.name || 'N/A',
            email: vendor.email,
            phone: vendor.phone,
            imageUrl: `${BASE_URL}/media/${vendor.shop.image}?type=profile`,
            status: vendor.status,
            totalProduct: vendor.product_count || 0,
            totalOrders: vendor.order_count || 0,
            is_trusted: vendor.is_trusted,
            is_verified: vendor.is_verified,
            subAdminName: vendor.sub_admin?.name || 'N/A',
            subAdminPhone: vendor.sub_admin?.phone || 'N/A',
          }));
          setVendors(formattedVendors);
          setTotalPages(response.data.data.totalPages);
        } catch (error) {
          console.error('Error fetching vendors:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchVendors();
  }, [currentPage, searchQuery, subAdminId, userRole]);

  useEffect(() => {
    const fetchSubAdmins = async () => {
      try {
        const response = await apiPost({
          path: '/sub-admin/list',
          requestBody: {
            role: 'ACCOUNT_MANAGER',
            page: 1,
            limit: 10,
          },
        });
        const formattedSubAdmins = response.data.data.data.map((subAdmin) => ({
          value: subAdmin.id,
          label: subAdmin.name,
        }));
        setSubAdmins(formattedSubAdmins);
      } catch (error) {
        console.error('Error fetching sub admins:', error);
      }
    };

    fetchSubAdmins();
  }, []);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleSearch = ({ criteria, query }) => {
    setSearchQuery({ criteria, query });
    setCurrentPage(1);
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 2 }}>
        <Avatar sx={{ width: 50, height: 50, backgroundColor: 'transparent' }}>
          <img src={CheckListIcon} alt="Vendor List" />
        </Avatar>
        <Typography variant="h5" color="textPrimary">
          Vendor List
        </Typography>
      </Box>
      <Grid item xs={12}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
            <CircularProgress />
          </Box>
        ) : (
            <VendorListTable
                vendors={vendors}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                onSearch={handleSearch}
                subAdmins={subAdmins}
                searchQueryCriteria={searchQuery.criteria}
                searchQueryValue={searchQuery.query}
            />
        )}
      </Grid>
    </Container>
  );
}

export default function VendorList() {
  const user = useSelector(({ auth }) => auth.userData);
  if (!user) return null;
  if (user.role !== 'admin') return <Navigate to="/403" replace />;
  return user.roleType === 'admin' ? <VendorManagement /> : <AssignedVendorList />;
}
