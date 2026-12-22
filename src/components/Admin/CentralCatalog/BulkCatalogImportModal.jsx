import { useState, useEffect, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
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
} from "@mui/material";
import {
  BrokenImageOutlined as BrokenImageIcon,
  CheckCircleOutline as SuccessIcon,
  CloudUpload as UploadIcon,
  DeleteOutline as DeleteIcon,
  Download as DownloadIcon,
  ErrorOutline as ErrorIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  HelpOutline as HelpIcon,
  InfoOutlined as InfoIcon,
  Refresh as RetryIcon,
} from "@mui/icons-material";
import { apiGet, apiPost } from "../../../api/apiManager";
import ReusableDrawer from "../../Drawer/ReusableDrawer";
import JSZip from "jszip";
import ImageService from "../../../service/ImageService";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { savedCurrencyOptions } from "../../../utils/exchangeRates";
import {
  CSV_TEMPLATE_COLUMNS,
  buildAndValidateCatalogRow,
  generateSampleWorkbook,
  markDuplicateCatalogRows,
  parseCatalogExcelFile,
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

  const [metadataLoading, setMetadataLoading] = useState(false);
  const [metadataReady, setMetadataReady] = useState(false);
  const [metadata, setMetadata] = useState({
    categories: [],
    subCategoriesByCatId: {},
    brands: [],
    savedCurrencies: [],
  });

  const [fileName, setFileName] = useState("");
  const [imageArchiveName, setImageArchiveName] = useState("");
  const [archiveImages, setArchiveImages] = useState({});
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState("");
  const [rows, setRows] = useState([]);
  const [existingProducts, setExistingProducts] = useState([]);
  const [filterMode, setFilterMode] = useState("ALL"); // ALL | READY | ISSUES
  const [guideOpen, setGuideOpen] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState({});

  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0 });

  useEffect(() => () => {
    Object.values(archiveImages).forEach((image) => URL.revokeObjectURL(image.previewUrl));
  }, [archiveImages]);

  // Load categories, brands, saved currencies & existing master products when opened
  useEffect(() => {
    if (!open) {
      setMetadataReady(false);
      return;
    }

    let active = true;
    setMetadataReady(false);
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

        const subCategoriesByCatId = {};
        await Promise.all(categories.map(async (category) => {
          try {
            const subRes = await apiPost({
              path: "/sub-category/list",
              requestBody: { category_id: category.id },
            });
            subCategoriesByCatId[String(category.id)] = subRes?.data?.data || [];
          } catch {
            subCategoriesByCatId[String(category.id)] = [];
          }
        }));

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
        if (active) {
          setMetadataLoading(false);
          setMetadataReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, [open]);

  const handleReset = useCallback(() => {
    setFileName("");
    setImageArchiveName("");
    setArchiveImages({});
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

  const handleDownloadTemplate = async () => {
    const hasCategories = metadata.categories.some(
      (category) => (metadata.subCategoriesByCatId[String(category.id)] || []).length > 0
    );
    if (!hasCategories || metadata.brands.length === 0) return;
    const workbook = await generateSampleWorkbook(metadata);
    const blob = new Blob([workbook], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `central_catalog_bulk_template_${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileSelected = async (event) => {
    const file = event.target?.files?.[0] || event.dataTransfer?.files?.[0];
    if (event.target) event.target.value = "";
    if (!file) return;

    const isExcel = file.name.toLowerCase().endsWith(".xlsx");
    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type.includes("csv");
    if (!isExcel && !isCsv) {
      setParseError("Please upload an Excel workbook (.xlsx) or CSV file.");
      return;
    }

    setParsing(true);
    setParseError("");
    setFileName(file.name);
    setRows([]);
    setBrokenThumbs({});

    try {
      const { headers, records } = isExcel
        ? await parseCatalogExcelFile(file)
        : parseCsvText(await file.text());

      if (headers.length === 0 || records.length === 0) {
        setParseError("The uploaded Products sheet has no product rows.");
        setParsing(false);
        return;
      }
      if (records.length > 500) {
        setParseError("An upload can contain at most 500 product rows.");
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

  const handleArchiveSelected = async (event) => {
    const file = event.target?.files?.[0] || event.dataTransfer?.files?.[0];
    if (event.target) event.target.value = "";
    if (!file) return;
    setParseError("");
    setArchiveImages({});
    setImageArchiveName(file.name);
    try {
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter((entry) =>
        !entry.dir && /\.(jpe?g|png|webp)$/i.test(entry.name)
      );
      const extracted = {};
      for (const entry of entries) {
        const key = entry.name.split("/").pop().toLowerCase();
        if (extracted[key]) throw new Error(`Duplicate image filename in ZIP: ${key}`);
        const blob = await entry.async("blob");
        const mime = /\.png$/i.test(key) ? "image/png" : /\.webp$/i.test(key) ? "image/webp" : "image/jpeg";
        extracted[key] = { file: new File([blob], key, { type: mime }), previewUrl: URL.createObjectURL(blob) };
      }
      setArchiveImages(extracted);
      if (!entries.length) setParseError("The ZIP archive has no JPG, PNG, or WEBP images.");
    } catch (err) {
      setImageArchiveName("");
      setParseError(err?.message || "Could not read the image ZIP archive.");
    }
  };

  const uploadReferencedImages = async (product, onImageUploaded) => {
    const detail = product.details || {};
    const names = [...new Set([
      ...(product.images || []),
      detail.thumbnail,
      ...(detail.productImages || []),
    ].filter((name) => name && !/^https?:\/\//i.test(name)))];
    const uploadedByName = {};
    for (const name of names) {
      const image = archiveImages[String(name).split("/").pop().toLowerCase()];
      if (!image) {
        if (Object.keys(archiveImages).length) {
          throw new Error(`Image "${name}" was not found in the selected ZIP archive.`);
        }
        continue;
      }
      const uploaded = await ImageService.uploadProductImage({ file: image.file, type: "brand", vendorId: "ADMIN" });
      uploadedByName[name] = uploaded.name;
      onImageUploaded?.();
    }
    const replace = (name) => uploadedByName[name] || name;
    return {
      ...product,
      images: (product.images || []).map(replace),
      details: {
        ...detail,
        thumbnail: replace(detail.thumbnail),
        productImages: (detail.productImages || []).map(replace),
      },
    };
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

  const hasTemplateOptions = metadata.categories.some(
    (category) => (metadata.subCategoriesByCatId[String(category.id)] || []).length > 0
  ) && metadata.brands.length > 0;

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
      const products = [];
      const totalImageUploads = queue.reduce((total, row) => total + new Set(
        [ ...(row.payload.images || []), row.payload.details?.thumbnail, ...(row.payload.details?.productImages || []) ]
          .filter((name) => name && !/^https?:\/\//i.test(name) && archiveImages[String(name).split("/").pop().toLowerCase()])
      ).size, 0);
      const totalProgressSteps = totalImageUploads + 1;
      setImportProgress({ done: 0, total: totalProgressSteps });
      for (const row of queue) {
        products.push(await uploadReferencedImages(row.payload, () => {
          setImportProgress((prev) => ({ ...prev, done: prev.done + 1 }));
        }));
      }
      const response = await WholesaleCatalogService.createMasterProducts(products);
      setImportProgress({ done: totalProgressSteps, total: totalProgressSteps });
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

  const drawerFooter = (
    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", sm: "center" }} spacing={1}>
      <Button size="small" onClick={handleReset} disabled={importing || rows.length === 0} sx={{ textTransform: "none", color: "#64748B", alignSelf: { xs: "flex-start", sm: "center" } }}>
        Clear File
      </Button>
      <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={1}>
        <Button variant="outlined" onClick={handleCloseModal} disabled={importing} sx={{ textTransform: "none", fontWeight: 600 }}>
          {counts.imported > 0 && counts.ready === 0 && counts.failed === 0 ? "Done" : "Cancel"}
        </Button>
        {counts.failed > 0 && (
          <Button variant="outlined" color="warning" startIcon={<RetryIcon />} disabled={importing} onClick={() => runBatchImport(["FAILED"])} sx={{ textTransform: "none", fontWeight: 700 }}>
            Retry Failed ({counts.failed})
          </Button>
        )}
        <Button variant="contained" startIcon={importing ? <CircularProgress size={16} color="inherit" /> : <UploadIcon />} disabled={importing || counts.ready === 0} onClick={() => runBatchImport(["READY"])} sx={{ textTransform: "none", fontWeight: 700, bgcolor: "#0284C7", "&:hover": { bgcolor: "#0369A1" } }}>
          {importing ? `Importing (${importProgress.done}/${importProgress.total})...` : `Import ${counts.ready} Valid Product${counts.ready === 1 ? "" : "s"}`}
        </Button>
      </Stack>
    </Stack>
  );

  return (
    <ReusableDrawer
      open={open}
      onClose={handleCloseModal}
      title="Bulk Import Master Products"
      subtitle="Upload an Excel workbook or CSV, plus an optional ZIP of product images."
      size="lg"
      // width={{ xs: "100vw", sm: 1000, lg: 1280, xl: 1440 }}
      titleSx={{ fontSize: 19 }}
      subtitleSx={{ fontSize: 12.5 }}
      busy={importing}
      bodySx={{ p: { xs: 2, sm: 3 } }}
      footer={drawerFooter}
      headerActions={
        <Button
          size="small"
          variant="outlined"
          startIcon={<HelpIcon />}
          endIcon={guideOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          onClick={() => setGuideOpen((prev) => !prev)}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          Column guide
        </Button>
      }
    >
      {/* Body */}
      <Box>
        <Stack spacing={1.5}>
          {/* Template */}
          <Paper
            variant="outlined"
            sx={{ p: { xs: 1.75, sm: 2 }, borderRadius: 2, bgcolor: "#FFFFFF", borderColor: "#D8E1E8" }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Chip label="1" size="small" color="primary" sx={{ fontWeight: 700 }} />
                <Box>
                  <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ fontSize: 15 }}>
                    Get the template
                  </Typography>
                  <Typography variant="body2" color="#64748B" sx={{ fontSize: 14 }}>
                    Includes product rows plus live category, subcategory, and brand reference sheets.
                  </Typography>
                </Box>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<DownloadIcon />}
                disabled={!metadataReady || metadataLoading || !hasTemplateOptions}
                onClick={handleDownloadTemplate}
                sx={{ textTransform: "none", fontWeight: 600, alignSelf: { xs: "flex-start", sm: "center" } }}
              >
                Download Excel Template
              </Button>
            </Stack>

            {!metadataLoading && !hasTemplateOptions && (
              <Alert severity="warning" sx={{ mt: 1.5 }}>
                A sample CSV needs a category with a subcategory and at least one brand. Add them in catalog setup, then reopen this importer.
              </Alert>
            )}

            <Collapse in={guideOpen}>
              <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 1.5, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                <Typography variant="subtitle2" fontWeight={700} color="#0F172A" sx={{ mb: 1 }}>
                  Existing categories, subcategories, and brands
                </Typography>
                <Stack spacing={0.75} sx={{ maxHeight: 140, overflowY: "auto" }}>
                  {metadata.categories.map((category) => {
                    const subCategories = metadata.subCategoriesByCatId[String(category.id)] || [];
                    return (
                      <Typography key={category.id} variant="body2" color="#475569">
                        <strong>{category.name}</strong>
                        {subCategories.length ? ` — ${subCategories.map((item) => item.name).join(", ")}` : " — no subcategories"}
                      </Typography>
                    );
                  })}
                  <Typography variant="body2" color="#475569" sx={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong>Brands:</strong> {metadata.brands.map((brand) => brand.name).join(", ") || "None available"}
                  </Typography>
                </Stack>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption" fontWeight={700} color="#0F172A" display="block" sx={{ mb: 0.75 }}>
                  Product sheet columns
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
                      <code>{col.key.replaceAll("_", " ").toUpperCase()}</code>
                      {col.required ? <strong style={{ color: "#DC2626" }}>*</strong> : ""}: {col.note}
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Collapse>
          </Paper>

          {/* CSV upload */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(12, minmax(0, 1fr))" },
              gap: 1.5,
              alignItems: "stretch",
            }}
          >
          <Box sx={{ gridColumn: { xs: "1 / -1", md: "span 6" }, minWidth: 0 }}>
          <Paper variant="outlined" sx={{ height: "100%", p: { xs: 1.5, sm: 1.75 }, borderRadius: 2, bgcolor: "#FFFFFF", borderColor: "#D8E1E8", borderWidth: 1.5 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.25 }}>
              <Chip label="2" size="small" color="primary" sx={{ fontWeight: 700 }} />
              <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ flex: 1, fontSize: 15 }}>
                Upload product data
              </Typography>
              <Chip label="Required" size="small" sx={{ bgcolor: "#FFF1D6", color: "#975A00", fontWeight: 700 }} />
            </Stack>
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
                p: { xs: 2.5, sm: 3 },
                minHeight: 220,
                borderRadius: 2,
                border: "1.5px dashed #94A3B8",
                bgcolor: "#F8FAFC",
                cursor: importing || metadataLoading || parsing ? "wait" : "pointer",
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
                accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                disabled={importing || metadataLoading || parsing}
                onChange={handleFileSelected}
                id="master-catalog-csv-file"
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
                  <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ fontSize: 15, lineHeight: 1.4 }}>
                    {fileName ? `Selected: ${fileName}` : "Drag and drop your Excel or CSV here"}
                  </Typography>
                  <Button component="span" variant="contained" size="small" sx={{ mt: 1, textTransform: "none", fontWeight: 700 }}>
                    Choose workbook or CSV
                  </Button>
                </>
              )}
            </Box>
            <Typography variant="caption" color="#64748B" sx={{ display: "block", mt: 1 }}>
              Excel templates include Products, Categories, Subcategories, and Brands sheets. CSV uploads remain supported.
            </Typography>
            {parseError && <Alert severity="error" sx={{ mt: 1.5 }}>{parseError}</Alert>}
            </Paper>
          </Box>

          {/* Optional images */}
          <Box sx={{ gridColumn: { xs: "1 / -1", md: "span 6" }, minWidth: 0 }}>
          <Paper variant="outlined" sx={{ height: "100%", p: { xs: 1.5, sm: 1.75 }, borderRadius: 2, bgcolor: "#FFFFFF", borderColor: "#D8E1E8" }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Chip label="3" size="small" sx={{ bgcolor: "#E8EDF2", color: "#334155", fontWeight: 700 }} />
              <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ flex: 1, fontSize: 15 }}>Add product images</Typography>
              <Chip label="Optional" size="small" sx={{ bgcolor: "#EEF2F6", color: "#475569", fontWeight: 600 }} />
            </Stack>
            <Box
              component="label"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (!importing && !parsing) handleArchiveSelected(event);
              }}
              sx={{
                minHeight: 220,
                p: { xs: 2.5, sm: 3 },
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                borderRadius: 2,
                border: "1.5px dashed #94A3B8",
                bgcolor: "#F8FAFC",
                cursor: importing || parsing ? "wait" : "pointer",
                "&:hover": { borderColor: "#0284C7", bgcolor: alpha("#0284C7", 0.04) },
              }}
            >
              <input type="file" hidden accept=".zip,application/zip" disabled={importing || parsing} onChange={handleArchiveSelected} />
              <UploadIcon sx={{ fontSize: 34, color: "#0284C7", mb: 0.75 }} />
              <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ fontSize: 15 }}>
                {imageArchiveName ? `Selected: ${imageArchiveName}` : "Drag and drop your image ZIP here"}
              </Typography>
              <Button component="span" variant="contained" size="small" sx={{ mt: 1, textTransform: "none", fontWeight: 700 }}>
                Choose image ZIP
              </Button>
            </Box>
            <Typography variant="caption" color="#64748B" sx={{ display: "block", mt: 1 }}>
              {Object.keys(archiveImages).length
                ? `${Object.keys(archiveImages).length} images ready. JPG, PNG, and WEBP supported.`
                : <>Image columns accept web URLs or filenames. For ZIP uploads, filenames must match exactly, such as <code>SKU1-main.jpg</code> in both the CSV and ZIP. JPG, PNG, or WEBP; folders inside the ZIP are fine.</>}
            </Typography>
          </Paper>
          </Box>
          </Box>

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
                  <Typography variant="subtitle2" fontWeight={700} color="#0F172A" sx={{ mr: 0.5, fontSize: 19, lineHeight: 1.25 }}>
                    Review &amp; Validate ({counts.total})
                  </Typography>
                  <Chip
                    size="small"
                    label={`Ready: ${counts.ready}`}
                    sx={{ fontWeight: 700, fontSize: 10, height: 22, bgcolor: "#E0F2FE", color: "#0369A1" }}
                  />
                  {counts.duplicate > 0 && (
                    <Chip
                      size="small"
                      label={`Duplicates: ${counts.duplicate}`}
                    sx={{ fontWeight: 700, fontSize: 10, height: 22, bgcolor: "#FFEDD5", color: "#C2410C" }}
                    />
                  )}
                  {counts.invalid > 0 && (
                    <Chip
                      size="small"
                      label={`Invalid: ${counts.invalid}`}
                    sx={{ fontWeight: 700, fontSize: 10, height: 22, bgcolor: "#FEF3C7", color: "#B45309" }}
                    />
                  )}
                  {counts.imported > 0 && (
                    <Chip
                      size="small"
                      icon={<SuccessIcon style={{ fontSize: 14 }} />}
                      label={`Imported: ${counts.imported}`}
                    sx={{ fontWeight: 700, fontSize: 10, height: 22, bgcolor: "#DCFCE7", color: "#15803D" }}
                    />
                  )}
                  {counts.failed > 0 && (
                    <Chip
                      size="small"
                      icon={<ErrorIcon style={{ fontSize: 14 }} />}
                      label={`Failed: ${counts.failed}`}
                    sx={{ fontWeight: 700, fontSize: 10, height: 22, bgcolor: "#FEE2E2", color: "#B91C1C" }}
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
                      sx={{ fontWeight: 600, fontSize: 11, height: 24 }}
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

              <TableContainer sx={{ maxHeight: 520, overflowX: "auto" }}>
                <Table
                  size="small"
                  stickyHeader
                  sx={{
                    minWidth: 1060,
                    "& .MuiTableCell-root": { px: 1.25, py: 1 },
                    "& .MuiTableCell-head": { fontSize: 11, lineHeight: "16px", fontWeight: 600, color: "#475569" },
                    "& .MuiTableCell-body": { fontSize: 12.5, lineHeight: "16px" },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Row
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Product &amp; Media
                      </TableCell>
                      <TableCell align="center" sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Image
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Category / Brand
                      </TableCell>
                      <TableCell align="right" sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Wholesale / Retail
                      </TableCell>
                      <TableCell align="center" sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Stock
                      </TableCell>
                      <TableCell sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Validation / Status
                      </TableCell>
                      <TableCell align="center" sx={{ bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                        Remove
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredRows.map((row) => {
                      const badge = getRowStatusBadge(row);
                      const messages = row.apiError ? [row.apiError] : row.errors;
                      const imageNames = [
                        ...(row.payload?.images || []),
                        row.payload?.details?.thumbnail,
                        ...(row.payload?.details?.productImages || []),
                      ].filter((name) => name && !/^https?:\/\//i.test(name));
                      const hasRemoteImage = [
                        ...(row.payload?.images || []),
                        row.payload?.details?.thumbnail,
                        ...(row.payload?.details?.productImages || []),
                      ].some((name) => typeof name === "string" && /^https?:\/\//i.test(name));
                      const archiveMatches = imageNames
                        .map((name) => archiveImages[String(name).split("/").pop().toLowerCase()])
                        .filter(Boolean);
                      const primaryImageName = row.payload?.details?.thumbnail || row.payload?.images?.[0];
                      const archiveImage = primaryImageName && !/^https?:\/\//i.test(primaryImageName)
                        ? archiveImages[String(primaryImageName).split("/").pop().toLowerCase()] || archiveMatches[0]
                        : archiveMatches[0];
                      const thumbSrc = archiveImage?.previewUrl || row.preview.thumbnailSrc;
                      const thumbBroken = brokenThumbs[row.id] === thumbSrc || !thumbSrc;

                      return (
                        <TableRow key={row.id} hover>
                          <TableCell sx={{ fontWeight: 700, color: "#64748B", whiteSpace: "nowrap" }}>
                            #{row.rowNumber}
                          </TableCell>
                          <TableCell sx={{ minWidth: 220 }}>
                            <Stack direction="row" spacing={1.25} alignItems="center">
                              <Box
                                sx={{
                                  width: 36,
                                  height: 36,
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
                                    src={thumbSrc}
                                    alt={row.preview.title}
                                    onError={() =>
                                      setBrokenThumbs((prev) => ({
                                        ...prev,
                                        [row.id]: thumbSrc,
                                      }))
                                    }
                                    sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                )}
                              </Box>
                              <Box sx={{ minWidth: 0 }}>
                                <Typography variant="body2" fontWeight={600} color="#0F172A" noWrap sx={{ maxWidth: 210, fontSize: { xs: 11, lg: 12.5 }, lineHeight: "16px" }}>
                                  {row.preview.title}
                                </Typography>
                                <Typography variant="caption" color="#64748B" sx={{ fontSize: 11, lineHeight: "16px" }}>
                                  SKU: {row.preview.sku}
                                  {row.preview.additionalCount > 0
                                    ? ` · +${row.preview.additionalCount} img`
                                    : ""}
                                </Typography>
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell align="center" sx={{ minWidth: 100, whiteSpace: "nowrap" }}>
                            {imageArchiveName ? (
                              <Chip
                                label={archiveMatches.length ? "Found" : imageNames.length ? "Missing" : hasRemoteImage ? "URL" : "None"}
                                size="small"
                                color={archiveMatches.length ? "success" : hasRemoteImage ? "info" : "default"}
                                sx={{ height: 20, fontSize: 10, fontWeight: 600 }}
                              />
                            ) : (
                              <Typography variant="caption" color="#94A3B8">—</Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ minWidth: 160 }}>
                            <Typography variant="body2" color="#0F172A" fontWeight={500} sx={{ fontSize: { xs: 11, lg: 12.5 }, lineHeight: "16px" }}>
                              {row.preview.categoryLabel}
                            </Typography>
                            <Typography variant="caption" color="#64748B" sx={{ fontSize: 11, lineHeight: "16px" }}>
                              {row.preview.subCategoryLabel} · {row.preview.brandLabel}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                            <Typography variant="body2" fontWeight={600} color="#0F172A" sx={{ fontSize: { xs: 11, lg: 12.5 }, lineHeight: "16px" }}>
                              {formatLKR(row.preview.wholesale)}
                            </Typography>
                            <Typography variant="caption" color="#64748B" sx={{ fontSize: 11, lineHeight: "16px" }}>
                              MSRP: {formatLKR(row.preview.retail)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                            <Typography variant="body2" fontWeight={700} color="#334155" sx={{ fontSize: { xs: 11, lg: 12.5 }, lineHeight: "16px" }}>
                              {row.preview.stock}
                            </Typography>
                            {row.preview.variationCount > 0 && (
                              <Typography variant="caption" color="#64748B" sx={{ fontSize: 10, lineHeight: "14px" }}>
                                {row.preview.variationCount} var
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ width: 140, minWidth: 140, maxWidth: 140 }}>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <Chip
                                label={badge.label}
                                size="small"
                                sx={{
                                  fontWeight: 700,
                                  fontSize: 10,
                                  height: 20,
                                  bgcolor: badge.bgcolor,
                                  color: badge.color,
                                }}
                              />
                              {messages.length > 0 && (
                                <Tooltip
                                  arrow
                                  placement="top-start"
                                  title={
                                    <Box sx={{ maxWidth: 360, py: 0.25 }}>
                                      {messages.map((message, index) => (
                                        <Typography
                                          key={`${row.id}-error-${index}`}
                                          variant="caption"
                                          component="div"
                                          sx={{ color: "inherit", lineHeight: 1.5 }}
                                        >
                                          • {message}
                                        </Typography>
                                      ))}
                                    </Box>
                                  }
                                  slotProps={{ tooltip: { sx: { maxWidth: 400, bgcolor: "#1E293B" } } }}
                                >
                                  <IconButton
                                    size="small"
                                    aria-label={`Show ${badge.label.toLowerCase()} details for ${row.preview.title}`}
                                    sx={{ p: 0.25, color: badge.color }}
                                  >
                                    <InfoIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Stack>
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
      </Box>

    </ReusableDrawer>
  );
}

BulkCatalogImportModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onImported: PropTypes.func,
};
