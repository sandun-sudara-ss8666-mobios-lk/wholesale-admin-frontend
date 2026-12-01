import PropTypes from "prop-types";
import { Box, Button, Container, Typography } from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import { templateProps } from "../EditableSection.type.js";
import PromotionsSection from "../../PromotionsSection.jsx";
import ProductSection from "../../ProductSection.jsx";
import VideoSection from "../../VideoSection.jsx";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { useSelector } from "react-redux";
import { LUMIERE_SAMPLE_PRODUCTS } from "../../../minimalistProducts.js";

const SectionPreview = ({
  section,
  index,
  isEditMode,
  setSections,
  setIsChanged,
}) => {
  if (section.type === "PROMOTION") {
    return (
      <Box
        sx={{
          borderRadius: "24px",
          overflow: "hidden",
          border: "1px solid rgba(226, 218, 208, 0.5)",
          boxShadow: "0 10px 30px -10px rgba(42, 33, 27, 0.05)",
          bgcolor: "#FFFFFF",
          p: { xs: 2, sm: 3 },
        }}
      >
        <PromotionsSection
          key={section.sectionKey}
          title={section.title}
          isEditMode={isEditMode}
          section={section}
          setSections={setSections}
          images={section.props?.images ?? []}
          index={index}
          setIsChanged={setIsChanged}
        />
      </Box>
    );
  }

  if (section.type === "VIDEO") {
    return (
      <Box
        sx={{
          borderRadius: "24px",
          overflow: "hidden",
          border: "1px solid rgba(226, 218, 208, 0.5)",
          boxShadow: "0 10px 30px -10px rgba(42, 33, 27, 0.05)",
          bgcolor: "#FFFFFF",
          p: { xs: 2, sm: 3 },
        }}
      >
        <VideoSection
          key={section.sectionKey}
          title={section.title}
          isEditMode={isEditMode}
          section={section}
          setSections={setSections}
          videos={section.props?.videos ?? []}
          index={index}
          setIsChanged={setIsChanged}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        borderRadius: "24px",
        bgcolor: "transparent",
      }}
    >
      <ProductSection
        key={section.sectionKey}
        title={section.title}
        products={section.props?.products || LUMIERE_SAMPLE_PRODUCTS}
      />
    </Box>
  );
};

SectionPreview.propTypes = {
  section: PropTypes.shape({
    type: PropTypes.string,
    sectionKey: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    props: PropTypes.shape({
      images: PropTypes.array,
      videos: PropTypes.array,
      products: PropTypes.array,
    }),
  }).isRequired,
  index: PropTypes.number.isRequired,
  isEditMode: PropTypes.bool,
  setSections: PropTypes.func,
  setIsChanged: PropTypes.func,
};

const EditableSectionMinimalist = ({
  sections,
  isEditMode,
  setSections,
  setIsChanged,
}) => {
  const safeSections = Array.isArray(sections) ? sections : [];
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#C48464";

  return (
    <Box sx={{ width: "100%", py: 3 }}>
      {safeSections.map((section, index) => {
        if (!isEditMode && section.type === "VIDEO") {
          const validVideos = (section.props?.videos || []).filter((v) =>
            Boolean(v?.url && typeof v.url === "string" && v.url.trim())
          );
          if (validVideos.length === 0) return null;
        }

        const isCenter = section.alignment === "center";

        return (
          <Container
            maxWidth="xl"
            sx={{ mb: { xs: 4, md: 6 }, px: { xs: 2, sm: 3, md: 5 } }}
            key={section.sectionKey || index}
          >
            {/* Minimalist Editorial Section Header */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: isCenter ? "column" : "row" },
                alignItems: isCenter ? "center" : { xs: "flex-start", sm: "flex-end" },
                justifyContent: "space-between",
                textAlign: isCenter ? "center" : "left",
                gap: 1.5,
                mb: 3,
                pb: 1.5,
                borderBottom: "1px solid rgba(226, 218, 208, 0.4)",
              }}
            >
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 600,
                    fontSize: { xs: "1.45rem", sm: "1.85rem", md: "2.1rem" },
                    color: "#1F1B18",
                    fontFamily: "'Playfair Display', serif, sans-serif",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {section.title}
                </Typography>
              </Box>

              <Button
                endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                sx={{
                  color: "#1F1B18",
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: "0.88rem",
                  letterSpacing: "0.02em",
                  "&:hover": {
                    color: primaryColor,
                    backgroundColor: "transparent",
                  },
                }}
              >
                Explore All
              </Button>
            </Box>

            {/* Section Content */}
            <SectionPreview
              section={section}
              index={index}
              isEditMode={isEditMode}
              setSections={setSections}
              setIsChanged={setIsChanged}
            />
          </Container>
        );
      })}
    </Box>
  );
};

EditableSectionMinimalist.displayName = "EditableSectionMinimalist";
EditableSectionMinimalist.propTypes = templateProps;

export default EditableSectionMinimalist;
