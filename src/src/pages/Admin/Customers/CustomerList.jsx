import { useEffect, useState, useRef } from 'react';
import { Container, Box, Typography, Grid } from '@mui/material';
import { GroupOutlined } from '@mui/icons-material';
import axios from 'axios';
import CustomerListTable from "../../../components/Customers/CustomerListTable";
import { apiPost } from '../../../api/apiManager'; 

function CustomerList() {
  const [customersList, setCustomersList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const abortControllerRef = useRef(null);
  const isFirstRender = useRef(true);

  // Debounce searchTerm changes and reset to page 1
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Cancel any ongoing API call immediately when user types
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setLoading(true);

    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(1);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);

  useEffect(() => {
    // Abort previous in-flight request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const response = await apiPost({
          path: '/user/list',
          requestBody: {
            name: debouncedSearchTerm || '',
            page: page.toString(),
            limit: '10',
          },
          signal: controller.signal,
        });

        if (response.status === 200 || response.status === 201) {
          setCustomersList(Array.isArray(response.data?.data?.data) ? response.data.data.data : []);
          setTotalPages(response.data?.data?.totalPages || 1);
        } else {
          console.error('Unexpected status code:', response.status);
        }
      } catch (error) {
        if (axios.isCancel(error) || error.name === 'AbortError' || error.name === 'CanceledError') {
          return;
        }
        console.error('Error fetching customers:', error);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCustomers();

    return () => {
      controller.abort();
    };
  }, [debouncedSearchTerm, page]);
  
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <GroupOutlined sx={{ fontSize: 30 }} /> 
        <Typography variant="h5" color="textPrimary">
          Customer List
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CustomerListTable 
            customersList={customersList}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            loading={loading}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default CustomerList;
