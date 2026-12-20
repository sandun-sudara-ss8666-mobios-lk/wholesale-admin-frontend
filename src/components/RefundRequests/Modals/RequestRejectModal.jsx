import { useState } from "react";
import { Button, Box, Typography, Modal, Fade } from "@mui/material"; // Import Fade
import PropTypes from "prop-types";
import MTextField from "../../MarketTextField/MTextField";
import rejectIcon from "../../../assets/images/RefundRequests/refund-reject.png";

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
            minHeight: 320,
            maxHeight: "calc(100vh - 24px)",
            overflowY: "auto",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 2,
            borderRadius: 1,
          }}
        >
          {/* Photo at the middle-top */}
          <Box display="flex" justifyContent="center" mb={1}>
            <img
              src={rejectIcon}
              alt="Rejection Icon"
              style={{ width: 70, height: 70, borderRadius: "10%" }}
            />
          </Box>

          <Typography id="edit-brand-modal" variant="h6" textAlign="center" mb={2}>
            Rejection Note
          </Typography>

          {/* Text Field with Increased Vertical Space */}
          <Box>
            <MTextField
              control={control}
              name="rejectionnote"
              value={formData.rejectionnote || ""}
              placeholder="Please Write the Reject Reason"
              rules={{ required: "Rejection note is required" }}
              error={errors.rejectionnote}
              required
              helperText={errors.rejectionnote?.message}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, rejectionnote: e.target.value }))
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