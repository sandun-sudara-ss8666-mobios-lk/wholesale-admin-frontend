import {lazy, Suspense} from "react";
import {Box} from "@mui/material";
import {useParams} from "react-router-dom";
import {indexProps} from "./ProductCard.type.js";
import getTemplateName from "../../../../../utils/getTemplateName.js";

const components = {
  default: lazy(() => import("./template/ProductCard.default.jsx")),
  black: lazy(() => import("./template/ProductCard.black.jsx")),
  modern: lazy(() => import("./template/ProductCard.modern.jsx")),
  classic: lazy(() => import("./template/ProductCard.classic.jsx")),
  minimalist: lazy(() => import("./template/ProductCard.minimalist.jsx")),
};

const ProductCard = ({product, template}) => {
  const {templateId} = useParams();
  const templateName = template || getTemplateName(templateId);
  const SelectedComponent = components[templateName] || components.default;

  return (
    <Suspense fallback={<Box sx={{minHeight: 200, maxWidth: 250, m: 1}} />}>
      <SelectedComponent product={product} />
    </Suspense>
  );
};

ProductCard.displayName = "ProductCard";
ProductCard.propTypes = indexProps;

export default ProductCard;
