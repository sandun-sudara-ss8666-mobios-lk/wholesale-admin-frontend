import PropTypes from "prop-types";
import { Grid } from "@mui/material";
import { useParams } from "react-router-dom";
import ProductCard from "./ProductCard";
import getTemplateName from "../../../../utils/getTemplateName.js";
import { LUMIERE_SAMPLE_PRODUCTS } from "../minimalistProducts.js";
import product1 from "../../../../assets/images/SampleProducts/product1.png";
import product2 from "../../../../assets/images/SampleProducts/product2.png";
import product3 from "../../../../assets/images/SampleProducts/product3.png";
import product4 from "../../../../assets/images/SampleProducts/product4.png";

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Wheelbarrow",
    description: "Heavy-duty steel wheelbarrow for construction and gardening",
    price: "Rs 22,100.00",
    originalPrice: "Rs 35,000.00",
    image: product1,
    rating: 4.5,
    isNew: true,
    discount: "Rs 2900/-",
  },
  {
    id: 2,
    name: "Wheelbarrow",
    description: "Professional grade wheelbarrow with pneumatic tire",
    price: "Rs 22,100.00",
    originalPrice: "Rs 35,000.00",
    image: product2,
    rating: 4.5,
    isNew: true,
    discount: "Rs 2900/-",
  },
  {
    id: 3,
    name: "Wheelbarrow",
    description: "Durable construction wheelbarrow with ergonomic handles",
    price: "Rs 22,100.00",
    originalPrice: "Rs 35,000.00",
    image: product3,
    rating: 4.5,
    isNew: true,
    discount: "Rs 2900/-",
  },
  {
    id: 4,
    name: "Wheelbarrow",
    description: "Multi-purpose wheelbarrow ideal for heavy-duty tasks",
    price: "Rs 22,100.00",
    originalPrice: "Rs 35,000.00",
    image: product4,
    rating: 4.5,
    isNew: true,
    discount: "Rs 2900/-",
  },
];

const ProductSection = ({ products }) => {
  const { templateId } = useParams();
  const templateName = getTemplateName(templateId);

  // If products prop is explicitly passed, use it.
  // If minimalist template (Template 5), use Lumiere skincare products.
  // Otherwise use default sample products.
  const activeProducts =
    Array.isArray(products) && products.length > 0
      ? products
      : templateName === "minimalist"
      ? LUMIERE_SAMPLE_PRODUCTS
      : DEFAULT_PRODUCTS;

  return (
    <Grid container spacing={2.5} justifyContent="flex-start">
      {activeProducts.map((product) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
};

ProductSection.propTypes = {
  products: PropTypes.arrayOf(PropTypes.object),
};

export default ProductSection;