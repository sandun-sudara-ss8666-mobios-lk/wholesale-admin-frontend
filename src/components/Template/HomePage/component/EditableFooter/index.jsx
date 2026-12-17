import {forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useMemo, useState} from "react";
import {
    Box,
    Button,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import {useSelector} from "react-redux";
import {useParams} from "react-router-dom";
import {selectCustomPages} from "../../../../../reducers/pagesReducer.js";
import getTemplateName from "../../../../../utils/getTemplateName.js";
import {createDefaultFooterData, normalizeFooterData} from "../../homePageDefaults.js";
import {indexProps} from "./EditableFooter.type.js";

const components = {
  default: lazy(() => import("./template/EditableFooter.default.jsx")),
  black: lazy(() => import("./template/EditableFooter.black.jsx")),
  modern: lazy(() => import("./template/EditableFooter.modern.jsx")),
  classic: lazy(() => import("./template/EditableFooter.classic.jsx")),
  minimalist: lazy(() => import("./template/EditableFooter.minimalist.jsx")),
};

const EditableFooter = forwardRef(
  ({
    isEditMode = false,
    footerData = {},
    setFooterData = () => {},
    templateName: propTemplateName,
    selectedColorPalette,
  }, ref) => {
      const customPage = useSelector(selectCustomPages);
      const defaultFooterData = useMemo(() => createDefaultFooterData(), []);
      const [local, setLocal] = useState(() => normalizeFooterData(footerData || defaultFooterData));

      useEffect(() => {
        if (footerData && Object.keys(footerData).length > 0) {
          setLocal(normalizeFooterData(footerData));
        }
      }, [footerData]);

      const pageOptions = useMemo(() => {
        const standardPages = [
          { name: "Home", path: "home" },
          { name: "About", path: "about" },
          { name: "Contact", path: "contact" },
          { name: "Cart", path: "cart" },
          { name: "Privacy Policy", path: "privacy-policy" },
          { name: "Terms & Conditions", path: "terms-and-conditions" },
        ];
        const customList = (customPage || []).map((cp) => ({
          name: cp.name || cp.path,
          path: cp.path,
        }));
        const combined = [...standardPages];
        customList.forEach((cp) => {
          if (!combined.some((p) => p.path === cp.path)) {
            combined.push(cp);
          }
        });
        return combined;
      }, [customPage]);

      useImperativeHandle(ref, () => ({
        handleSave: async () => {
          const normalized = normalizeFooterData(local);
          setFooterData(normalized);
          return normalized;
        },
        handleCancel: () => {
          console.log('call cancel');
          setLocal(normalizeFooterData(footerData || defaultFooterData));
        },
        getContent: async () => normalizeFooterData(local),
      }));


      const {templateId} = useParams();
      const currentTemplateName = propTemplateName || getTemplateName(templateId);
      const isDark = currentTemplateName === "black";
      const primaryColor = selectedColorPalette?.primary || "#C9A84C";
      const SelectedComponent = components[currentTemplateName] || components.default;

      if (isEditMode) {
        return (
          <Box sx={{ p: 2, color: isDark ? "#FFFFFF" : "inherit" }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700, color: isDark ? "#FFFFFF" : "inherit" }}>
              Edit Footer
            </Typography>

            <Box sx={{ mb: 3 }}>
              <TextField
                label="About text"
                multiline
                minRows={3}
                fullWidth
                value={local.aboutText || ""}
                onChange={(e) => setLocal((p) => ({...p, aboutText: e.target.value}))}
                InputLabelProps={{
                  sx: { color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: isDark ? "#FFFFFF" : undefined,
                    bgcolor: isDark ? "#141414" : undefined,
                    "& fieldset": {
                      borderColor: isDark ? "rgba(255, 255, 255, 0.2)" : undefined,
                    },
                    "&:hover fieldset": {
                      borderColor: isDark ? primaryColor : undefined,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: isDark ? primaryColor : undefined,
                    },
                  },
                }}
              />
            </Box>

            <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700, color: isDark ? "#FFFFFF" : "inherit" }}>
              Columns
            </Typography>
            {(local.columns || []).map((col, ci) => (
              <Box
                key={ci}
                sx={{
                  mb: 2,
                  p: 2,
                  bgcolor: isDark ? "#141414" : "#fff",
                  color: isDark ? "#fff" : "#000",
                  borderRadius: 2,
                  border: isDark ? "1px solid rgba(255, 255, 255, 0.12)" : "none",
                  boxShadow: isDark ? "0 4px 16px rgba(0, 0, 0, 0.3)" : "none",
                }}
              >
                <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 2 }}>
                  <TextField
                    label="Column Title"
                    value={col.title || ""}
                    onChange={(e) => setLocal((p) => {
                      const cols = [...(p.columns || [])];
                      cols[ci] = {...(cols[ci] || {}), title: e.target.value};
                      return {...p, columns: cols};
                    })}
                    size="small"
                    InputLabelProps={{
                      sx: { color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined },
                    }}
                    sx={{
                      flex: 1,
                      "& .MuiOutlinedInput-root": {
                        color: isDark ? "#FFFFFF" : undefined,
                        bgcolor: isDark ? "#1E1E1E" : undefined,
                        "& fieldset": {
                          borderColor: isDark ? "rgba(255, 255, 255, 0.2)" : undefined,
                        },
                        "&:hover fieldset": {
                          borderColor: isDark ? primaryColor : undefined,
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: isDark ? primaryColor : undefined,
                        },
                      },
                    }}
                  />
                  <IconButton color="error" onClick={() => setLocal((p) => ({...p, columns: (p.columns || []).filter((_, i) => i !== ci)}))}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
                {(col.links || []).map((lnk, li) => {
                  const isExt = Boolean(
                    lnk?.isLink === true ||
                    lnk?.isLink === "true" ||
                    lnk?.isExternal === true ||
                    lnk?.isExternal === "true"
                  );
                  return (
                    <Box key={li} sx={{display: "flex", gap: 1, mb: 2, width: "100%", alignItems: "center", flexDirection: {xs: "column", md: "row"}}}>
                      <TextField
                        label="Link label"
                        size="small"
                        value={lnk?.label || ""}
                        onChange={(e) => setLocal((p) => {
                          const cols = [...(p.columns || [])];
                          const links = [...(cols[ci].links || [])];
                          links[li] = {...links[li], label: e.target.value};
                          cols[ci] = {...cols[ci], links};
                          return {...p, columns: cols};
                        })}
                        InputLabelProps={{
                          sx: { color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined },
                        }}
                        sx={{
                          flex: {xs: "1 1 auto", md: "0 0 40%"},
                          width: {xs: "100%", md: "auto"},
                          "& .MuiOutlinedInput-root": {
                            color: isDark ? "#FFFFFF" : undefined,
                            bgcolor: isDark ? "#1E1E1E" : undefined,
                            "& fieldset": {
                              borderColor: isDark ? "rgba(255, 255, 255, 0.2)" : undefined,
                            },
                            "&:hover fieldset": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                          },
                        }}
                      />

                      <FormControl size="small" sx={{flex: {xs: "1 1 auto", md: "0 0 20%"}, width: {xs: "100%", md: "auto"}}}>
                        <InputLabel sx={{ color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined }}>
                          Type
                        </InputLabel>
                        <Select
                          value={isExt}
                          label="Type"
                          onChange={(e) => {
                            const willBeExt = e.target.value === true || e.target.value === "true";
                            setLocal((p) => {
                              const cols = [...(p.columns || [])];
                              const links = [...(cols[ci].links || [])];
                              const currentPath = links[li]?.path || links[li]?.to || "";
                              let newPath = currentPath;
                              if (willBeExt && !/^https?:\/\//i.test(currentPath)) {
                                newPath = "";
                              } else if (!willBeExt && /^https?:\/\//i.test(currentPath)) {
                                newPath = "";
                              }
                              links[li] = {
                                ...links[li],
                                isLink: willBeExt,
                                isExternal: willBeExt,
                                path: newPath,
                                to: newPath,
                              };
                              cols[ci] = {...cols[ci], links};
                              return {...p, columns: cols};
                            });
                          }}
                          sx={{
                            color: isDark ? "#FFFFFF" : undefined,
                            bgcolor: isDark ? "#1E1E1E" : undefined,
                            "& .MuiOutlinedInput-notchedOutline": {
                              borderColor: isDark ? "rgba(255, 255, 255, 0.2)" : undefined,
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: isDark ? primaryColor : undefined,
                            },
                            "& .MuiSvgIcon-root": {
                              color: isDark ? primaryColor : undefined,
                            },
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: isDark
                                ? {
                                    bgcolor: "#1A1A1A",
                                    color: "#FFFFFF",
                                    border: "1px solid rgba(255, 255, 255, 0.15)",
                                  }
                                : {},
                            },
                          }}
                        >
                          <MenuItem value={false}>Page</MenuItem>
                          <MenuItem value={true}>External Link</MenuItem>
                        </Select>
                      </FormControl>

                      {isExt ? (
                        <TextField
                          label="External URL"
                          size="small"
                          placeholder="https://example.com"
                          value={lnk?.path || ""}
                          InputLabelProps={{
                            sx: { color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined },
                          }}
                          sx={{
                            flex: {xs: "1 1 auto", md: "0 0 34%"},
                            width: {xs: "100%", md: "auto"},
                            "& .MuiOutlinedInput-root": {
                              color: isDark ? "#FFFFFF" : undefined,
                              bgcolor: isDark ? "#1E1E1E" : undefined,
                              "& fieldset": {
                                borderColor: isDark ? "rgba(255, 255, 255, 0.2)" : undefined,
                              },
                              "&:hover fieldset": {
                                borderColor: isDark ? primaryColor : undefined,
                              },
                              "&.Mui-focused fieldset": {
                                borderColor: isDark ? primaryColor : undefined,
                              },
                            },
                          }}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocal((p) => {
                              const cols = [...(p.columns || [])];
                              const links = [...(cols[ci].links || [])];
                              links[li] = {
                                ...links[li],
                                isLink: true,
                                isExternal: true,
                                path: val,
                                to: val,
                              };
                              cols[ci] = {...cols[ci], links};
                              return {...p, columns: cols};
                            });
                          }}
                        />
                      ) : (
                        <FormControl size="small" sx={{flex: {xs: "1 1 auto", md: "0 0 34%"}, width: {xs: "100%", md: "auto"}}}>
                          <InputLabel sx={{ color: isDark ? "rgba(255, 255, 255, 0.7)" : undefined }}>
                            Page
                          </InputLabel>
                          <Select
                            value={lnk?.path || ""}
                            label="Page"
                            onChange={(e) => {
                              const val = e.target.value;
                              setLocal((p) => {
                                const cols = [...(p.columns || [])];
                                const links = [...(cols[ci].links || [])];
                                links[li] = {
                                  ...links[li],
                                  isLink: false,
                                  isExternal: false,
                                  path: val,
                                  to: val,
                                };
                                cols[ci] = {...cols[ci], links};
                                return {...p, columns: cols};
                              });
                            }}
                            sx={{
                              color: isDark ? "#FFFFFF" : undefined,
                              bgcolor: isDark ? "#1E1E1E" : undefined,
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: isDark ? "rgba(255, 255, 255, 0.2)" : undefined,
                              },
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: isDark ? primaryColor : undefined,
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                borderColor: isDark ? primaryColor : undefined,
                              },
                              "& .MuiSvgIcon-root": {
                                color: isDark ? primaryColor : undefined,
                              },
                            }}
                            MenuProps={{
                              PaperProps: {
                                sx: isDark
                                  ? {
                                      bgcolor: "#1A1A1A",
                                      color: "#FFFFFF",
                                      border: "1px solid rgba(255, 255, 255, 0.15)",
                                    }
                                  : {},
                              },
                            }}
                          >
                            <MenuItem value="">
                              <em>Select a page</em>
                            </MenuItem>
                            {pageOptions.map((item) => (
                              <MenuItem value={item.path} key={item.path}>
                                {item.name}
                              </MenuItem>
                            ))}
                            {lnk?.path && !pageOptions.some((item) => item.path === lnk.path) && (
                              <MenuItem value={lnk.path}>
                                {lnk.path}
                              </MenuItem>
                            )}
                          </Select>
                        </FormControl>
                      )}

                      <IconButton color="error" sx={{flex: "0 0 auto", alignSelf: {xs: "flex-end", md: "center"}}} onClick={() => setLocal((p) => {
                        const cols = [...(p.columns || [])];
                        const links = cols[ci].links.filter((_, i) => i !== li);
                        cols[ci] = {...cols[ci], links};
                        return {...p, columns: cols};
                      })}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  );
                })}
                <Box sx={{display: "flex", justifyContent: "end"}}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setLocal((p) => {
                      const cols = [...(p.columns || [])];
                      cols[ci] = {
                        ...(cols[ci] || {}),
                        links: [
                          ...(cols[ci]?.links || []),
                          { label: "", isLink: false, isExternal: false, path: "", to: "" },
                        ],
                      };
                      return {...p, columns: cols};
                    })}
                    sx={
                      isDark
                        ? {
                            color: primaryColor,
                            borderColor: primaryColor,
                            "&:hover": { borderColor: "#FFFFFF", color: "#FFFFFF" },
                          }
                        : undefined
                    }
                  >
                    Add Link
                  </Button>
                </Box>
              </Box>
            ))}

            <Button
              variant={isDark ? "contained" : "outlined"}
              onClick={() => setLocal((p) => ({
                ...p,
                columns: [
                  ...(p.columns || []),
                  {
                    title: "",
                    links: [
                      { label: "", isLink: false, isExternal: false, path: "", to: "" },
                    ],
                  },
                ],
              }))}
              sx={
                isDark
                  ? {
                      bgcolor: primaryColor,
                      color: "#000000",
                      fontWeight: 700,
                      px: 3,
                      "&:hover": { bgcolor: "#FFFFFF", color: "#000000" },
                    }
                  : undefined
              }
            >
              Add Column
            </Button>

            <Suspense fallback={<Box sx={{minHeight: 200}} />}>
              <Box sx={{mt: 4}}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 700, color: isDark ? "#FFFFFF" : "inherit" }}>
                  Footer Preview
                </Typography>
                <SelectedComponent local={local} />
              </Box>
            </Suspense>
          </Box>
        );
      }

      return (
        <Suspense fallback={<Box sx={{minHeight: 200}} />}>
          <SelectedComponent local={local} />
        </Suspense>
      );
  }
);

EditableFooter.displayName = "EditableFooter";
EditableFooter.propTypes = indexProps;

export default EditableFooter;
