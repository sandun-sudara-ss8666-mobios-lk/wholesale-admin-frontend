import * as React from 'react';
import { Container, Card, Box, Grid, Pagination } from '@mui/material';
import ProductCard from '../../../components/PosComponents/ProductCard';
import BillingSection from '../../../components/PosComponents/BillingSection';
import ProductModal from '../../../components/PosComponents/ProductModal';
import MDropDown from '../../../components/MarketDropDown/MDropDown';
import MSearchField from '../../../components/MarketSearchField/MSearchField';
import { useForm } from 'react-hook-form';

// Importing product list from the JSON file
import productList from '../../../../mock-data/POS/productList.json';

export default function Pos() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const productsPerPage = 12; // Number of products to display per page
  const [selectedProduct, setSelectedProduct] = React.useState(null); // For modal
  const [quantity, setQuantity] = React.useState(1); // Quantity input state
  const [modalOpen, setModalOpen] = React.useState(false); // Modal visibility

  const { control } = useForm();

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleCategoryChange = (event, value) => {
    setSelectedCategory(value);
  };

  const filteredProducts = productList.filter((product) => {
    const matchesSearchTerm = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory ? product.category === selectedCategory : true;
    return matchesSearchTerm && matchesCategory;
  });

  const startIndex = (currentPage - 1) * productsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, startIndex + productsPerPage);

  const categoryOptions = [
    { value: 'Category 1', label: 'Category 1' },
    { value: 'Category 2', label: 'Category 2' },
    { value: 'Category 3', label: 'Category 3' },
  ];

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };


  // Handle card click to open modal
  const handleCardClick = (product) => {
    setSelectedProduct(product);
  };

  const handleAddToCart = () => {
    console.log('Adding to cart:', { ...selectedProduct, quantity });
    setModalOpen(false);
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', padding: 0, paddingX: { xs: 2 } }}>
      <Grid container spacing={2} sx={{ pt: 2, pb: 2 }}>
        <Grid item xs={12} sm={7} md={7} lg={8}>
          <Card sx={{ bgcolor: 'white', p: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <MDropDown
                control={control}
                name="category"
                options={categoryOptions}
                placeholder="Select a Category"
                fullWidth
                onChange={handleCategoryChange}
              />

              <MSearchField
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search"
                fullWidth
              />
            </Box>

            <Box
              sx={{
                maxHeight: '542px',
                overflowY: 'auto',
                mt: 2,
                pb: 1,
                pr: 1,
                '&::-webkit-scrollbar': {
                  width: '8px',
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '10px',
                },
                '&::-webkit-scrollbar-track': {
                  backgroundColor: '#f1f1f1',
                  borderRadius: '10px',
                },
              }}
            >
              <Grid container spacing={2}>
                {currentProducts.map((product) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                    <ProductCard
                      image={product.image}
                      name={product.name}
                      price={product.price}
                      category={product.category}
                      onClick={() => handleCardClick(product)}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Pagination
                count={Math.ceil(filteredProducts.length / productsPerPage)}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={5} md={5} lg={4}>
          <Card sx={{ bgcolor: 'white', p: 2 }}>
            <BillingSection />
          </Card>
        </Grid>
      </Grid>
           {/* ProductModal Component */}
        <ProductModal
        open={selectedProduct !== null}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        quantity={quantity}
        onQuantityChange={setQuantity}
        onAddToCart={handleAddToCart}
      />
    </Container>
  );
}
