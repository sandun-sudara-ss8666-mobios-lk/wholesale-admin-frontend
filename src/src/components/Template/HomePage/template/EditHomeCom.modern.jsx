import { Box, Chip, Container } from "@mui/material";
import { AutoAwesome } from "@mui/icons-material";
import EditableFeatureSection from "../component/EditableFeatureSection";
import EditableFooter from "../component/EditableFooter";
import EditableHeader from "../component/EditableHeader";
import EditableBanner from "../component/EditableBanner.jsx";
import EditableSection from "../component/EditableSection";
import { templateProps } from "../EditHomeCom.type.js";

const EditHomeComModern = ({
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
  const featurePosition = featuresData?.position || "below_banner";

  return (
    <Box
    sx={{
      minHeight: "100vh",
      position: "relative",
      background:
        "radial-gradient(circle at 10% 0%, rgba(14, 165, 233, 0.06) 0%, transparent 40%), radial-gradient(circle at 90% 20%, rgba(99, 102, 241, 0.05) 0%, transparent 40%), #F8FAFC",
      color: "#0F172A",
    }}
  >
    {/* Modern Announcement Strip */}
    <Box
      sx={{
        py: 0.8,
        px: 2,
        background: "linear-gradient(90deg, #0EA5E9 0%, #6366F1 50%, #0284C7 100%)",
        color: "#FFFFFF",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 1.5,
      }}
    >
      <Chip
        icon={<AutoAwesome sx={{ "&&": { color: "#FFFFFF", fontSize: 14 } }} />}
        label="TEMPLATE 04"
        size="small"
        sx={{
          height: 20,
          fontSize: "0.68rem",
          fontWeight: 800,
          background: "rgba(255, 255, 255, 0.22)",
          color: "#FFFFFF",
        }}
      />
    </Box>

    {/* Header */}
    {isEditMode ? (
      <EditableHeader
        ref={headerRef}
        isEditMode={isEditMode}
        headerData={headerData}
        setHeaderData={setHeaderData}
        onRequestCreatePage={onRequestCreatePage}
        selectedColorPalette={selectedColorPalette}
        templateName="modern"
      />
    ) : (
      <Box
        sx={{
          position: headerData?.position === "static" ? "static" : "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <EditableHeader
          ref={headerRef}
          isEditMode={isEditMode}
          headerData={headerData}
          setHeaderData={setHeaderData}
          onRequestCreatePage={onRequestCreatePage}
          selectedColorPalette={selectedColorPalette}
          templateName="modern"
        />
      </Box>
    )}

    {/* Banner Container */}
    {isEditMode ? (
      <Container maxWidth={isEditMode ? false : "xl"} disableGutters={isEditMode} sx={{ my: 2 }}>
        <EditableBanner
          ref={bannerRef}
          isEditMode={isEditMode}
          bannerData={bannerData}
          setBannerData={setBannerData}
        />
      </Container>
    ) : (
      <Container maxWidth="xl" sx={{ pt: 3, pb: 2, px: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            borderRadius: `${bannerData?.borderRadius || 24}px`,
            overflow: "hidden",
            border: "1.5px solid rgba(14, 165, 233, 0.25)",
            boxShadow: "0 25px 50px -15px rgba(14, 165, 233, 0.15)",
            background: "#FFFFFF",
            position: "relative",
          }}
        >
          <EditableBanner
            ref={bannerRef}
            isEditMode={isEditMode}
            bannerData={bannerData}
            setBannerData={setBannerData}
          />
        </Box>
      </Container>
    )}

    {/* Features Strip - Under Hero/Banner */}
    {featurePosition !== "above_footer" && (
      <EditableFeatureSection
        ref={featuresRef}
        isEditMode={isEditMode}
        features={featuresData}
        setFeatures={setFeaturesData}
      />
    )}

    {/* Main Catalog & Dynamic Content Sections */}
    {isEditMode ? (
      <Container maxWidth="xl" sx={{ my: 2 }}>
        <EditableSection
          sections={sections}
          isEditMode={isEditMode}
          setSections={setSections}
          setIsChanged={setIsChanged}
        />
      </Container>
    ) : (
      <Container maxWidth="xl" sx={{ py: 2, px: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            p: { xs: 1.5, sm: 3 },
            borderRadius: "24px",
            background: "#FFFFFF",
            border: "1px solid rgba(226, 232, 240, 0.8)",
            boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.04)",
          }}
        >
          <EditableSection
            sections={sections}
            isEditMode={isEditMode}
            setSections={setSections}
            setIsChanged={setIsChanged}
          />
        </Box>
      </Container>
    )}

    {/* Features Strip - Top of Footer (After Products) */}
    {featurePosition === "above_footer" && (
      <EditableFeatureSection
        ref={featuresRef}
        isEditMode={isEditMode}
        features={featuresData}
        setFeatures={setFeaturesData}
      />
    )}

    {/* Modern Footer */}
    <Box sx={{ mt: 3 }}>
      <EditableFooter
        ref={footerRef}
        isEditMode={isEditMode}
        footerData={footerData}
        setFooterData={setFooterData}
      />
    </Box>
  </Box>
  );
};

EditHomeComModern.propTypes = templateProps;

export default EditHomeComModern;
