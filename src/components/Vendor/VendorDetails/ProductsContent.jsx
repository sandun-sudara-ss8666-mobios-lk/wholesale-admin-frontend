import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import PropTypes from 'prop-types';
import ShopDetails from "./ShopDetails";
import Products from "./Products";
import { apiPost } from '../../../api/apiManager';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function ProductsContent({ vendorInfo }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await apiPost({
          path: '/products/list',
          requestBody: {
            vendor_id: vendorInfo.id,
            page: currentPage,
            limit: 10,
          },
        });

        if (response.data.status === 201 && Array.isArray(response.data.data.data)) {
          const formattedProducts = response.data.data.data.map((item) => ({
            id: item.id,
            ProductName: item.name,
            imageUrl: `${BASE_URL}/media/${item.thumbnail}?type=brand`,
            unit_price: item.unit_price,
            current_stock: item.current_stock,
            Featured: item.is_featured,
            ActiveStatus: item.status === 1 ? 'true' : 'false',
          }));
          setProducts(formattedProducts);
          setTotalPages(response.data.data.totalPages); // Assuming the API returns totalPages
        } else {
          console.error(response.data.message || 'Failed to fetch products.');
        }
      } catch (err) {
        console.error('API Fetch Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, vendorInfo.id]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <Products products={products} loading={loading} currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
    </Box>
  );
}

ProductsContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default ProductsContent;