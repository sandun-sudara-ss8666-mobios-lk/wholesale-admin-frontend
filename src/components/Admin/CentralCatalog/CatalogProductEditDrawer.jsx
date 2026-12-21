import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Button, Chip, CircularProgress, Stack } from "@mui/material";
import {
  RestartAlt as ResetIcon,
  SaveOutlined as SaveIcon,
  VisibilityOutlined as PreviewIcon,
} from "@mui/icons-material";
import ReusableDrawer from "../../Drawer/ReusableDrawer";
import VendorAddNewProduct from "../../../pages/Vendor/AddNewProduct/VendorAddNewProduct";

const EDIT_FORM_ID = "central-catalog-edit-product-form";

const INITIAL_FORM_STATE = {
  loading: true,
  loadError: "",
  isSubmitting: false,
  productTitle: "",
  sku: "",
  onPreview: null,
};

/**
 * Wide right-side drawer for editing a Central Master Product without leaving the catalog list.
 */
export default function CatalogProductEditDrawer({ open, product, onClose, onSaved }) {
  const productId = product?.id ?? null;
  const [resetTick, setResetTick] = useState(0);
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);

  useEffect(() => {
    if (!open) {
      setFormState(INITIAL_FORM_STATE);
      setResetTick(0);
    } else {
      setFormState((prev) => ({
        ...INITIAL_FORM_STATE,
        productTitle: product?.title || "",
        sku: product?.sku || (productId ? `AZ-CAT-${productId}` : ""),
        loading: prev.loading,
      }));
    }
  }, [open, productId, product?.title, product?.sku]);

  const handleStateChange = useCallback((nextState) => {
    setFormState(nextState);
  }, []);

  const handleClose = () => {
    if (formState.isSubmitting) return;
    onClose?.();
  };

  const handleReset = () => {
    if (formState.isSubmitting) return;
    setFormState((prev) => ({ ...prev, loading: true, loadError: "" }));
    setResetTick((tick) => tick + 1);
  };

  const displayTitle = formState.productTitle || product?.title || "Edit Master Product";
  const displaySku = formState.sku || product?.sku || (productId ? `AZ-CAT-${productId}` : "");
  const actionsDisabled = formState.loading || formState.isSubmitting || Boolean(formState.loadError);

  const footer = (
    <Stack
      direction={{ xs: "column-reverse", sm: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "stretch", sm: "center" }}
      spacing={1.25}
    >
      <Button
        variant="outlined"
        onClick={handleClose}
        disabled={formState.isSubmitting}
        sx={{
          textTransform: "none",
          fontWeight: 600,
          borderRadius: 1.5,
          bgcolor: "#FFFFFF",
          borderColor: "#CBD5E1",
          color: "#334155",
          px: 2.25,
          "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
        }}
      >
        Cancel
      </Button>

      <Stack
        direction={{ xs: "column-reverse", sm: "row" }}
        spacing={1.25}
        alignItems={{ xs: "stretch", sm: "center" }}
      >
        <Button
          variant="outlined"
          startIcon={<ResetIcon fontSize="small" />}
          onClick={handleReset}
          disabled={actionsDisabled}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 1.5,
            bgcolor: "#FFFFFF",
            borderColor: "#CBD5E1",
            color: "#334155",
            "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
          }}
        >
          Reset
        </Button>

        <Button
          variant="outlined"
          startIcon={<PreviewIcon fontSize="small" />}
          onClick={() => formState.onPreview?.()}
          disabled={actionsDisabled}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 1.5,
            bgcolor: "#FFFFFF",
            borderColor: "primary.main",
            color: "primary.dark",
            "&:hover": { borderColor: "primary.dark", bgcolor: "#F0FDFF" },
          }}
        >
          Preview
        </Button>

        <Button
          type="submit"
          form={EDIT_FORM_ID}
          variant="contained"
          disabled={actionsDisabled}
          startIcon={
            formState.isSubmitting ? (
              <CircularProgress size={16} sx={{ color: "#FFFFFF" }} />
            ) : (
              <SaveIcon fontSize="small" />
            )
          }
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: 1.5,
            px: 3,
          }}
        >
          {formState.isSubmitting ? "Saving..." : "Save Product"}
        </Button>
      </Stack>
    </Stack>
  );

  return (
    <ReusableDrawer
      open={open}
      onClose={handleClose}
      mode="edit"
      busy={formState.isSubmitting}
      width={{ xs: "100%", sm: "94vw", md: 960, lg: 1140, xl: 1240 }}
      title={displayTitle}
      subtitle={
        productId
          ? `Edit master catalog details${displaySku ? ` · SKU: ${displaySku}` : ""}`
          : undefined
      }
      headerBadge={
        productId ? (
          <Chip
            label={`ID: ${productId}`}
            size="small"
            sx={{
              height: 22,
              fontWeight: 600,
              fontSize: "0.72rem",
              bgcolor: "#F8FAFC",
              color: "#334155",
              border: "1px solid #CBD5E1",
            }}
          />
        ) : undefined
      }
      footer={footer}
    >
      {open && productId ? (
        <VendorAddNewProduct
          key={`${productId}-${resetTick}`}
          masterCatalog
          productId={productId}
          drawerMode
          formId={EDIT_FORM_ID}
          onClose={handleClose}
          onSaved={onSaved}
          onStateChange={handleStateChange}
        />
      ) : null}
    </ReusableDrawer>
  );
}

CatalogProductEditDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func,
};
