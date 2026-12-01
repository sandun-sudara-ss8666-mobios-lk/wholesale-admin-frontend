import { Box, Container } from "@mui/material";
import EditableFeatureSection from "../component/EditableFeatureSection";
import EditableFooter from "../component/EditableFooter";
import EditableHeader from "../component/EditableHeader";
import EditableBanner from "../component/EditableBanner.jsx";
import EditableSection from "../component/EditableSection";
import {templateProps} from "../EditHomeCom.type.js";

const EditHomeComDefault = ({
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
    <Box sx={{minHeight: "100vh", position: "relative"}}>
      <EditableHeader
        ref={headerRef}
        isEditMode={isEditMode}
        headerData={headerData}
        setHeaderData={setHeaderData}
        onRequestCreatePage={onRequestCreatePage}
        selectedColorPalette={selectedColorPalette}
      />
      <Container maxWidth={isEditMode ? false : "xl"} disableGutters={isEditMode} sx={{ my: 2 }}>
        <EditableBanner
          ref={bannerRef}
          isEditMode={isEditMode}
          bannerData={bannerData}
          setBannerData={setBannerData}
        />
      </Container>
      {/* Features Strip - Under Hero/Banner */}
      {featurePosition !== "above_footer" && (
        <EditableFeatureSection
          ref={featuresRef}
          isEditMode={isEditMode}
          features={featuresData}
          setFeatures={setFeaturesData}
        />
      )}
      <EditableSection
        sections={sections}
        isEditMode={isEditMode}
        setSections={setSections}
        setIsChanged={setIsChanged}
      />
      {/* Features Strip - Top of Footer (After Products) */}
      {featurePosition === "above_footer" && (
        <EditableFeatureSection
          ref={featuresRef}
          isEditMode={isEditMode}
          features={featuresData}
          setFeatures={setFeaturesData}
        />
      )}
      <EditableFooter
        ref={footerRef}
        isEditMode={isEditMode}
        footerData={footerData}
        setFooterData={setFooterData}
      />
    </Box>
  );
};

EditHomeComDefault.propTypes = templateProps;

export default EditHomeComDefault;
