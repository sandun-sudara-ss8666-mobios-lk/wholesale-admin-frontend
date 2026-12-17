import React from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import { ArrowForward, LocalOffer, Star } from "@mui/icons-material";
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
          borderRadius: "10px",
          bgcolor: "#FFFFFF",
          border: "1px solid #E2E8F0",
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
          borderRadius: "10px",
          bgcolor: "#FFFFFF",
          border: "1px solid #E2E8F0",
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
        borderRadius: "10px",
        bgcolor: "#FFFFFF",
        border: "1px solid #E2E8F0",
        p: { xs: 1.5, sm: 2.5 },
      }}
    >
      <ProductSection
        key={section.sectionKey}
        title={section.title}
        isEditMode={isEditMode}
        section={section}
        setSections={setSections}
        index={index}
        setIsChanged={setIsChanged}
      />
    </Box>
  );
};

const EditableSectionClassic = ({
  sections,
  isEditMode,
  setSections,
  setIsChanged,
}) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#FF7A00";
  const safeSections = Array.isArray(sections) ? sections : [];

  return (
    <Box>
      {safeSections.map((section, index) => {
        const isCenter = section.alignment === "center";
        const isRight = section.alignment === "right";

        return (
          <React.Fragment key={section.sectionKey || index}>
            <Container
              maxWidth="xl"
              disableGutters
              sx={{ mb: { xs: 3, md: 4 } }}
            >
              {/* Classic Retail Section Header */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  textAlign: isCenter ? "center" : isRight ? "right" : "left",
                  gap: 1.5,
                  mb: 2,
                  pb: 1,
                  borderBottom: `2px solid ${primaryColor}`,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, minWidth: 0 }}>
                  {/* Left Solid Accent Bar */}
                  <Box
                    sx={{
                      width: 5,
                      height: 24,
                      bgcolor: primaryColor,
                      borderRadius: "3px",
                    }}
                  />
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: "#0F172A",
                      fontSize: { xs: "1.05rem", md: "1.25rem" },
                      letterSpacing: "-0.01em",
                      textTransform: "uppercase",
                    }}
                  >
                    {section.title || "Catalog Section"}
                  </Typography>
                </Box>

                {/* Classic "View All" link */}
                <Button
                  size="small"
                  endIcon={<ArrowForward sx={{ fontSize: 15 }} />}
                  sx={{
                    color: primaryColor,
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    textTransform: "none",
                    flexShrink: 0,
                    "&:hover": { bgcolor: `${primaryColor}10` },
                  }}
                >
                  View All
                </Button>
              </Box>

              <SectionPreview
                section={section}
                index={index}
                isEditMode={isEditMode}
                setSections={setSections}
                setIsChanged={setIsChanged}
              />
            </Container>

          </React.Fragment>
        );
      })}
    </Box>
  );
};

EditableSectionClassic.propTypes = templateProps;

export default EditableSectionClassic;
