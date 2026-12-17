import { useState } from "react";
import { Button, Box, Typography, Modal, Fade } from "@mui/material"; // Import Fade
import PropTypes from "prop-types";
import MTextField from "../../MarketTextField/MTextField";
import approveIcon from "../../../assets/images/RefundRequests/refund-approve.png";

const RequestRejectModal = ({
  openModal,
  handleCloseModal,
  control,
  formData,
  setFormData,
  errors,
}) => {
  const [isSubmitting] = useState(false);

  return (
    <Modal
      open={openModal}
      onClose={handleCloseModal}
      aria-labelledby="edit-brand-modal"
      closeAfterTransition // Ensure modal closes after transition completes
    >
      {/* Fade transition for smooth animation */}
      <Fade in={openModal} timeout={400}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "calc(100vw - 24px)", sm: 500 },
            maxWidth: "100%",
            minHeight: 350,
            maxHeight: "calc(100vh - 24px)",
            overflowY: "auto",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: { xs: 2, sm: 3 },
            borderRadius: 1,
          }}
        >
          {/* Photo at the middle-top */}
          <Box display="flex" justifyContent="center" mb={{ xs: 2.5, sm: 5 }}>
            <img


              src={approveIcon}
              alt="approve Icon"
              style={{ width: 40, height: 40, borderRadius: "10%" }}
            />
          </Box>

          <Typography id="edit-brand-modal" variant="h6" textAlign="center" mb={2}>
          Approval Note
          </Typography>

          {/* Text Field with Increased Vertical Space */}
          <Box>
            <MTextField
              control={control}
              name="approvalnote"
              value={formData.approvalnote || ""}
              placeholder="Please Write the Approve Reason"
              rules={{ required: "Approve note is required" }}
              error={errors.approvalnote}
              required
              helperText={errors.approvalnote?.message}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, approvalnote: e.target.value }))
              }
              fullWidth
              multiline
              rows={4}
              sx={{ mb: 2 }}
            />
          </Box>

          {/* Buttons */}
          <Box display="flex" gap={2} justifyContent="flex-end" mt={2}>
            <Button
              variant="outlined"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              sx={{ textTransform: "none" }}
            >
              Close
            </Button>
            <Button
              variant="contained"
              color="primary"
              disabled={isSubmitting}
              sx={{ textTransform: "none" }}
            >
              Submit
            </Button>
          </Box>
        </Box>
      </Fade>
    </Modal>
  );
};

RequestRejectModal.propTypes = {
  openModal: PropTypes.bool.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
  control: PropTypes.object.isRequired,
  formData: PropTypes.object.isRequired,
  setFormData: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
};

export default RequestRejectModal;