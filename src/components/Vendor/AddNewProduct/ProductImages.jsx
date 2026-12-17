import {Box, Chip, Grid, Typography} from "@mui/material";
import {useEffect, useState} from "react";
import {useTheme} from "@mui/material/styles";
import {useNavigate} from "react-router-dom";
import {showAlterToast} from "../../../utils/swalHelper.js";
import {useDispatch, useSelector} from "react-redux";
import productImg from "../../../assets/images/Logo.png";

const ProductImages = ({
  id,
  productName,
  image,
  description,
  currentPrice,
  unitPrice,
  discount,
  attributes = [],
  combinations = [],
  currentStock,
  order_count,
  onAttributeSelect,
  thumbnail,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const orderDetails = useSelector((state) => state.buyNow?.orderData);

  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [currentCombinationStock, setCurrentCombinationStock] =
    useState(currentStock);
  const [mainImage, setMainImage] = useState(image || productImg);
  const [currentCombinationPrice, setCurrentCombinationPrice] =
    useState(unitPrice);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleImageError = (e) => {
    e.target.src = productImg;
  };

  const attributeNames =
    [...new Set(attributes?.map((attr) => attr?.attribute?.name))] || [];
  const user = useSelector((state) => state.user?.user);
  const accessToken = user?.access_token;

  const thumbnailImages = Array.from(
    new Set([
      image || productImg,
      ...combinations.map(
        (comb) =>
          `${import.meta.env.VITE_BASE_URL}/media/${comb.image}?type=brand`
      ),
    ])
  ).filter(Boolean);

  const handleAttributeSelect = (attrName, value) => {
    const newAttributes = {
      ...selectedAttributes,
      [attrName]: selectedAttributes[attrName] === value ? null : value,
    };
    setSelectedAttributes(newAttributes);

    const allAttributesSelected = attributeNames.every(
      (name) =>
        newAttributes[name] !== null && newAttributes[name] !== undefined
    );

    onAttributeSelect(allAttributesSelected);
  };

  const handleQuantityChange = (e) => {
    const value = e.target.value;

    // Allow empty input for better UX while typing
    if (value === "") {
      setQuantity("");
      return;
    }

    // Prevent input longer than 3 digits
    if (value.length > 3) {
      return;
    }

    // Parse and validate the input
    const newQuantity = parseInt(value);
    if (!isNaN(newQuantity)) {
      if (newQuantity > currentCombinationStock) {
        setQuantity(currentCombinationStock);
        setErrorMessage(
          `Only ${currentCombinationStock} items available in stock`
        );
      } else if (newQuantity > 999) {
        setQuantity(999);
        setErrorMessage("Maximum quantity is 999");
      } else if (newQuantity < 1) {
        setQuantity(1);
      } else {
        setQuantity(newQuantity);
      }
    }
  };

  const handleQuantityBlur = () => {
    // When input loses focus, ensure we have a valid number
    if (quantity === "" || isNaN(quantity) || quantity < 1) {
      setQuantity(1);
    } else if (quantity > currentCombinationStock) {
      setQuantity(currentCombinationStock);
    } else if (quantity > 999) {
      setQuantity(999);
    }
  };

  const incrementQuantity = () => {
    if (quantity < currentCombinationStock) {
      setQuantity((prev) => (typeof prev === "number" ? prev + 1 : 1));
    } else {
      onAttributeSelect(false);
      setErrorMessage(
        `Only ${currentCombinationStock} items available in stock`
      );
    }
  };

  const decrementQuantity = () => {
    setQuantity((prev) => Math.max(1, typeof prev === "number" ? prev - 1 : 1));
  };

  const handleThumbnailClick = (selectedImage) => {
    setMainImage(selectedImage);
  };

  const getSellerInfo = (id) => SELLER_CARD.find((seller) => seller.id === id);
  const seller = getSellerInfo(1);

  const combinationValidate = () => {
    const selectedValues = Object.values(selectedAttributes).filter(Boolean);
    const selectedVariation = selectedValues.join("-");

    const combination = combinations.find(
      (comb) => comb.variation === selectedVariation
    );

    if (combination) {
      const combinationImagePath = `${import.meta.env.VITE_BASE_URL}/media/${
        combination.image
      }?type=brand`;
      setMainImage(combinationImagePath);
      setCurrentCombinationStock(combination.stock);
      setCurrentCombinationPrice(combination.price);
      dispatch(
        setOrderData({
          ...selectedAttributes,
          combinationId: combination.id,
          quantity: quantity,
        })
      );
    } else {
      setMainImage(image || productImg);
      setCurrentCombinationStock(currentStock);
    }
  };

  const removeHtmlTags = (html) => {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, "");
  };

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const handleFavoriteClick = () => {
    if (!accessToken) {
      navigate("/login");
      return;
    }


    try {
      setIsLoading(true);
      setIsFavorite(true);
      showAlterToast({
        icon: "success",
        title: `${productName} added to wishlist successfully!`,
      });
    } catch (error) {
      console.error("Failed to add product to wishlist:", error);
      showAlterToast({
        icon: "error",
        title: "Failed to add product to wishlist!",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setMainImage(image || productImg);
  }, [image]);

  useEffect(() => {
    setCurrentCombinationStock(currentStock);
  }, [currentStock]);

  useEffect(() => {
    combinationValidate();
  }, [selectedAttributes, quantity]);

  return (
    <Box bgcolor={"#548562"} p={{ xs: 2, sm: 3 }} borderRadius={4}>
      <Grid container spacing={{ xs: 2, md: 3 }}>
        <Grid item xs={12} md={1}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "row", md: "column" },
              gap: { xs: 1.5, md: 3 },
              overflowX: { xs: "auto", md: "visible" },
              pb: { xs: 0.5, md: 0 },
            }}
          >
            {thumbnailImages.map((thumbnailImg, index) => (
              <Box
                key={index}
                onClick={() => handleThumbnailClick(thumbnailImg)}
                sx={{
                  width: "77px",
                  height: "66px",
                  flexShrink: 0,
                  borderRadius: "4px",
                  cursor: "pointer",
                  objectFit: "contain",
                  border:
                    mainImage === thumbnailImg
                      ? `2px solid ${theme.palette.primary.main}`
                      : "none",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    transform: "scale(1.05)",
                  },
                }}
              >
                <img
                  src={thumbnailImg}
                  alt={`Product view ${index + 1}`}
                  onError={handleImageError}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    borderRadius: "4px",
                  }}
                />
              </Box>
            ))}
          </Box>
        </Grid>
        <Grid item xs={12} md={5} id="imageMagnifyer">
          <Box
            sx={{
              height: { xs: 240, sm: 320, md: "412px" },
              borderRadius: "8px",
              overflow: "visible",
              position: "relative",
              marginLeft: { xs: 0, md: "16px" },
            }}
          >
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Typography
              variant="h4"
              sx={{
                fontSize: { xs: "20px", sm: "25px" },
                fontWeight: 600,
                lineHeight: "28px",
                mb: 2,
              }}
            >
              {productName}
            </Typography>

            <Typography
              sx={{
                fontSize: "13px",
                textAlign: "justify",
                color: "#757575",
                mb: 2,
                lineHeight: "16px",
              }}
            >
              {removeHtmlTags(description)}
            </Typography>

            <Box>
              {attributeNames.map((attrName) => (
                <Box key={attrName}>
                  <Typography variant="h6" fontWeight={500}>
                    {attrName}
                  </Typography>
                  <Box
                    sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}
                  >
                    {attributes
                      .filter((attr) => attr?.attribute?.name === attrName)
                      .map((attr) => (
                        <Box
                          key={attr.id}
                          onClick={() =>
                            handleAttributeSelect(attrName, attr.value)
                          }
                          sx={{
                            borderRadius: "5px",
                            cursor: "pointer",
                            "&:hover": {
                              transform: "scale(1.05)",
                              transition: "all 0.2s ease-in-out",
                            },
                          }}
                        >
                          <Chip
                            sx={{
                              width: "auto",
                              height: "35px",
                              padding: "0 8px",
                              border:
                                selectedAttributes[attrName] === attr.value
                                  ? `2px solid ${theme.palette.primary.main}`
                                  : "1px solid rgba(0, 0, 0, 0.23)",
                              backgroundColor: "#F3F3F3",
                              color:
                                selectedAttributes[attrName] === attr.value
                                  ? "black"
                                  : "#757575",
                              "& .MuiChip-label": {
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              },
                            }}
                            label={attr.value}
                            variant="outlined"
                          />
                        </Box>
                      ))}
                  </Box>
                </Box>
              ))}
            </Box>
            <Typography
              color="error"
              sx={{
                fontSize: "12px",
                mt: -3,
                textAlign: "left",
                width: "100%",
                fontWeight: 500,
                padding: "4px 8px",
                borderRadius: "4px",
              }}
            >
              {errorMessage}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
                mb: 2,
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: "22px", md: "27px" },
                  color: theme.palette.primary.main,
                  fontWeight: 500,
                }}
              >
                {formatPrice(currentCombinationPrice || currentPrice)}
              </Typography>
              {discount &&
                discount.trim() !== "" &&
                (currentCombinationPrice || currentPrice) < unitPrice && (
                  <Typography
                    sx={{
                      fontSize: "18px",
                      color: "#757575",
                      textDecoration: "line-through",
                    }}
                  >
                    {formatPrice(unitPrice)}
                  </Typography>
                )}
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProductImages;
