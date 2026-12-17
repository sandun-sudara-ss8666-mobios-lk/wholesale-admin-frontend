import PropTypes from "prop-types";
import {
  Box,
  Chip,
  Collapse,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  CalendarTodayOutlined as CalendarIcon,
  KeyboardArrowDown as ExpandIcon,
  KeyboardArrowUp as CollapseIcon,
} from "@mui/icons-material";
import CatalogProductCard from "./CatalogProductCard";

export default function CatalogDateSection({
  section,
  collapsed,
  onToggleCollapse,
  sectionRef,
  highlightId,
  highlightCardRef,
  onViewProduct,
  onEditProduct,
}) {
  const accentColor = section.isToday ? "#0284C7" : "#475569";

  return (
    <Box ref={sectionRef} sx={{ mb: 3.5 }}>
      {/* Date Section Header */}
      <Paper
        elevation={0}
        onClick={() => onToggleCollapse(section.key)}
        role="button"
        tabIndex={0}
        aria-expanded={!collapsed}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleCollapse(section.key);
          }
        }}
        sx={{
          px: { xs: 1.75, sm: 2.25 },
          py: 1.4,
          mb: collapsed ? 0 : 2,
          borderRadius: 2.5,
          border: section.isToday ? "1px solid #BAE6FD" : "1px solid #E2E8F0",
          borderLeft: `4px solid ${section.isToday ? "#0284C7" : "#94A3B8"}`,
          bgcolor: section.isToday ? "#F8FCFF" : "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
          cursor: "pointer",
          userSelect: "none",
          transition: "background-color 0.15s, border-color 0.15s",
          "&:hover": {
            bgcolor: section.isToday ? "#F0F9FF" : "#F8FAFC",
          },
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: section.isToday ? alpha("#0284C7", 0.12) : "#F1F5F9",
              color: accentColor,
            }}
          >
            <CalendarIcon sx={{ fontSize: 18 }} />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="subtitle1" fontWeight={800} color="#0F172A" sx={{ lineHeight: 1.25 }}>
                {section.title}
              </Typography>
              {section.isToday && (
                <Chip
                  label="Latest"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    bgcolor: alpha("#0284C7", 0.12),
                    color: "#0369A1",
                  }}
                />
              )}
            </Stack>
            <Typography variant="caption" color="#64748B" sx={{ display: "block", mt: 0.15 }}>
              {section.subtitle} · Added by Main Vendor
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip
            label={`${section.totalCount} ${section.totalCount === 1 ? "Product" : "Products"}`}
            size="small"
            sx={{
              height: 24,
              fontWeight: 700,
              fontSize: "0.74rem",
              bgcolor: "#F1F5F9",
              color: "#334155",
            }}
          />

          {section.newCount > 0 && (
            <Chip
              label={`${section.newCount} New`}
              size="small"
              sx={{
                height: 24,
                fontWeight: 700,
                fontSize: "0.74rem",
                bgcolor: alpha("#0284C7", 0.12),
                color: "#0369A1",
              }}
            />
          )}

          {section.notAddedCount > 0 && (
            <Chip
              label={`${section.notAddedCount} Not Added`}
              size="small"
              sx={{
                height: 24,
                fontWeight: 700,
                fontSize: "0.74rem",
                bgcolor: "#F1F5F9",
                color: "#475569",
              }}
            />
          )}

          {section.draftCount > 0 && (
            <Chip
              label={`${section.draftCount} Draft`}
              size="small"
              sx={{
                height: 24,
                fontWeight: 700,
                fontSize: "0.74rem",
                bgcolor: "#E0E7FF",
                color: "#3730A3",
              }}
            />
          )}

          {section.publishedCount > 0 && (
            <Chip
              label={`${section.publishedCount} Published`}
              size="small"
              sx={{
                height: 24,
                fontWeight: 700,
                fontSize: "0.74rem",
                bgcolor: alpha("#059669", 0.12),
                color: "#059669",
              }}
            />
          )}

          <Tooltip title={collapsed ? "Expand section" : "Collapse section"}>
            <IconButton
              size="small"
              aria-label={collapsed ? `Expand ${section.title}` : `Collapse ${section.title}`}
              sx={{ color: "#64748B" }}
            >
              {collapsed ? <ExpandIcon fontSize="small" /> : <CollapseIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Paper>

      {/* Product Grid for this Date Section */}
      <Collapse in={!collapsed} timeout="auto" unmountOnExit={false}>
        <Grid container spacing={2.5}>
          {section.items.map((item) => {
            const isHighlighted = Boolean(highlightId) && String(item.id) === String(highlightId);

            return (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                lg={3}
                key={item.id}
                ref={isHighlighted ? highlightCardRef : null}
              >
                <CatalogProductCard
                  item={item}
                  isHighlighted={isHighlighted}
                  onView={onViewProduct}
                  onEdit={onEditProduct}
                />
              </Grid>
            );
          })}
        </Grid>
      </Collapse>
    </Box>
  );
}

CatalogDateSection.propTypes = {
  section: PropTypes.shape({
    key: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    shortLabel: PropTypes.string.isRequired,
    subtitle: PropTypes.string.isRequired,
    isToday: PropTypes.bool,
    isYesterday: PropTypes.bool,
    totalCount: PropTypes.number.isRequired,
    newCount: PropTypes.number.isRequired,
    notAddedCount: PropTypes.number,
    draftCount: PropTypes.number,
    publishedCount: PropTypes.number.isRequired,
    items: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  collapsed: PropTypes.bool,
  onToggleCollapse: PropTypes.func.isRequired,
  sectionRef: PropTypes.oneOfType([PropTypes.func, PropTypes.shape({ current: PropTypes.any })]),
  highlightId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  highlightCardRef: PropTypes.oneOfType([PropTypes.func, PropTypes.shape({ current: PropTypes.any })]),
  onViewProduct: PropTypes.func.isRequired,
  onEditProduct: PropTypes.func.isRequired,
};
