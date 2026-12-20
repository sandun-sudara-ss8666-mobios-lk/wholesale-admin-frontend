import { useState } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Grid,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Cash from "../../../assets/images/Cash.jpg";
import Card from "../../../assets/images/Card.jpg";
import PaySlipModal from "./PaySlipModal";

const BuyNowModal = ({ open, onClose }) => {
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [showPaySlipModal, setShowPaySlipModal] = useState(false);

  const handlePaymentChange = (event) => {
    setPaymentMethod(event.target.value);
  };

  const handleBuyNow = () => {
    if (paymentMethod === "card") {
      onClose();
    } else if (paymentMethod === "cash") {
      setShowPaySlipModal(true);
    }
  };

  const handlePaySlipSubmit = () => {
    setShowPaySlipModal(false);
    onClose();
  };

  return (
    <>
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
            {/* Payment Options */}
            <Grid item xs={12}>
              <FormControl component="fieldset">
                <Typography variant="h6" gutterBottom>
                  Select Payment Method
                </Typography>
                <RadioGroup
                  aria-label="payment-method"
                  name="payment-method"
                  value={paymentMethod}
                  onChange={handlePaymentChange}
                >
                  <FormControlLabel
                    value="cash"
                    control={<Radio />}
                    label={
                      <Box display="flex" alignItems="center">
                        <img
                          src={Cash}
                          width={40}
                          alt="Cash"
                          style={{ marginRight: 8 }}
                        />
                        Cash
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="card"
                    control={<Radio />}
                    label={
                      <Box display="flex" alignItems="center">
                        <img
                          src={Card}
                          width={40}
                          alt="Card"
                          style={{ marginRight: 8 }}
                        />
                        Card
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </Grid>

            {/* Action Button */}
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={handleBuyNow}
              >
                Buy Now
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>

      {/* Card Details Modal */}
      <PaySlipModal
        open={showPaySlipModal}
        onClose={() => setShowPaySlipModal(false)}
        onSubmit={handlePaySlipSubmit}
      />
    </>
  );
};

BuyNowModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default BuyNowModal;
