import { useContext, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { StorefrontDeviceContext } from "../../ThemeCustomization/StorefrontDeviceContext.js";
import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  AutoAwesome,
  Computer,
  Edit,
  PhoneIphone,
  PhotoCamera,
  TabletMac,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import EditableFooter from "../component/EditableFooter";
import EditableHeader from "../component/EditableHeader";
import EditableSection from "../component/EditableSection";
import EditableFeatureSection from "../component/EditableFeatureSection";
import ProductCard from "../component/ProductCard";
import TemplateService from "../../../../service/TemplateService.js";
import { templateProps } from "../EditHomeCom.type.js";

import bannerDefault from "../../../../assets/images/SampleBanners/BannerMinimalist.jpg";
import { LUMIERE_SAMPLE_PRODUCTS } from "../minimalistProducts.js";
import ResponsiveBannerPanel from "../component/ResponsiveBannerPanel.jsx";
import BannerAllSizesPreview, { BannerDisplayPreviewBar } from "../component/BannerAllSizesPreview.jsx";
import {
  extractBannerUrl,
  normalizeResponsiveBanners,
  normalizeResponsiveHeight,
  resolveBannerImageForDevice,
} from "../utils/responsiveBanner.js";

// The same two products from the New Arrival section are displayed in the hero section
const FEATURED_HERO_PRODUCTS = LUMIERE_SAMPLE_PRODUCTS.slice(0, 2);

const EditHomeComMinimalist = ({
  selectedColorPalette,
  isEditMode,
  headerData,
  setHeaderData,
  bannerData,
  setBannerData,
  featuresData,
  setFeaturesData,
  footerData,
  setFooterData,
  sections,
  setSections,
  setIsChanged,
  headerRef,
  bannerRef,
  featuresRef,
  footerRef,
  onRequestCreatePage,
}) => {
  const shopId = useSelector((state) => state.auth?.userData?.shop?.id);
  const vendorId = useSelector((state) => {
    const user = state.auth?.userData;
    if (user?.role === "vendor") {
      return user.roleType === "sub-vendor" ? user.main_vendor?.id : user.id;
    }
    return user?.id || null;
  });
  const primaryColor = selectedColorPalette?.primary || "#C48464";
  const catalogRef = useRef(null);

  // Shop uploaded banners from shop management API
  const [shopBanners, setShopBanners] = useState([]);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [customBannerUrl, setCustomBannerUrl] = useState("");
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const storefrontDevice = useContext(StorefrontDeviceContext);
  const [localView, setPreviewView] = useState("desktop");
  const previewView = storefrontDevice ?? localView;
  const [tempResponsiveBanner, setTempResponsiveBanner] = useState(() => ({
    responsiveHeight: normalizeResponsiveHeight(bannerData, 680),
    responsiveBanners: normalizeResponsiveBanners(bannerData),
    bannerImage: bannerData?.bannerImage || bannerData?.image || "",
  }));

  // Quick edit modal for hero banner title and description
  const [isHeroEditOpen, setIsHeroEditOpen] = useState(false);
  const [tempHeroTitle, setTempHeroTitle] = useState(
    bannerData?.title || "Flourish in\nDaily Power"
  );
  const [tempHeroSubtitle, setTempHeroSubtitle] = useState(
    bannerData?.subtitle ||
    "Give life to your inner world and flourish in your uniqueness, even if you seem a little strange to those around you, just be yourself and free."
  );

  const featurePosition = featuresData?.position || "below_banner";

  // Fetch shop banners to allow vendor to pick from their store's banners
  useEffect(() => {
    let isMounted = true;
    const fetchShopBanners = async () => {
      if (!shopId && !vendorId) return;
      try {
        const response = await TemplateService.getBanners({ shop_id: shopId, vendor_id: vendorId });
        if (
          (response.status === 200 || response.status === 201) &&
          response?.data?.data?.data?.length > 0
        ) {
          const list = response.data.data.data.map((item) => ({
            id: item.id,
            url: `${import.meta.env.VITE_BASE_URL}/media/${item.banner_image}?type=banner`,
            image: `${import.meta.env.VITE_BASE_URL}/media/${item.banner_image}?type=banner`,
            raw: item,
          }));
          if (isMounted) {
            setShopBanners(list);
          }
        }
      } catch (err) {
        console.warn("Could not load shop banners for hero:", err?.message);
      }
    };
    fetchShopBanners();
    return () => {
      isMounted = false;
    };
  }, [shopId, vendorId]);

  // Synchronize titles if bannerData changes externally
  useEffect(() => {
    if (bannerData?.title) setTempHeroTitle(bannerData.title);
    if (bannerData?.subtitle) setTempHeroSubtitle(bannerData.subtitle);
  }, [bannerData?.title, bannerData?.subtitle]);

  // Consolidate full banner list for carousel
  const bannersList = useMemo(() => {
    const list = [];
    if (shopBanners.length > 0) {
      shopBanners.forEach((sb) => {
        const url = sb.url || sb.image || extractBannerUrl(sb);
        if (url && !list.some((item) => item.image === url)) {
          list.push({ id: sb.id, image: url, raw: sb });
        }
      });
    }
    if (Array.isArray(bannerData?.banners) && bannerData.banners.length > 0) {
      bannerData.banners.forEach((b) => {
        const url = b.image || b.url || extractBannerUrl(b);
        if (url && !list.some((item) => item.image === url)) {
          list.push({ id: b.id, image: url, raw: b });
        }
      });
    }
    return list;
  }, [shopBanners, bannerData?.banners]);

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (bannersList.length <= 1) return undefined;
    const intervalTime = bannerData?.autoPlayInterval || 4000;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % bannersList.length);
    }, intervalTime);
    return () => clearInterval(timer);
  }, [bannersList.length, bannerData?.autoPlayInterval]);

  // Fallback single banner
  const activeSingleBanner =
    resolveBannerImageForDevice(bannerData, "desktop") ||
    (shopBanners.length > 0 ? shopBanners[0]?.url : null) ||
    bannerDefault;

  const activeResponsiveHeight = normalizeResponsiveHeight(bannerData, 680);
  const activeResponsiveBanners = normalizeResponsiveBanners(bannerData);
  const activePreviewDevice = isEditMode
    ? previewDevice
    : previewView === "all"
      ? "desktop"
      : previewView;
  const activePreviewBanner =
    resolveBannerImageForDevice(bannerData, activePreviewDevice, "") || activeSingleBanner;

  const currentCarouselBanner =
    bannersList.length > 0
      ? bannersList[activeSlide % bannersList.length]?.image
      : activePreviewBanner;

  // Imperative handle for bannerRef so HomePage save/cancel lifecycle cleanly connects
  useImperativeHandle(bannerRef, () => ({
    handleSave: () => {
      setBannerData((prev) => {
        const normalizedHeights = normalizeResponsiveHeight(prev, 680);
        return {
          ...prev,
          showBanner: true,
          autoPlay: prev?.autoPlay ?? true,
          showIndicators: prev?.showIndicators ?? true,
          height: normalizedHeights.desktop,
          responsiveHeight: normalizedHeights,
          responsiveBanners: normalizeResponsiveBanners(prev),
          banners: bannersList.length
            ? bannersList.map((b, i) => ({ id: b.id || i + 1, image: b.image }))
            : [
              {
                id: 1,
                image: activeSingleBanner,
                title: tempHeroTitle,
                subtitle: tempHeroSubtitle,
                active: true,
              },
            ],
          title: tempHeroTitle,
          subtitle: tempHeroSubtitle,
        };
      });
      setPreviewView(previewDevice || "desktop");
    },
    handleCancel: () => { },
    getTempBannerData: () => ({
      showBanner: true,
      autoPlay: bannerData?.autoPlay ?? true,
      showIndicators: bannerData?.showIndicators ?? true,
      height: activeResponsiveHeight.desktop,
      responsiveHeight: activeResponsiveHeight,
      responsiveBanners: activeResponsiveBanners,
      banners: bannersList.length
        ? bannersList.map((b, i) => ({ id: b.id || i + 1, image: b.image }))
        : [
          {
            id: 1,
            image: activeSingleBanner,
            title: tempHeroTitle,
            subtitle: tempHeroSubtitle,
            active: true,
          },
        ],
      title: tempHeroTitle,
      subtitle: tempHeroSubtitle,
    }),
  }));

  const scrollToCatalog = () => {
    if (catalogRef.current) {
      catalogRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleOpenBannerModal = () => {
    setTempResponsiveBanner({
      responsiveHeight: normalizeResponsiveHeight(bannerData, 680),
      responsiveBanners: normalizeResponsiveBanners(bannerData),
      bannerImage: activeSingleBanner,
      image: activeSingleBanner,
    });
    setCustomBannerUrl("");
    setIsBannerModalOpen(true);
  };

  const handleApplySingleBanner = () => {
    const chosenUrl = customBannerUrl.trim();
    const mergedBanners = normalizeResponsiveBanners({
      responsiveBanners: {
        ...tempResponsiveBanner.responsiveBanners,
        ...(chosenUrl ? { desktop: { image: chosenUrl } } : {}),
      },
    });
    const mergedHeight = normalizeResponsiveHeight(tempResponsiveBanner, 680);
    const primaryUrl =
      chosenUrl ||
      mergedBanners.desktop?.image ||
      tempResponsiveBanner.bannerImage ||
      activeSingleBanner;

    setBannerData((prev) => ({
      ...prev,
      showBanner: true,
      autoPlay: prev?.autoPlay ?? true,
      showIndicators: prev?.showIndicators ?? true,
      height: mergedHeight.desktop,
      responsiveHeight: mergedHeight,
      responsiveBanners: mergedBanners,
      banners: bannersList.length
        ? bannersList.map((b, i) => ({ id: b.id || i + 1, image: b.image }))
        : prev.banners,
    }));
    setIsChanged(true);
    setIsBannerModalOpen(false);
  };

  const handleSaveHeroText = () => {
    setBannerData((prev) => ({
      ...prev,
      title: tempHeroTitle,
      subtitle: tempHeroSubtitle,
      banners: [
        {
          id: 1,
          image: activeSingleBanner,
          title: tempHeroTitle,
          subtitle: tempHeroSubtitle,
          active: true,
        },
      ],
    }));
    setIsChanged(true);
    setIsHeroEditOpen(false);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#FAF7F2",
        color: "#1F1B18",
        position: "relative",
      }}
    >
      {/* Editorial Announcement Banner */}
      <Box
        sx={{
          py: 0.8,
          px: 2,
          bgcolor: "#241B16",
          color: "#FAF7F2",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 1.5,
          position: "relative",
          zIndex: 130,
        }}
      >
        <Chip
          icon={<AutoAwesome sx={{ "&&": { color: "#C48464", fontSize: 13 } }} />}
          label="TEMPLATE 05 • EDITORIAL MINIMALIST"
          size="small"
          sx={{
            height: 20,
            fontSize: "0.68rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            bgcolor: "rgba(196, 132, 100, 0.18)",
            color: "#FAF7F2",
            border: "1px solid rgba(196, 132, 100, 0.4)",
          }}
        />
      </Box>

      {/* 
        ========================================================================
        HERO SECTION: 100vh First Screen with Banner as Background to Navbar & Header
        ========================================================================
      */}
      {!storefrontDevice && !isEditMode && previewView !== "all" && activePreviewDevice !== "desktop" && (
        <Box
          sx={{
            width: "100%",
            maxWidth: activePreviewDevice === "mobile" ? 375 : 768,
            mx: "auto",
            mb: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 1.5,
            py: 0.6,
            borderRadius: 1.5,
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary" }}>
            {activePreviewDevice === "mobile" ? "Mobile View · 375px" : "Tablet View · 768px"}
          </Typography>
          <Typography variant="caption" sx={{ color: "primary.main", fontWeight: 700 }}>
            {activeResponsiveHeight[activePreviewDevice]}px
          </Typography>
        </Box>
      )}

      <Box
        sx={{
          position: "relative",
          minHeight:
            !isEditMode && previewView === "all"
              ? "auto"
              : activeResponsiveHeight[activePreviewDevice],
          width: "100%",
          maxWidth:
            !isEditMode && previewView === "all"
              ? "100%"
              : activePreviewDevice === "mobile"
                ? 375
                : activePreviewDevice === "tablet"
                  ? 768
                  : "100%",
          mx: "auto",
          transition: "max-width 0.25s ease",
          borderRadius: !isEditMode && activePreviewDevice !== "desktop" && previewView !== "all" ? 2 : 0,
          boxShadow: !isEditMode && activePreviewDevice !== "desktop" && previewView !== "all" ? "0 8px 30px rgba(0,0,0,0.18)" : "none",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Background Banner Image with Editorial Overlay */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 0,
            backgroundImage: `url("${!isEditMode && previewView !== "all"
                ? currentCarouselBanner
                : activePreviewBanner
              }")`,
            backgroundSize: "cover",
            backgroundPosition: "center 30%",
            backgroundRepeat: "no-repeat",
            "&::after": {
              content: '""',
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(20, 16, 13, 0.35) 0%, rgba(20, 16, 13, 0.12) 35%, rgba(20, 16, 13, 0.5) 100%)",
            },
          }}
        />

        {/* 
          1. Header Section on top of the banner
        */}
        <Box sx={{ position: "relative", zIndex: 120 }}>
          <EditableHeader
            ref={headerRef}
            isEditMode={isEditMode}
            headerData={headerData}
            setHeaderData={setHeaderData}
            onRequestCreatePage={onRequestCreatePage}
            selectedColorPalette={selectedColorPalette}
          />
        </Box>

        {!storefrontDevice && !isEditMode && (
          <Container maxWidth="xl" sx={{ position: "relative", zIndex: 130, px: { xs: 2, sm: 3 }, pt: 1.5 }}>
            <BannerDisplayPreviewBar
              value={previewView}
              onChange={setPreviewView}
              responsiveHeight={activeResponsiveHeight}
              defaultDesktopHeight={680}
            />
          </Container>
        )}

        {/* Edit mode banner toolbar on hero for vendor */}
        {isEditMode && (
          <Container maxWidth="xl" sx={{ position: "relative", zIndex: 130, px: { xs: 2, sm: 3 }, pt: 1.5 }}>
            <Stack direction="row" spacing={1.5} justifyContent={{ xs: "flex-start", sm: "flex-end" }} alignItems="center" flexWrap="wrap" useFlexGap>
              <ToggleButtonGroup
                value={previewDevice}
                exclusive
                onChange={(_, val) => {
                  if (val) setPreviewDevice(val);
                }}
                size="small"
                sx={{
                  maxWidth: "100%",
                  flexWrap: "wrap",
                  bgcolor: "rgba(255, 255, 255, 0.92)",
                  borderRadius: "24px",
                  p: 0.3,
                  border: "1px solid rgba(0,0,0,0.08)",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
                  "& .MuiToggleButton-root": {
                    border: "none",
                    borderRadius: "20px",
                    px: 1.25,
                    py: 0.4,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    textTransform: "none",
                    color: "#1F1B18",
                    gap: 0.5,
                    "&.Mui-selected": {
                      bgcolor: primaryColor,
                      color: "#FFFFFF",
                      "&:hover": { bgcolor: primaryColor },
                    },
                  },
                }}
              >
                <ToggleButton value="desktop" aria-label="Preview Desktop">
                  <Computer sx={{ fontSize: 15 }} /> Desktop
                </ToggleButton>
                <ToggleButton value="tablet" aria-label="Preview Tablet">
                  <TabletMac sx={{ fontSize: 15 }} /> Tablet
                </ToggleButton>
                <ToggleButton value="mobile" aria-label="Preview Mobile">
                  <PhoneIphone sx={{ fontSize: 15 }} /> Mobile
                </ToggleButton>
              </ToggleButtonGroup>
              <Button
                variant="contained"
                size="small"
                startIcon={<PhotoCamera />}
                onClick={handleOpenBannerModal}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.92)",
                  color: "#1F1B18",
                  backdropFilter: "blur(10px)",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "0.82rem",
                  borderRadius: "24px",
                  border: "1px solid rgba(0,0,0,0.08)",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
                  "&:hover": {
                    bgcolor: "#FFFFFF",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
                  },
                }}
              >
                Set Hero Banner (1 Banner)
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<Edit />}
                onClick={() => setIsHeroEditOpen(true)}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.92)",
                  color: "#1F1B18",
                  backdropFilter: "blur(10px)",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "0.82rem",
                  borderRadius: "24px",
                  border: "1px solid rgba(0,0,0,0.08)",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
                  "&:hover": {
                    bgcolor: "#FFFFFF",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
                  },
                }}
              >
                Edit Hero Text
              </Button>
            </Stack>
          </Container>
        )}        {/* 
          2. Hero Content: All-3-sizes gallery (preview "all" mode) or Inspiring Headline, Subtitle, and Two Product Cards
        */}
        {!isEditMode && previewView === "all" ? (
          <Container maxWidth="xl" sx={{ position: "relative", zIndex: 100, px: { xs: 2, sm: 3 }, py: 3 }}>
            <BannerAllSizesPreview
              bannerData={bannerData}
              responsiveHeight={activeResponsiveHeight}
              fallbackImage={activeSingleBanner}
              layoutStyle="overlay"
              showTextSection
              title={tempHeroTitle}
              subtitle={tempHeroSubtitle}
              defaultDesktopHeight={680}
              onSelectDevice={(deviceKey) => setPreviewView(deviceKey)}
            />
          </Container>
        ) : (
          <Container
            maxWidth="xl"
            sx={{
              position: "relative",
              zIndex: 10,
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              px:
                activePreviewDevice === "mobile"
                  ? 2
                  : activePreviewDevice === "tablet"
                    ? 3.5
                    : { xs: 2.5, sm: 4, md: 6 },
              pt:
                activePreviewDevice === "mobile"
                  ? 2
                  : activePreviewDevice === "tablet"
                    ? 3
                    : { xs: 3, md: 4 },
              pb:
                activePreviewDevice === "mobile"
                  ? 3
                  : activePreviewDevice === "tablet"
                    ? 5
                    : { xs: 6, sm: 8, md: 6 },
            }}
          >
            {/* Headline & Subtitle */}
            <Box
              sx={{
                maxWidth: activePreviewDevice === "mobile" ? 330 : { xs: "100%", md: 680 },
                position: "relative",
                mb: activePreviewDevice === "mobile" ? 1.5 : { xs: 2.5, sm: 3, md: 3.5 },
              }}
            >
              {isEditMode && (
                <IconButton
                  size="small"
                  onClick={() => setIsHeroEditOpen(true)}
                  sx={{
                    position: "absolute",
                    top: { xs: -32, md: -10 },
                    right: { xs: 0, md: -40 },
                    bgcolor: "rgba(255, 255, 255, 0.85)",
                    color: "#1F1B18",
                    "&:hover": { bgcolor: "#FFFFFF" },
                  }}
                >
                  <Edit sx={{ fontSize: 16 }} />
                </IconButton>
              )}

              <Typography
                variant="h1"
                sx={{
                  fontFamily: "'Playfair Display', serif, sans-serif",
                  fontWeight: 600,
                  fontSize:
                    activePreviewDevice === "mobile"
                      ? "1.65rem"
                      : activePreviewDevice === "tablet"
                        ? "2.4rem"
                        : { xs: "2.2rem", sm: "3.2rem", md: "3.8rem" },
                  lineHeight: 1.08,
                  color: "#FFFFFF",
                  letterSpacing: "-0.02em",
                  textShadow: "0 4px 24px rgba(0, 0, 0, 0.35)",
                  whiteSpace: "pre-line",
                  mb: 1.5,
                }}
              >
                {bannerData?.title || "Flourish in\nDaily Power"}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "rgba(255, 255, 255, 0.92)",
                  fontSize:
                    activePreviewDevice === "mobile"
                      ? "0.78rem"
                      : activePreviewDevice === "tablet"
                        ? "0.92rem"
                        : { xs: "0.88rem", sm: "0.96rem", md: "1.02rem" },
                  lineHeight: 1.55,
                  maxWidth: activePreviewDevice === "mobile" ? 320 : 540,
                  fontWeight: 300,
                  letterSpacing: "0.01em",
                  textShadow: "0 2px 12px rgba(0, 0, 0, 0.4)",
                }}
              >
                {bannerData?.subtitle ||
                  "Give life to your inner world and flourish in your uniqueness, even if you seem a little strange to those around you, just be yourself and free."}
              </Typography>
            </Box>

            {/* Cards & Scroll Indicator Row */}
            <Box
              sx={{
                display: "flex",
                flexDirection:
                  activePreviewDevice === "mobile"
                    ? "column"
                    : { xs: "column", md: "row" },
                alignItems:
                  activePreviewDevice === "mobile"
                    ? "flex-start"
                    : { xs: "flex-start", md: "flex-end" },
                justifyContent: "space-between",
                gap: activePreviewDevice === "mobile" ? 2 : { xs: 3, md: 4 },
              }}
            >
              {/* The Two Product Cards side by side using the existing ProductCard component */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection:
                    activePreviewDevice === "mobile"
                      ? "column"
                      : { xs: "column", sm: "row" },
                  alignItems: "stretch",
                  gap: activePreviewDevice === "mobile" ? 1.5 : { xs: 2.5, sm: 3 },
                  width: activePreviewDevice === "mobile" ? "100%" : { xs: "100%", sm: "auto" },
                }}
              >
                {FEATURED_HERO_PRODUCTS.slice(0, 2).map((prod) => (
                  <Box
                    key={prod.id}
                    sx={{
                      width:
                        activePreviewDevice === "mobile"
                          ? "100%"
                          : activePreviewDevice === "tablet"
                            ? 220
                            : { xs: "100%", sm: 240, md: 260 },
                      maxWidth: 280,
                      display: "flex",
                      "& > *": {
                        width: "100%",
                        height: "100%",
                      },
                    }}
                  >
                    <ProductCard product={prod} template="minimalist" />
                  </Box>
                ))}
              </Box>

              {/* Scroll Indicator at Bottom Right */}
              <Box
                onClick={scrollToCatalog}
                sx={{
                  display:
                    activePreviewDevice === "mobile"
                      ? "none"
                      : { xs: "none", md: "flex" },
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1.2,
                  cursor: "pointer",
                  color: "#FFFFFF",
                  mb: 1,
                  transition: "transform 0.2s ease, opacity 0.2s ease",
                  "&:hover": {
                    opacity: 0.85,
                    transform: "translateY(3px)",
                  },
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: "1.05rem",
                    fontWeight: 400,
                    letterSpacing: "0.02em",
                    color: "rgba(255, 255, 255, 0.95)",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  Explore Beauty Space
                </Typography>

                {/* Vertical line with sliding/pulsing dot */}
                <Box
                  sx={{
                    position: "relative",
                    width: 2,
                    height: 38,
                    bgcolor: "rgba(255, 255, 255, 0.35)",
                    borderRadius: 1,
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      bgcolor: "#FFFFFF",
                      position: "absolute",
                      top: "30%",
                      boxShadow: "0 0 8px #FFFFFF",
                      animation: "pulseDot 2s infinite ease-in-out",
                      "@keyframes pulseDot": {
                        "0%": { top: "15%", opacity: 0.6 },
                        "50%": { top: "70%", opacity: 1 },
                        "100%": { top: "15%", opacity: 0.6 },
                      },
                    }}
                  />
                </Box>

                <Typography
                  variant="caption"
                  sx={{
                    fontSize: "0.75rem",
                    letterSpacing: "0.08em",
                    color: "rgba(255, 255, 255, 0.8)",
                    textTransform: "capitalize",
                  }}
                >
                  Scroll
                </Typography>
              </Box>
            </Box>
          </Container>
        )}

        {!isEditMode && previewView !== "all" && bannersList.length > 1 && (
          <Box
            sx={{
              position: "absolute",
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 140,
              display: "flex",
              alignItems: "center",
              gap: 0.8,
              bgcolor: "rgba(15, 23, 42, 0.45)",
              backdropFilter: "blur(8px)",
              px: 1.6,
              py: 0.8,
              borderRadius: "50px",
              border: "1px solid rgba(255, 255, 255, 0.18)",
            }}
          >
            {bannersList.map((b, index) => (
              <Box
                component="button"
                type="button"
                aria-label={`Show banner ${index + 1}`}
                aria-pressed={index === activeSlide}
                key={b.id || index}
                sx={{
                  padding: 0,
                  border: "1px solid white",
                  width: index === activeSlide ? 24 : 8,
                  height: 8,
                  borderRadius: "4px",
                  background:
                    index === activeSlide
                      ? "linear-gradient(90deg, #0EA5E9, #6366F1)"
                      : "rgba(255, 255, 255, 0.55)",
                  boxShadow:
                    index === activeSlide
                      ? "0 0 10px rgba(14, 165, 233, 0.6)"
                      : "none",
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSlide(index);
                }}
              />
            ))}
          </Box>
        )}
      </Box>


      {/* 
        ========================================================================
        CATALOG SECTION (Occurs below the fold when scrolling)
        ========================================================================
      */}
      <Box ref={catalogRef} id="product-catalog-section" sx={{ pt: 6 }}>
        {/* Features Trust Strip - Displayed under hero if position !== 'above_footer' */}
        {featurePosition !== "above_footer" && (
          <EditableFeatureSection
            ref={featuresRef}
            isEditMode={isEditMode}
            featuresData={featuresData}
            setFeaturesData={setFeaturesData}
          />
        )}

        {/* Dynamic Products and Editorial Sections */}
        <EditableSection
          sections={sections}
          isEditMode={isEditMode}
          setSections={setSections}
          setIsChanged={setIsChanged}
        />

        {/* Features Trust Strip - Displayed top of footer if position === 'above_footer' */}
        {featurePosition === "above_footer" && (
          <EditableFeatureSection
            ref={featuresRef}
            isEditMode={isEditMode}
            featuresData={featuresData}
            setFeaturesData={setFeaturesData}
          />
        )}

        {/* Editorial Footer */}
        <EditableFooter
          ref={footerRef}
          isEditMode={isEditMode}
          footerData={footerData}
          setFooterData={setFooterData}
        />
      </Box>

      {/* Hero Headline & Subtitle Quick Edit Dialog for Vendors */}
      <Dialog
        open={isHeroEditOpen}
        onClose={() => setIsHeroEditOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Hero Headline & Copy</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            label="Hero Main Headline"
            multiline
            rows={2}
            value={tempHeroTitle}
            onChange={(e) => setTempHeroTitle(e.target.value)}
            sx={{ mb: 3, mt: 1 }}
            helperText="Use line breaks for editorial multi-line styling"
          />
          <TextField
            fullWidth
            label="Hero Description / Subtitle"
            multiline
            rows={3}
            value={tempHeroSubtitle}
            onChange={(e) => setTempHeroSubtitle(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setIsHeroEditOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleSaveHeroText}
            variant="contained"
            sx={{ bgcolor: primaryColor, borderRadius: "20px" }}
          >
            Apply Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Hero Single Banner Selection Modal */}
      <Dialog
        open={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
            <Typography variant="h6" fontWeight={700}>
              Hero Section Banner (Single Banner)
            </Typography>
            <Chip
              label="Only 1 banner applied"
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 600, fontSize: "0.75rem" }}
            />
          </Stack>
          <Typography variant="caption" color="text.secondary">
            In Template 05, exactly one high-impact banner is set as the full-viewport hero background. Carousel slides and multiple banners are not used.
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <ResponsiveBannerPanel
            bannerData={tempResponsiveBanner}
            onChange={(patch) =>
              setTempResponsiveBanner((prev) => ({ ...prev, ...patch }))
            }
            shopBanners={[
              ...shopBanners,
              {
                id: "editorial-default",
                url: bannerDefault,
                image: bannerDefault,
                title: "Curated Editorial Default",
              },
            ]}
            fallbackImage={bannerDefault}
            defaultDesktopHeight={680}
            accentColor={primaryColor}
            previewTitle={tempHeroTitle}
            previewSubtitle={tempHeroSubtitle}
            activeDevice={previewDevice}
            onDeviceChange={setPreviewDevice}
          />

          <Divider sx={{ my: 2 }} />

          {/* Custom image URL option */}
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            Or Enter Custom Banner Image URL:
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <TextField
              fullWidth
              size="small"
              placeholder="https://example.com/hero-banner.jpg"
              value={customBannerUrl}
              onChange={(e) => setCustomBannerUrl(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setIsBannerModalOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleApplySingleBanner}
            variant="contained"
            sx={{ bgcolor: primaryColor, borderRadius: "20px", px: 3 }}
          >
            Apply Hero Banner
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

EditHomeComMinimalist.displayName = "EditHomeComMinimalist";
EditHomeComMinimalist.propTypes = templateProps;

export default EditHomeComMinimalist;
