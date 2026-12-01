import React from "react";
import { Box, Button, Chip, Container, Typography } from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import { templateProps } from "../EditableSection.type.js";
import PromotionsSection from "../../PromotionsSection.jsx";
import ProductSection from "../../ProductSection.jsx";
import VideoSection from "../../VideoSection.jsx";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { useSelector } from "react-redux";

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
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.05)",
          bgcolor: "#FFFFFF",
          p: { xs: 1.5, sm: 2.5 },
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
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.05)",
          bgcolor: "#FFFFFF",
          p: { xs: 1.5, sm: 2.5 },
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
        borderRadius: "20px",
        bgcolor: "transparent",
      }}
    >
      <ProductSection key={section.sectionKey} title={section.title} />
    </Box>
  );
};

const EditableSectionModern = ({
  sections,
  isEditMode,
  setSections,
  setIsChanged,
}) => {
  const safeSections = Array.isArray(sections) ? sections : [];
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";

  return (
    <Box sx={{ width: "100%", py: 2 }}>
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
            sx={{ mb: { xs: 2, md: 3 }, px: { xs: 1.5, sm: 2 } }}
            key={section.sectionKey || index}
          >
            {/* Modern Section Header */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: isCenter ? "column" : "row" },
                alignItems: isCenter ? "center" : { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                textAlign: isCenter ? "center" : "left",
                gap: 1.5,
                mb: 2,
                pb: 1.5,
                borderBottom: "1.5px solid rgba(226, 232, 240, 0.7)",
              }}
            >
              <Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 900,
                    letterSpacing: "-0.02em",
                    color: "#0F172A",
                    fontSize: { xs: "1.35rem", sm: "1.65rem" },
                  }}
                >
                  {section.title}
                </Typography>
              </Box>

              {!isCenter && section.type !== "VIDEO" && (
                <Button
                  endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: "50px",
                    px: 2,
                    py: 0.6,
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: primaryColor,
                    bgcolor: "rgba(14, 165, 233, 0.08)",
                    textTransform: "none",
                    "&:hover": {
                      bgcolor: "rgba(14, 165, 233, 0.15)",
                    },
                  }}
                >
                  View All
                </Button>
              )}
            </Box>

            {/* Section Content Preview */}
            <SectionPreview
              key={section.sectionKey}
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

EditableSectionModern.propTypes = templateProps;

export default EditableSectionModern;
