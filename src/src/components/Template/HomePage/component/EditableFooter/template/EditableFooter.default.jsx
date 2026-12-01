import {Box, Container, Grid, Typography} from "@mui/material";
import {templateProps} from "../EditableFooter.type.js";
import {useSelector} from "react-redux";
import {getLogoImageSrc, getLogoRadiusStyle} from "../../../../../../utils/logoSettings.js";


const EditableFooterDefault = ({local}) => {
  const logoSettings = useSelector((state) => state.basic.logoSettings);
  const logoSrc = getLogoImageSrc(logoSettings, local?.logo || "/Logo2.png");
  const about = local?.aboutText || "";
  const cols = Array.isArray(local?.columns) ? local.columns : [];
  const copyrightText = local?.copyright || "";

  const colCount = Math.max(1, cols.length);
  const remaining = 12 - 3;
  const colMd = Math.max(2, Math.floor(remaining / colCount));

  return (
    <Box sx={{backgroundColor: "#333", color: "white", py: 4}}>
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="flex-start">
          <Grid item xs={12} md={3}>
            <Box sx={{mb: 2}}>
              <img
                src={logoSrc}
                alt="Logo"
                style={{
                  height: 40,
                  marginBottom: 16,
                  borderRadius: getLogoRadiusStyle(logoSettings),
                  objectFit: "contain",
                }}
              />
            </Box>
            <Typography variant="body2" sx={{mb: 2}}>
              {about}
            </Typography>
          </Grid>

          {cols.map((col, idx) => (
            <Grid item xs={12} md={colMd} key={idx}>
              <Typography variant="h6" fontWeight="bold" color="error" gutterBottom>
                {col?.title || ""}
              </Typography>
              {(col?.links || []).map((l, li) => (
                <Typography variant="body2" sx={{mb: 1}} key={li}>
                  {typeof l === "string" ? l : l?.label || l?.text || ""}
                </Typography>
              ))}
            </Grid>
          ))}
        </Grid>

        <Box
          sx={{
            borderTop: "1px solid #555",
            pt: 3,
            mt: 4,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="body2" color="#999">
            {copyrightText}
          </Typography>
          <Box sx={{display: "flex", gap: 3, flexWrap: "wrap"}}>
            <Typography variant="body2" sx={{color: "#999", cursor: "pointer", "&:hover": {color: "white", textDecoration: "underline"}}}>
              Privacy Policy
            </Typography>
            <Typography variant="body2" color="#999">|</Typography>
            <Typography variant="body2" sx={{color: "#999", cursor: "pointer", "&:hover": {color: "white", textDecoration: "underline"}}}>
              Terms and Conditions
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

EditableFooterDefault.propTypes = templateProps;

export default EditableFooterDefault;
