import { useState, useEffect, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  BrokenImageOutlined as BrokenImageIcon,
  CheckCircleOutline as SuccessIcon,
  Close as CloseIcon,
  CloudUpload as UploadIcon,
  DeleteOutline as DeleteIcon,
  Download as DownloadIcon,
  ErrorOutline as ErrorIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  HelpOutline as HelpIcon,
  Refresh as RetryIcon,
  UploadFile as CsvFileIcon,
} from "@mui/icons-material";
import { apiGet, apiPost } from "../../../api/apiManager";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { savedCurrencyOptions } from "../../../utils/exchangeRates";
import {
  CSV_TEMPLATE_COLUMNS,
  buildAndValidateCatalogRow,
  generateSampleCsv,
  markDuplicateCatalogRows,
  parseCsvText,
} from "../../../utils/catalogCsvImport";
import { showAlterToast } from "../../../utils/swalHelper";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getRowStatusBadge(row) {
  switch (row.importStatus) {
    case "IMPORTED":
      return { label: "Imported", bgcolor: "#DCFCE7", color: "#15803D" };
    case "IMPORTING":
      return { label: "Importing...", bgcolor: "#DBEAFE", color: "#1D4ED8" };
    case "FAILED":
      return { label: "Failed", bgcolor: "#FEE2E2", color: "#B91C1C" };
    case "DUPLICATE":
      return { label: "Duplicate", bgcolor: "#FFEDD5", color: "#C2410C" };
    case "INVALID":
      return { label: "Invalid", bgcolor: "#FEF3C7", color: "#B45309" };
    default:
      return { label: "Ready", bgcolor: "#E0F2FE", color: "#0369A1" };
  }
}

