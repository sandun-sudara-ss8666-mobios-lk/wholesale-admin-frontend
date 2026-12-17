import PropTypes from "prop-types";
import { useState } from "react";
import { Modal, Box, Typography, IconButton, Grid, Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import { useDropzone } from "react-dropzone";
import { useForm, Controller } from "react-hook-form";
import MTextField from '../../MarketTextField/MTextField'; 

const PaySlipModal = ({ open, onClose, onSubmit }) => {
  const { control, handleSubmit } = useForm();
  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState("");

  const { getRootProps, getInputProps } = useDropzone({
    accept: "image/*,application/pdf",
    onDrop: (acceptedFiles) => {
      const uploadedFile = acceptedFiles[0];
      setFile(uploadedFile);
      setFileType(uploadedFile.type);
    },
  });

  const handlePdfClick = (event) => {
    event.preventDefault();
    const pdfUrl = URL.createObjectURL(file);
    window.open(pdfUrl, "_blank");
  };

  const handleDeleteFile = () => {
    setFile(null);
    setFileType("");
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "calc(100vw - 24px)", sm: 600 },
          maxWidth: "calc(100vw - 24px)",
          maxHeight: "calc(100vh - 24px)",
          overflowY: "auto",
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <IconButton
          sx={{ position: "absolute", top: 8, right: 8 }}
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Submit Pay Slip
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="body2" color="textSecondary">
              Upload Pay Slip (Image or PDF)
            </Typography>
            <Box
              {...getRootProps()}
              sx={{
                border: "2px dashed #3f51b5",
                padding: 2,
                textAlign: "center",
                cursor: "pointer",
                borderRadius: 1,
                backgroundColor: "#f9f9f9",
              }}
            >
              <input {...getInputProps()} />
              <Typography variant="body2" color="textSecondary">
                Drag & drop your pay slip here, or click to select a file
              </Typography>
            </Box>
          </Grid>

          {file && fileType.startsWith("image") && (
            <Grid item xs={12}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                <Box
                  sx={{
                    border: "1px solid #ccc",
                    padding: 1,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    position: "relative",
                  }}
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt="Uploaded file preview"
                    style={{ maxWidth: "100%", maxHeight: 200 }}
                  />
                  <IconButton
                    sx={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      color: "red",
                    }}
                    onClick={handleDeleteFile}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            </Grid>
          )}

          {file && fileType === "application/pdf" && (
            <Grid item xs={12}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 1,
                    maxWidth: "100%",
                    position: "relative",
                  }}
                >
                  <a
                    href={URL.createObjectURL(file)}
                    download={file.name}
                    onClick={handlePdfClick}
                    style={{ textDecoration: "none", maxWidth: "100%" }}
                  >
                    <Button variant="contained" color="secondary" sx={{ maxWidth: "100%", wordBreak: "break-all" }}>
                      {file.name}
                    </Button>
                  </a>
                  <IconButton
                    sx={{
                      marginLeft: 1,
                      color: "red",
                    }}
                    onClick={handleDeleteFile}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            </Grid>
          )}

          <Grid item xs={12}>
            <Controller
              name="remarks"
              control={control}
              defaultValue=""
              render={({ field }) => (
                <MTextField
                  {...field}
                  name="remarks"
                  control={control} 
                  label="Add Remark"
                  fullWidth
                  multiline
                  rows={4}
                  variant="outlined"
                />
              )}
            />
          </Grid>

          <Grid item xs={12}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleSubmit(onSubmit)}
            >
              Submit
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};

PaySlipModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

export default PaySlipModal;
