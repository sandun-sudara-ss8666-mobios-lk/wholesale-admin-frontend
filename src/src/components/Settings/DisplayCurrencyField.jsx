import { Autocomplete, Box, TextField, Typography } from "@mui/material";
import { Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { apiGet } from "../../api/apiManager.js";
import { showAlterToast } from "../../utils/swalHelper.js";
import { savedCurrencyOptions } from "../../utils/exchangeRates.js";

export default function DisplayCurrencyField({
  control,
  disabled,
  currencyLocked = false,
}) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    apiGet({ path: "/exchange-rates" })
      .then((response) => {
        if (active)
          setOptions(
            savedCurrencyOptions(response.data.rates).map(
              ({ value, label }) => ({ code: value, label }),
            ),
          );
      })
      .catch((error) => {
        if (active) {
          setFailed(true);
          showAlterToast({
            icon: "error",
            title:
              error.response?.data?.message ||
              error.message ||
              "Unable to load saved currencies.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "start",
        width: "100%",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "baseline",
          flexWrap: "wrap",
          columnGap: 1,
          rowGap: 0.5,
        }}
      >
        <Typography
          component="label"
          htmlFor="shop-display-currency"
          variant="subtitle2"
          fontWeight={400}
          color="#000"
          sx={{ fontSize: "0.875rem" }}
        >
          Currency{" "}
          <Typography
            component="span"
            color="error"
            sx={{ fontSize: "inherit", lineHeight: "inherit" }}
          >
            *
          </Typography>
        </Typography>
        {currencyLocked && (
          <Typography
            id="shop-currency-lock-note"
            variant="caption"
            sx={{ color: "error.light" }}
          >
            Shop currency is locked after the first order.
          </Typography>
        )}
      </Box>
      <Controller
        name="display_currency"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Autocomplete
            id="shop-display-currency"
            options={options}
            loading={loading}
            value={
              options.find(({ code }) => code === field.value) ||
              (field.value ? { code: field.value, label: field.value } : null)
            }
            onChange={(_, option) => field.onChange(option?.code || "LKR")}
            onBlur={field.onBlur}
            isOptionEqualToValue={(option, value) => option.code === value.code}
            disableClearable
            disabled={disabled || loading || failed}
            fullWidth
            renderInput={(params) => (
              <TextField
                {...params}
                inputRef={field.ref}
                inputProps={{
                  ...params.inputProps,
                  "aria-describedby": currencyLocked
                    ? "shop-currency-lock-note"
                    : undefined,
                }}
                name={field.name}
                size="small"
                required
                error={!!error}
                helperText={
                  error?.message ||
                  (failed
                    ? "Saved currencies could not be loaded. Reload the page to try again."
                    : !loading &&
                        field.value &&
                        !options.some((option) => option.code === field.value)
                      ? `The current currency (${field.value}) has no saved rate. Only configured currencies can be selected.`
                      : "Only currencies with saved admin rates are available.")
                }
                sx={{
                  ".MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    mt: 1,
                    height: "36px",
                    fontSize: "0.875rem",
                    color: "black",
                  },
                  "& .MuiInputBase-input": { height: "auto" },
                }}
              />
            )}
          />
        )}
      />
    </Box>
  );
}

DisplayCurrencyField.propTypes = {
  control: PropTypes.object.isRequired,
  disabled: PropTypes.bool,
  currencyLocked: PropTypes.bool,
};