export default function BulkCatalogImportModal({ open, onClose, onImported }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [metadataLoading, setMetadataLoading] = useState(false);
  const [metadata, setMetadata] = useState({
    categories: [],
    subCategoriesByCatId: {},
    brands: [],
    savedCurrencies: [],
  });

  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState("");
  const [rows, setRows] = useState([]);
  const [existingProducts, setExistingProducts] = useState([]);
  const [filterMode, setFilterMode] = useState("ALL"); // ALL | READY | ISSUES
  const [guideOpen, setGuideOpen] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState({});

  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0 });

  // Load categories, brands, saved currencies & existing master products when opened
  useEffect(() => {
    if (!open) return;

    let active = true;
    setMetadataLoading(true);
    setParseError("");

    const loadExistingProducts = async () => {
      try {
        const firstPage = await WholesaleCatalogService.getMasterProducts({ page: 1, limit: 100 });
        const firstItems = firstPage?.data?.items || [];
        const total = Number(firstPage?.data?.total || firstItems.length);
        const totalPages = Math.min(20, Math.ceil(total / 100));
        if (totalPages <= 1) return firstItems;

        const restPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, idx) =>
            WholesaleCatalogService.getMasterProducts({ page: idx + 2, limit: 100 })
              .then((res) => res?.data?.items || [])
              .catch(() => [])
          )
        );
        return [...firstItems, ...restPages.flat()];
      } catch {
        return [];
      }
    };

    Promise.all([
      apiPost({ path: "/categories/list", requestBody: {} }).catch(() => ({ data: { data: [] } })),
      apiGet({ path: "/brands/list" }).catch(() => ({ data: { data: [] } })),
      apiGet({ path: "/exchange-rates" }).catch(() => ({ data: { rates: {} } })),
      loadExistingProducts(),
    ])
      .then(async ([catRes, brandRes, rateRes, catalogItems]) => {
        if (!active) return;

        const categories = catRes?.data?.data || [];
        const brands = brandRes?.data?.data || [];
        const savedCurrencies = savedCurrencyOptions(rateRes?.data?.rates || {}).map(
          (c) => c.value
        );

        // Preload first category's sub-categories for a realistic downloadable template
        const subCategoriesByCatId = {};
        if (categories[0]?.id) {
          try {
            const subRes = await apiPost({
              path: "/sub-category/list",
              requestBody: { category_id: categories[0].id },
            });
            subCategoriesByCatId[String(categories[0].id)] = subRes?.data?.data || [];
          } catch {
            subCategoriesByCatId[String(categories[0].id)] = [];
          }
        }

        if (active) {
          setExistingProducts(catalogItems || []);
          setMetadata({
            categories,
            subCategoriesByCatId,
            brands,
            savedCurrencies,
          });
        }
      })
      .finally(() => {
        if (active) setMetadataLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  const handleReset = useCallback(() => {
    setFileName("");
    setParseError("");
    setRows([]);
    setFilterMode("ALL");
    setBrokenThumbs({});
    setImportProgress({ done: 0, total: 0 });
  }, []);

  const handleCloseModal = () => {
    if (importing) return;
    handleReset();
    onClose();
  };

  const handleDownloadTemplate = () => {
    const csvContent = generateSampleCsv(metadata);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `central_catalog_bulk_template_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileSelected = async (event) => {
    const file = event.target?.files?.[0] || event.dataTransfer?.files?.[0];
    if (event.target) event.target.value = "";
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv") && !file.type.includes("csv")) {
      setParseError("Please upload a valid .csv file.");
      return;
    }

    setParsing(true);
    setParseError("");
    setFileName(file.name);
    setRows([]);
    setBrokenThumbs({});

    try {
      const text = await file.text();
      const { headers, records } = parseCsvText(text);

      if (headers.length === 0 || records.length === 0) {
        setParseError("The uploaded CSV file has no product rows.");
        setParsing(false);
        return;
      }
      if (records.length > 500) {
        setParseError("A CSV upload can contain at most 500 product rows.");
        setParsing(false);
        return;
      }

      // Resolve sub-category hierarchy for every category referenced in the CSV
      const subCategoriesByCatId = { ...metadata.subCategoriesByCatId };
      const neededCatIds = new Set();
      records.forEach(({ raw }) => {
        const query = String(raw.category || "").trim().toLowerCase();
        const foundCat = metadata.categories.find(
          (c) =>
            String(c.id).toLowerCase() === query ||
            String(c.name || "").trim().toLowerCase() === query
        );
        if (foundCat && !subCategoriesByCatId[String(foundCat.id)]) {
          neededCatIds.add(foundCat.id);
        }
      });

      if (neededCatIds.size > 0) {
        await Promise.all(
          Array.from(neededCatIds).map(async (catId) => {
            try {
              const res = await apiPost({
                path: "/sub-category/list",
                requestBody: { category_id: catId },
              });
              subCategoriesByCatId[String(catId)] = res?.data?.data || [];
            } catch {
              subCategoriesByCatId[String(catId)] = [];
            }
          })
        );
      }

      // Resolve 3rd-level sub-sub-categories if any rows include sub_sub_category
      const subSubCategoriesBySubId = {};
      const neededSubIds = new Set();
      records.forEach(({ raw }) => {
        if (!raw.sub_sub_category) return;
        const catQ = String(raw.category || "").trim().toLowerCase();
        const foundCat = metadata.categories.find(
          (c) =>
            String(c.id).toLowerCase() === catQ ||
            String(c.name || "").trim().toLowerCase() === catQ
        );
        if (!foundCat) return;
        const subList = subCategoriesByCatId[String(foundCat.id)] || [];
        const subQ = String(raw.sub_category || "").trim().toLowerCase();
        const foundSub = subList.find(
          (s) =>
            String(s.id).toLowerCase() === subQ ||
            String(s.name || "").trim().toLowerCase() === subQ
        );
        if (foundSub) neededSubIds.add(foundSub.id);
      });

      if (neededSubIds.size > 0) {
        await Promise.all(
          Array.from(neededSubIds).map(async (subId) => {
            try {
              const res = await apiPost({
                path: "/sub-sub-category/list",
                requestBody: { sub_category_id: subId },
              });
              subSubCategoriesBySubId[String(subId)] = res?.data?.data || [];
            } catch {
              subSubCategoriesBySubId[String(subId)] = [];
            }
          })
        );
      }

      // Resolve 4th-level sub-sub-sub-categories if any rows include sub_sub_sub_category
      const subSubSubCategoriesBySubSubId = {};
      const neededSubSubIds = new Set();
      records.forEach(({ raw }) => {
        if (!raw.sub_sub_sub_category || !raw.sub_sub_category) return;
        Object.values(subSubCategoriesBySubId).forEach((list) => {
          const q = String(raw.sub_sub_category || "").trim().toLowerCase();
          const match = list.find(
            (x) =>
              String(x.id).toLowerCase() === q ||
              String(x.name || "").trim().toLowerCase() === q
          );
          if (match) neededSubSubIds.add(match.id);
        });
      });

      if (neededSubSubIds.size > 0) {
        await Promise.all(
          Array.from(neededSubSubIds).map(async (subSubId) => {
            try {
              const res = await apiPost({
                path: "/sub-sub-sub-category/list",
                requestBody: { sub_sub_category_id: subSubId },
              });
              subSubSubCategoriesBySubSubId[String(subSubId)] = res?.data?.data || [];
            } catch {
              subSubSubCategoriesBySubSubId[String(subSubId)] = [];
            }
          })
        );
      }

      const fullMetadata = {
        ...metadata,
        subCategoriesByCatId,
        subSubCategoriesBySubId,
        subSubSubCategoriesBySubSubId,
      };
      setMetadata((prev) => ({ ...prev, subCategoriesByCatId }));

      const validatedRows = await Promise.all(
        records.map(({ rowNumber, raw }) =>
          buildAndValidateCatalogRow(raw, rowNumber, fullMetadata)
        )
      );
      setRows(markDuplicateCatalogRows(validatedRows, existingProducts));
    } catch (err) {
      console.error("Failed to parse CSV:", err);
      setParseError("Could not read or parse the CSV file. Please check the file encoding.");
    } finally {
      setParsing(false);
    }
  };

  const handleRemoveRow = (rowId) => {
    setRows((prev) =>
      markDuplicateCatalogRows(
        prev.filter((r) => r.id !== rowId),
        existingProducts
      )
    );
  };

  const counts = useMemo(() => {
    const summary = { total: rows.length, ready: 0, duplicate: 0, invalid: 0, imported: 0, failed: 0 };
    rows.forEach((r) => {
      if (r.importStatus === "READY") summary.ready += 1;
      else if (r.importStatus === "DUPLICATE") summary.duplicate += 1;
      else if (r.importStatus === "INVALID") summary.invalid += 1;
      else if (r.importStatus === "IMPORTED") summary.imported += 1;
      else if (r.importStatus === "FAILED") summary.failed += 1;
    });
    return summary;
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (filterMode === "READY") {
      return rows.filter((r) => r.importStatus === "READY" || r.importStatus === "IMPORTED");
    }
    if (filterMode === "ISSUES") {
      return rows.filter(
        (r) =>
          r.importStatus === "INVALID" ||
          r.importStatus === "FAILED" ||
          r.importStatus === "DUPLICATE"
      );
    }
    return rows;
  }, [rows, filterMode]);

  const runBatchImport = async (targetStatuses) => {
    const queue = rows.filter((r) => targetStatuses.includes(r.importStatus) && r.payload);
    if (queue.length === 0) return;

    setImporting(true);
    setImportProgress({ done: 0, total: queue.length });
    setRows((prev) =>
      prev.map((row) =>
        queue.some((target) => target.id === row.id)
          ? { ...row, importStatus: "IMPORTING", apiError: "" }
          : row
      )
    );

    let successCount = 0;
    let failCount = 0;
    try {
      const response = await WholesaleCatalogService.createMasterProducts(
        queue.map((row) => row.payload)
      );
      const result = response?.data || response;
      const created = Array.isArray(result?.created) ? result.created : [];
      const failed = Array.isArray(result?.failed) ? result.failed : [];
      const createdByIndex = new Map(created.map((item) => [item.index, item.product]));
      const failedByIndex = new Map(failed.map((item) => [item.index, item]));
      successCount = created.length;
      failCount = failed.length;

      setExistingProducts((prev) => [...prev, ...created.map((item) => item.product)]);
      setRows((prev) =>
        prev.map((row) => {
          const index = queue.findIndex((target) => target.id === row.id);
          if (index < 0) return row;
          const rowFailure = failedByIndex.get(index);
          if (createdByIndex.has(index)) {
            return { ...row, importStatus: "IMPORTED", apiError: "" };
          }
          return {
            ...row,
            importStatus: rowFailure?.status === 409 ? "DUPLICATE" : "FAILED",
            apiError: rowFailure?.message || "Server rejected this product.",
          };
        })
      );
    } catch (err) {
      failCount = queue.length;
      const message =
        err?.response?.data?.message || err?.message || "Bulk upload failed.";
      setRows((prev) =>
        prev.map((row) =>
          queue.some((target) => target.id === row.id)
            ? { ...row, importStatus: "FAILED", apiError: message }
            : row
        )
      );
    } finally {
      setImportProgress({ done: queue.length, total: queue.length });
      setImporting(false);
    }

    if (successCount > 0 && onImported) {
      await onImported();
    }

    if (successCount > 0 && failCount === 0) {
      showAlterToast({
        icon: "success",
        title: `Successfully imported ${successCount} master product${
          successCount > 1 ? "s" : ""
        }.`,
      });
    } else if (successCount > 0 && failCount > 0) {
      showAlterToast({
        icon: "warning",
        title: `Imported ${successCount} product(s); ${failCount} failed.`,
      });
    } else if (failCount > 0) {
      showAlterToast({
        icon: "error",
        title: `All ${failCount} product(s) failed to import. Review row errors below.`,
      });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleCloseModal}
      maxWidth="lg"
      fullWidth
      fullScreen={isMobile}
      scroll="paper"
      PaperProps={{
        sx: { borderRadius: isMobile ? 0 : 2.5, overflow: "hidden" },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          bgcolor: "#FFFFFF",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <CsvFileIcon sx={{ color: "#0284C7", fontSize: 26 }} />
            <Box>
              <Typography variant="h6" fontWeight={700} color="#0F172A">
                Bulk Import Master Products (CSV)
              </Typography>
              <Typography variant="caption" color="#64748B">
                Upload a CSV with product details, pricing, stock, variations, and image URLs.
              </Typography>
            </Box>
          </Stack>

          <IconButton onClick={handleCloseModal} disabled={importing} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      {/* Body */}
      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 2.5, bgcolor: "#F8FAFC" }}>
        <Stack spacing={2.5}>
          {/* Template & Upload Controls */}
          <Paper
            variant="outlined"
            sx={{ p: 2.25, borderRadius: 2, bgcolor: "#FFFFFF", borderColor: "#E2E8F0" }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="#0F172A">
                  1. Download template &amp; upload CSV file
                </Typography>
                <Typography variant="caption" color="#64748B">
                  Pass image URLs (https://...) in <code>thumbnail_url</code> and pipe-separated URLs in{" "}
                  <code>additional_image_urls</code>.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<HelpIcon />}
                  endIcon={guideOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  onClick={() => setGuideOpen((prev) => !prev)}
                  sx={{ textTransform: "none", fontWeight: 600 }}
                >
                  Column Guide
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  disabled={metadataLoading}
                  onClick={handleDownloadTemplate}
                  sx={{ textTransform: "none", fontWeight: 600 }}
                >
                  Download Sample CSV
                </Button>
              </Stack>
            </Stack>

            {/* Collapsible Column & Metadata Guide */}
            <Collapse in={guideOpen}>
              <Box
                sx={{
                  mb: 2,
                  p: 1.75,
                  borderRadius: 1.5,
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                }}
              >
                <Typography variant="caption" fontWeight={700} color="#0F172A" display="block" sx={{ mb: 1 }}>
                  Available Categories ({metadata.categories.length}) &amp; Brands ({metadata.brands.length})
                </Typography>
                <Typography variant="caption" color="#475569" display="block" sx={{ mb: 1.25 }}>
                  <strong>Categories:</strong>{" "}
                  {metadata.categories.length > 0
                    ? metadata.categories.map((c) => c.name).join(", ")
                    : "Loading..."}
                  <br />
                  <strong>Brands:</strong>{" "}
                  {metadata.brands.length > 0
                    ? metadata.brands.map((b) => b.name).join(", ")
                    : "Loading..."}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption" fontWeight={700} color="#0F172A" display="block" sx={{ mb: 0.75 }}>
                  Supported CSV Columns
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                    gap: 0.75,
                    maxHeight: 200,
                    overflowY: "auto",
                  }}
                >
                  {CSV_TEMPLATE_COLUMNS.map((col) => (
                    <Typography key={col.key} variant="caption" color="#475569">
                      <code>{col.key}</code>
                      {col.required ? <strong style={{ color: "#DC2626" }}>*</strong> : ""}: {col.note}
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Collapse>

            {/* File Dropzone */}
            <Box
              component="label"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!importing && !metadataLoading) handleFileSelected(e);
              }}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                p: 3,
                borderRadius: 2,
                border: "1.5px dashed #94A3B8",
                bgcolor: "#F8FAFC",
                cursor: importing || metadataLoading ? "wait" : "pointer",
                textAlign: "center",
                transition: "border-color 0.15s, background-color 0.15s",
                "&:hover": {
                  borderColor: "#0284C7",
                  bgcolor: alpha("#0284C7", 0.04),
                },
              }}
            >
              <input
                type="file"
                hidden
                accept=".csv,text/csv"
                disabled={importing || metadataLoading || parsing}
                onChange={handleFileSelected}
              />
              {metadataLoading || parsing ? (
                <Stack alignItems="center" spacing={1}>
                  <CircularProgress size={26} sx={{ color: "#0284C7" }} />
                  <Typography variant="body2" color="#475569">
                    {metadataLoading ? "Loading catalog categories & brands..." : "Parsing and validating CSV rows..."}
                  </Typography>
                </Stack>
              ) : (
                <>
                  <UploadIcon sx={{ fontSize: 34, color: "#0284C7", mb: 0.75 }} />
                  <Typography variant="subtitle2" fontWeight={700} color="#0F172A">
                    {fileName ? `Selected: ${fileName} (click or drop to replace)` : "Click to upload or drag & drop your CSV file"}
                  </Typography>
                  <Typography variant="caption" color="#64748B" sx={{ mt: 0.25 }}>
                    UTF-8 CSV with all master catalog fields and direct image URLs
                  </Typography>
                </>
              )}
            </Box>

            {parseError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {parseError}
              </Alert>
            )}
          </Paper>

          {/* Progress Bar during Import */}
          {importing && (
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: "#FFFFFF" }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography variant="subtitle2" fontWeight={700} color="#0F172A">
                  Uploading products to Central Catalog...
                </Typography>
                <Typography variant="caption" fontWeight={700} color="#0284C7">
                  {importProgress.done} / {importProgress.total}
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={
                  importProgress.total > 0
                    ? (importProgress.done / importProgress.total) * 100
                    : 0
                }
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Paper>
          )}

          {/* Parsed Rows Preview Table */}
          {rows.length > 0 && (
            <Paper
              variant="outlined"
              sx={{ borderRadius: 2, bgcolor: "#FFFFFF", borderColor: "#E2E8F0", overflow: "hidden" }}
            >
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  borderBottom: "1px solid #E2E8F0",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                  <Typography variant="subtitle2" fontWeight={700} color="#0F172A" sx={{ mr: 0.5 }}>
                    2. Review &amp; Validate ({counts.total})
                  </Typography>
                  <Chip
                    size="small"
                    label={`Ready: ${counts.ready}`}
                    sx={{ fontWeight: 700, bgcolor: "#E0F2FE", color: "#0369A1" }}
                  />
                  {counts.duplicate > 0 && (
                    <Chip
                      size="small"
                      label={`Duplicates: ${counts.duplicate}`}
                      sx={{ fontWeight: 700, bgcolor: "#FFEDD5", color: "#C2410C" }}
                    />
                  )}
                  {counts.invalid > 0 && (
                    <Chip
                      size="small"
                      label={`Invalid: ${counts.invalid}`}
                      sx={{ fontWeight: 700, bgcolor: "#FEF3C7", color: "#B45309" }}
                    />
                  )}
                  {counts.imported > 0 && (
                    <Chip
                      size="small"
                      icon={<SuccessIcon style={{ fontSize: 14 }} />}
                      label={`Imported: ${counts.imported}`}
                      sx={{ fontWeight: 700, bgcolor: "#DCFCE7", color: "#15803D" }}
                    />
                  )}
                  {counts.failed > 0 && (
                    <Chip
                      size="small"
                      icon={<ErrorIcon style={{ fontSize: 14 }} />}
                      label={`Failed: ${counts.failed}`}
                      sx={{ fontWeight: 700, bgcolor: "#FEE2E2", color: "#B91C1C" }}
                    />
                  )}
                </Stack>

                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {[
                    { key: "ALL", label: "All" },
                    { key: "READY", label: "Ready" },
                    { key: "ISSUES", label: "Issues & Duplicates" },
                  ].map((tab) => (
                    <Chip
                      key={tab.key}
                      label={tab.label}
                      size="small"
                      clickable
                      onClick={() => setFilterMode(tab.key)}
                      color={filterMode === tab.key ? "primary" : "default"}
                      variant={filterMode === tab.key ? "filled" : "outlined"}
                      sx={{ fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              </Box>

              {counts.duplicate > 0 && (
                <Alert severity="warning" sx={{ borderRadius: 0, borderBottom: "1px solid #FED7AA" }}>
                  {counts.duplicate} duplicate product row{counts.duplicate === 1 ? "" : "s"} (matching an existing
                  Central Catalog product or an earlier row in this CSV with the same name and details) will be
                  skipped.
                </Alert>
              )}

              <TableContainer sx={{ maxHeight: 380 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Row
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Product &amp; Media
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Category / Brand
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Wholesale / Retail
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Stock
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Validation / Status
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Remove
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredRows.map((row) => {
                      const badge = getRowStatusBadge(row);
                      const messages = row.apiError ? [row.apiError] : row.errors;
                      const thumbBroken =
                        brokenThumbs[row.id] || !row.preview.thumbnailSrc;

                      return (
                        <TableRow key={row.id} hover>
                          <TableCell sx={{ fontWeight: 700, color: "#64748B", whiteSpace: "nowrap" }}>
                            #{row.rowNumber}
                          </TableCell>
                          <TableCell sx={{ minWidth: 220 }}>
                            <Stack direction="row" spacing={1.25} alignItems="center">
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  flexShrink: 0,
                                  borderRadius: 1,
                                  border: "1px solid #E2E8F0",
                                  bgcolor: "#F8FAFC",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  overflow: "hidden",
                                }}
                              >
                                {thumbBroken ? (
                                  <BrokenImageIcon sx={{ fontSize: 18, color: "#94A3B8" }} />
                                ) : (
                                  <Box
                                    component="img"
                                    src={row.preview.thumbnailSrc}
                                    alt={row.preview.title}
                                    onError={() =>
                                      setBrokenThumbs((prev) => ({
                                        ...prev,
                                        [row.id]: true,
                                      }))
                                    }
                                    sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                )}
                              </Box>
                              <Box sx={{ minWidth: 0 }}>
                                <Typography variant="body2" fontWeight={600} color="#0F172A" noWrap sx={{ maxWidth: 210 }}>
                                  {row.preview.title}
                                </Typography>
                                <Typography variant="caption" color="#64748B">
                                  SKU: {row.preview.sku}
                                  {row.preview.additionalCount > 0
                                    ? ` · +${row.preview.additionalCount} img`
                                    : ""}
                                </Typography>
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ minWidth: 160 }}>
                            <Typography variant="body2" color="#0F172A" fontWeight={500}>
                              {row.preview.categoryLabel}
                            </Typography>
                            <Typography variant="caption" color="#64748B">
                              {row.preview.subCategoryLabel} · {row.preview.brandLabel}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                            <Typography variant="body2" fontWeight={600} color="#0F172A">
                              {formatLKR(row.preview.wholesale)}
                            </Typography>
                            <Typography variant="caption" color="#64748B">
                              MSRP: {formatLKR(row.preview.retail)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                            <Typography variant="body2" fontWeight={700} color="#334155">
                              {row.preview.stock}
                            </Typography>
                            {row.preview.variationCount > 0 && (
                              <Typography variant="caption" color="#64748B">
                                {row.preview.variationCount} var
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ minWidth: 220 }}>
                            <Chip
                              label={badge.label}
                              size="small"
                              sx={{
                                height: 22,
                                fontWeight: 700,
                                fontSize: "0.72rem",
                                bgcolor: badge.bgcolor,
                                color: badge.color,
                                mb: messages.length > 0 ? 0.5 : 0,
                              }}
                            />
                            {messages.length > 0 && (
                              <Typography
                                variant="caption"
                                color="#B91C1C"
                                sx={{ display: "block", lineHeight: 1.35 }}
                              >
                                {messages.slice(0, 3).join(" • ")}
                                {messages.length > 3
                                  ? ` (+${messages.length - 3} more)`
                                  : ""}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title="Remove row from batch">
                              <span>
                                <IconButton
                                  size="small"
                                  disabled={
                                    importing ||
                                    row.importStatus === "IMPORTING" ||
                                    row.importStatus === "IMPORTED"
                                  }
                                  onClick={() => handleRemoveRow(row.id)}
                                  sx={{ color: "#64748B", "&:hover": { color: "#DC2626" } }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Stack>
      </DialogContent>

      {/* Footer */}
      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          bgcolor: "#FFFFFF",
          borderTop: "1px solid #E2E8F0",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Button
          size="small"
          onClick={handleReset}
          disabled={importing || rows.length === 0}
          sx={{ textTransform: "none", color: "#64748B" }}
        >
          Clear File
        </Button>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            onClick={handleCloseModal}
            disabled={importing}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            {counts.imported > 0 && counts.ready === 0 && counts.failed === 0
              ? "Done"
              : "Cancel"}
          </Button>

          {counts.failed > 0 && (
            <Button
              variant="outlined"
              color="warning"
              startIcon={<RetryIcon />}
              disabled={importing}
              onClick={() => runBatchImport(["FAILED"])}
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Retry Failed ({counts.failed})
            </Button>
          )}

          <Button
            variant="contained"
            startIcon={
              importing ? <CircularProgress size={16} color="inherit" /> : <UploadIcon />
            }
            disabled={importing || counts.ready === 0}
            onClick={() => runBatchImport(["READY"])}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              bgcolor: "#0284C7",
              "&:hover": { bgcolor: "#0369A1" },
            }}
          >
            {importing
              ? `Importing (${importProgress.done}/${importProgress.total})...`
              : `Import ${counts.ready} Valid Product${counts.ready === 1 ? "" : "s"}`}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

BulkCatalogImportModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onImported: PropTypes.func,
};
