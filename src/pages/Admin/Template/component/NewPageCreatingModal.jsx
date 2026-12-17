import {
    Button,
    Checkbox,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Modal,
    Paper,
    TextField,
    Typography
} from "@mui/material";
import { useSelector } from "react-redux";
import { useState, useMemo } from "react";

import { selectSelectedPalette } from "../../../../reducers/palletteReducer.js";
import { selectCustomPages } from "../../../../reducers/pagesReducer.js";

const RESERVED_PATHS = ["contact", "home", "about-us"];

const NewPageCreatingModal = ({ open, onClose, handleCreatePage }) => {

    const selectedColorPalette = useSelector(selectSelectedPalette);
    const createdPages = useSelector(selectCustomPages) || [];

    const [values, setValues] = useState({
        pageName: "",
        path: "",
        visible: false,
        isCustomPage: false,
    });

    const handleChange = (field) => (e) => {
        const value = field === "visible" ? e.target.checked : e.target.value;

        setValues((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const normalizedPath = values.path.toLowerCase().trim();

    const pathValidation = useMemo(() => {
        if (!normalizedPath) return "";

        if (RESERVED_PATHS.includes(normalizedPath)) {
            return `"${values.path}" is a reserved path.`;
        }

        const exists = createdPages.some(
            (page) => page.path?.toLowerCase().trim() === normalizedPath
        );

        if (exists) {
            return `"${values.path}" already exists.`;
        }

        return "";
    }, [normalizedPath, createdPages, values.path]);

    const hasPathError = Boolean(pathValidation);

    const handleSubmit = () => {
        const { pageName, path, visible, isCustomPage } = values;
        handleCreatePage(pageName, path, visible, isCustomPage);
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
        >
            <Paper
                sx={{
                    width: { xs: "90%", sm: 400 },
                    maxWidth: "calc(100vw - 24px)",
                    maxHeight: "calc(100vh - 24px)",
                    overflowY: "auto",
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 2,
                    boxShadow: 24,
                    background: "white",
                }}
            >
                <DialogTitle
                    sx={{
                        p: 0,
                        mb: 2,
                        fontSize: "1.5rem",
                        fontWeight: "bold",
                        color: selectedColorPalette?.primary || "#4EC25C",
                    }}
                >
                    Create New Page
                </DialogTitle>

                <DialogContent
                    sx={{
                        padding: "8px 0",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                    }}
                >
                    <TextField
                        fullWidth
                        label="Page Name"
                        value={values.pageName}
                        onChange={handleChange("pageName")}
                        placeholder="e.g. About Us, Contact, FAQ"
                        autoFocus
                        sx={{mt:1}}
                    />

                    <TextField
                        fullWidth
                        label="Path"
                        value={values.path}
                        onChange={handleChange("path")}
                        error={hasPathError}
                        helperText={pathValidation}
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={values.visible}
                                onChange={handleChange("visible")}
                            />
                        }
                        label="Show in navigation bar"
                    />

                    <Typography
                        variant="body2"
                        sx={{ mt: 1, color: "gray", fontSize: "0.875rem" }}
                    >
                        This will create a new page with a rich text editor for content.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ p: 0, gap: 1, flexWrap: "wrap" }}>
                    <Button
                        onClick={onClose}
                        variant="outlined"
                        sx={{
                            borderColor: "#ccc",
                            color: "#666",
                            "&:hover": {
                                borderColor: "#999",
                                backgroundColor: "#f5f5f5",
                            },
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={!values.pageName || !values.path || hasPathError}
                        sx={{
                            backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                            "&:hover": {
                                backgroundColor:
                                    selectedColorPalette?.secondary || "#45A049",
                            },
                        }}
                    >
                        {values.isCustomPage ? "Create Custom Page" : "Add Item"}
                    </Button>
                </DialogActions>
            </Paper>
        </Modal>
    );
};

export default NewPageCreatingModal;