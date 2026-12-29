import PropTypes from "prop-types";
import { useId } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

const SIZE_WIDTHS = {
  sm: { xs: "100%", sm: 440 },
  md: { xs: "100%", sm: 600 },
  lg: { xs: "100%", sm: 740, md: 860 },
  xl: { xs: "100%", sm: 840, md: 1000 },
};

const MODE_META = {
  view: { label: "View", color: "#0284C7", bgcolor: alpha("#0284C7", 0.1) },
  edit: { label: "Edit", color: "#D97706", bgcolor: alpha("#D97706", 0.12) },
  add: { label: "Add", color: "#059669", bgcolor: alpha("#059669", 0.12) },
};

/**
 * Reusable right-side Drawer shell for View, Edit, and Add workflows across pages.
 * Explicitly overrides the global sidebar Drawer paper styles and sits above the fixed Header.
 */
export default function ReusableDrawer({
  open,
  onClose,
  anchor = "right",
  variant = "temporary",
  mode = "view",
  title,
  titleSx,
  subtitle,
  subtitleSx,
  headerBadge,
  headerActions,
  showModeBadge = false,
  size = "md",
  width,
  loading = false,
  loadingText = "Loading details...",
  error = null,
  onRetry,
  busy = false,
  formId,
  primaryAction,
  secondaryAction,
  footer,
  hideFooter = false,
  keepMounted = false,
  ModalProps,
  paperSx,
  headerSx,
  bodySx,
  footerSx,
  children,
}) {
  const resolvedWidth = width ?? SIZE_WIDTHS[size] ?? SIZE_WIDTHS.md;
  const modeMeta = MODE_META[mode] || MODE_META.view;
  const titleId = useId();

  const handleClose = () => {
    if (busy) return;
    onClose?.();
  };

  const renderFooter = () => {
    if (hideFooter || footer === null) return null;
    if (footer !== undefined) {
      return (
        <>
          <Divider />
          <Box
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              bgcolor: "background.paper",
              flexShrink: 0,
              ...footerSx,
            }}
          >
            {footer}
          </Box>
        </>
      );
    }

    const hasPrimary = Boolean(primaryAction);
    const showSecondary = secondaryAction !== null && (Boolean(secondaryAction) || hasPrimary);
    const secondaryLabel = secondaryAction?.label || "Cancel";
    const secondaryOnClick = secondaryAction?.onClick || handleClose;

    const primaryType = primaryAction?.type || (formId && !primaryAction?.onClick ? "submit" : "button");
    const primaryForm = primaryAction?.form || (primaryType === "submit" ? formId : undefined);
    const isPrimaryBusy = Boolean(busy || primaryAction?.loading);

    if (!showSecondary && !hasPrimary) return null;

    return (
      <>
        <Divider />
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          justifyContent="flex-end"
          alignItems={{ xs: "stretch", sm: "center" }}
          spacing={1.25}
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            bgcolor: "background.paper",
            flexShrink: 0,
            ...footerSx,
          }}
        >
          {showSecondary && (
            <Button
              variant={secondaryAction?.variant || "outlined"}
              color={secondaryAction?.color || "inherit"}
              disabled={Boolean(busy || secondaryAction?.disabled)}
              onClick={secondaryOnClick}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderColor: "#CBD5E1",
                color: "#334155",
                "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
              }}
            >
              {secondaryLabel}
            </Button>
          )}

          {hasPrimary && (
            <Button
              type={primaryType}
              form={primaryForm}
              variant={primaryAction.variant || "contained"}
              color={primaryAction.color || "primary"}
              disabled={Boolean(isPrimaryBusy || primaryAction.disabled)}
              onClick={primaryAction.onClick}
              startIcon={
                primaryAction.loading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  primaryAction.startIcon
                )
              }
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {primaryAction.label}
            </Button>
          )}
        </Stack>
      </>
    );
  };

  return (
    <Drawer
      anchor={anchor}
      variant={variant}
      open={open}
      onClose={handleClose}
      keepMounted={keepMounted}
      ModalProps={ModalProps}
      sx={{ zIndex: (theme) => theme.zIndex.modal }}
      PaperProps={{
        role: variant === "temporary" ? "dialog" : undefined,
        "aria-modal": variant === "temporary" ? true : undefined,
        "aria-labelledby": title ? titleId : undefined,
        sx: {
          width: resolvedWidth,
          maxWidth: "100vw",
          bgcolor: "background.paper",
          color: "text.primary",
          backgroundImage: "none",
          borderRight: "none",
          borderLeft: "1px solid",
          borderColor: "divider",
          boxShadow: (theme) => theme.shadows[5],
          display: "flex",
          flexDirection: "column",
          ...paperSx,
        },
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          bgcolor: "background.paper",
          flexShrink: 0,
          ...headerSx,
        }}
      >
        <IconButton
          aria-label="Close drawer"
          onClick={handleClose}
          disabled={busy}
          sx={{
            flexShrink: 0,
            width: 40,
            height: 40,
            color: "#334155",
            border: "1px solid #94A3B8",
            bgcolor: "#FFFFFF",
            "&:hover": { bgcolor: "#F8FAFC", color: "#0F172A" },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {showModeBadge && (
              <Chip
                label={modeMeta.label}
                size="small"
                sx={{
                  height: 22,
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  bgcolor: modeMeta.bgcolor,
                  color: modeMeta.color,
                }}
              />
            )}
            {title && (
              <Typography
                id={titleId}
                component="h2"
                variant="h6"
                fontWeight={700}
                color="#0F172A"
                sx={{ fontSize: 20, lineHeight: 1.3, wordBreak: "break-word", ...titleSx }}
              >
                {title}
              </Typography>
            )}
            {headerBadge}
          </Stack>

          {subtitle && (
            <Typography
              variant="body2"
              color="#64748B"
              sx={{ mt: 0.4, lineHeight: 1.45, wordBreak: "break-word", ...subtitleSx }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {headerActions && (
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
            {headerActions}
          </Stack>
        )}
      </Stack>

      <Divider />

      {/* Scrollable Body */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          p: { xs: 2, sm: 3 },
          bgcolor: "#F8FAFC",
          ...bodySx,
        }}
      >
        {loading ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1.5}
            sx={{ minHeight: 280, py: 6 }}
          >
            <CircularProgress size={36} sx={{ color: "#0284C7" }} />
            <Typography variant="body2" color="#64748B">
              {loadingText}
            </Typography>
          </Stack>
        ) : (
          <Stack spacing={2}>
            {error && (
              <Alert
                severity="error"
                action={
                  onRetry ? (
                    <Button color="inherit" size="small" onClick={onRetry}>
                      Retry
                    </Button>
                  ) : undefined
                }
              >
                {error}
              </Alert>
            )}
            {children}
          </Stack>
        )}
      </Box>

      {/* Footer */}
      {renderFooter()}
    </Drawer>
  );
}

ReusableDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  anchor: PropTypes.oneOf(["left", "right", "top", "bottom"]),
  variant: PropTypes.oneOf(["permanent", "persistent", "temporary"]),
  mode: PropTypes.oneOf(["view", "edit", "add"]),
  title: PropTypes.node,
  titleSx: PropTypes.object,
  subtitle: PropTypes.node,
  subtitleSx: PropTypes.object,
  headerBadge: PropTypes.node,
  headerActions: PropTypes.node,
  showModeBadge: PropTypes.bool,
  size: PropTypes.oneOf(["sm", "md", "lg", "xl"]),
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string, PropTypes.object]),
  loading: PropTypes.bool,
  loadingText: PropTypes.string,
  error: PropTypes.node,
  onRetry: PropTypes.func,
  busy: PropTypes.bool,
  formId: PropTypes.string,
  primaryAction: PropTypes.shape({
    label: PropTypes.node.isRequired,
    onClick: PropTypes.func,
    loading: PropTypes.bool,
    disabled: PropTypes.bool,
    color: PropTypes.string,
    variant: PropTypes.string,
    startIcon: PropTypes.node,
    type: PropTypes.oneOf(["button", "submit", "reset"]),
    form: PropTypes.string,
  }),
  secondaryAction: PropTypes.shape({
    label: PropTypes.node,
    onClick: PropTypes.func,
    disabled: PropTypes.bool,
    color: PropTypes.string,
    variant: PropTypes.string,
  }),
  footer: PropTypes.node,
  hideFooter: PropTypes.bool,
  keepMounted: PropTypes.bool,
  ModalProps: PropTypes.object,
  paperSx: PropTypes.object,
  headerSx: PropTypes.object,
  bodySx: PropTypes.object,
  footerSx: PropTypes.object,
  children: PropTypes.node,
};
