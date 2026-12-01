import { Box, Container } from "@mui/material";
import EditableFeatureSection from "../component/EditableFeatureSection";
import EditableFooter from "../component/EditableFooter";
import EditableHeader from "../component/EditableHeader";
import EditableBannerBlack from "../component/EditableBannerBlack.jsx";
import EditableSection from "../component/EditableSection";
import {templateProps} from "../EditHomeCom.type.js";

const EditHomeComBlack = ({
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
        bgcolor: "#0A0A0A",
        color: "#FFFFFF",
        position: "relative",
      }}
    >
      <EditableHeader
        ref={headerRef}
        isEditMode={isEditMode}
        headerData={headerData}
        setHeaderData={setHeaderData}
        onRequestCreatePage={onRequestCreatePage}
        selectedColorPalette={selectedColorPalette}
        templateName="black"
      />
      <Container maxWidth="xl" sx={{ my: 2 }}>
        <EditableBannerBlack
          ref={bannerRef}
          isEditMode={isEditMode}
          bannerData={bannerData}
          setBannerData={setBannerData}
          selectedColorPalette={selectedColorPalette}
          setIsChanged={setIsChanged}
        />
      </Container>
      {/* Features Strip - Under Hero/Banner */}
      {featurePosition !== "above_footer" && (
        <EditableFeatureSection
          ref={featuresRef}
          isEditMode={isEditMode}
          features={featuresData}
          setFeatures={setFeaturesData}
          templateName="black"
          selectedColorPalette={selectedColorPalette}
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
          templateName="black"
          selectedColorPalette={selectedColorPalette}
        />
      )}
      <EditableFooter
        ref={footerRef}
        isEditMode={isEditMode}
        footerData={footerData}
        setFooterData={setFooterData}
        templateName="black"
        selectedColorPalette={selectedColorPalette}
      />
    </Box>
  );
};

EditHomeComBlack.propTypes = templateProps;

export default EditHomeComBlack;
