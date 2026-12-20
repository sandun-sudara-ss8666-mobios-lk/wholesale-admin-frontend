import {
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Divider,
    FormControlLabel,
    Grid,
    Paper,
    Radio,
    RadioGroup,
    Stack,
    Switch,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import CartTable from "../CartTable.jsx";
import {alpha} from "@mui/material/styles";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import {Truck} from "lucide-react";
import PropTypes from "prop-types";
import {templateProps} from "../EditCartCom.type.js";

const StyledRadioOption = ({
    value,
    label,
    selectedPalette,
    ...otherProps
}) => (
    <FormControlLabel
        value={value}
        label={label}
        control={
            <Radio
                sx={{
                    color: selectedPalette.primary,
                    "&.Mui-checked": {
                        color: selectedPalette.primary,
                    },
                }}
            />
        }
        {...otherProps}
    />
);

const SummaryRow = ({label, value, accent}) => (
    <Box sx={{display: "flex", justifyContent: "space-between", gap: 2}}>
        <Box sx={{fontSize: 14, color: "rgba(255,255,255,0.58)", letterSpacing: "0.08em"}}>
            {label}
        </Box>
        <Typography sx={{fontSize: 14, color: accent || "rgba(255,255,255,0.9)"}}>
            {value}
        </Typography>
    </Box>
);

const EditCartComBlack = ({
    isEditMode,
    products,
    selectedItems,
    selectAll,
    deliveryMethod,
    tempTextContent,
    tempPageSettings,
    fontSettings,
    accentColor,
    subtotal,
    discount,
    total,
    renderEditableText,
    handlePageSettingChange,
    handleSelectAll,
    handleSelectItem,
    handleDeliveryMethodChange,
}) => (
    <Paper
        elevation={10}
        sx={{
            position: "relative",
            overflow: "hidden",
            border: `2px solid ${accentColor}`,
            bgcolor: "#080808",
            color: "#f5efe2",
            p: 0,
        }}
    >
        <Box
            sx={{
                borderBottom: "1px solid rgba(255,255,255,0.1)",
                background:
                    "radial-gradient(circle at top, rgba(255,255,255,0.08), rgba(8,8,8,0) 46%)",
                py: {xs: 6, md: 8},
                px: {xs: 2, sm: 3},
                textAlign: "center",
            }}
        >
            <Box sx={{maxWidth: 560, mx: "auto"}}>
                {renderEditableText({
                    field: "pageTitle",
                    value: tempTextContent?.pageTitle,
                    variant: "h4",
                    sx: {
                        fontWeight: "bold",
                        fontFamily: fontSettings.header1.font,
                        fontSize: fontSettings.header1.size,
                        color: accentColor,
                        textAlign: "center",
                        width: "100%",
                    },
                })}
            </Box>
            <Typography
                sx={{
                    mt: 2,
                    fontSize: 12,
                    letterSpacing: "0.3em",
                    color: "rgba(255,255,255,0.5)",
                    textTransform: "uppercase",
                }}
            >
                Home <Box component="span" sx={{mx: 1.5, color: alpha(accentColor, 0.65)}}>/</Box>
                <Box component="span" sx={{color: accentColor}}>Cart</Box>
            </Typography>
        </Box>

        <Box sx={{p: {xs: 2, md: 4}}}>
            <Grid container spacing={4}>
                <Grid item xs={12} lg={8}>
                    <Box
                        sx={{
                            mb: 2.5,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: {xs: "flex-start", md: "center"},
                            flexDirection: {xs: "column", md: "row"},
                            gap: 2,
                            border: "1px solid rgba(255,255,255,0.12)",
                            bgcolor: "rgba(255,255,255,0.04)",
                            px: 2.5,
                            py: 2,
                        }}
                    >
                        <FormControlLabel
                            sx={{
                                color: "rgba(255,255,255,0.82)",
                                "& .MuiFormControlLabel-label": {
                                    fontSize: 14,
                                    letterSpacing: "0.08em",
                                },
                            }}
                            control={
                                <Checkbox
                                    checked={selectAll}
                                    onChange={handleSelectAll}
                                    sx={{
                                        color: accentColor,
                                        "&.Mui-checked": {color: accentColor},
                                    }}
                                />
                            }
                            label={`Select All (${selectedItems.length})`}
                        />
                        <RadioGroup
                            row
                            name="deliveryMethod"
                            value={deliveryMethod}
                            onChange={handleDeliveryMethodChange}
                            sx={{
                                gap: 1,
                                "& .MuiFormControlLabel-label": {
                                    color: "rgba(255,255,255,0.72)",
                                    fontSize: 12,
                                    letterSpacing: "0.12em",
                                    textTransform: "uppercase",
                                },
                            }}
                        >
                            <StyledRadioOption
                                label="Delivery"
                                value="Delivery"
                                selectedPalette={{primary: accentColor}}
                            />
                            <StyledRadioOption
                                label="Pick Up"
                                value="PickUp"
                                selectedPalette={{primary: accentColor}}
                            />
                        </RadioGroup>
                    </Box>

                    <TableContainer
                        component={Paper}
                        sx={{
                            mb: 3,
                            overflowX: "auto",
                            bgcolor: "#0d0d0d",
                            backgroundImage: "none",
                            border: "1px solid rgba(255,255,255,0.12)",
                            borderRadius: 0,
                            boxShadow: "none",
                            "& .MuiTableCell-root": {
                                borderColor: "rgba(255,255,255,0.08)",
                                color: "rgba(255,255,255,0.86)",
                            },
                            "& .MuiTableHead-root .MuiTableCell-root": {
                                bgcolor: "rgba(255,255,255,0.05)",
                                color: "#ffffff",
                                fontWeight: 600,
                            },
                        }}
                    >
                        <CartTable>
                            <TableHead>
                                <TableRow>
                                    <TableCell width="50px"/>
                                    <TableCell>Product</TableCell>
                                    <TableCell align="center">Price</TableCell>
                                    <TableCell align="center">Quantity</TableCell>
                                    <TableCell align="center">Total</TableCell>
                                    {tempPageSettings?.isShowDeleteButtonEachRow && (
                                        <TableCell align="center">Action</TableCell>
                                    )}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {products.map((product) => (
                                    <TableRow key={product.id} sx={{"&:last-child td, &:last-child th": {border: 0}}}>
                                        <TableCell>
                                            <Checkbox
                                                checked={selectedItems.includes(product.id)}
                                                onChange={(event) => handleSelectItem(event, product.id)}
                                                sx={{
                                                    color: accentColor,
                                                    "&.Mui-checked": {color: accentColor},
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell data-product="" sx={{display: "flex", alignItems: "center"}}>
                                            {tempPageSettings?.isShowProductImage && (
                                                <Box
                                                    component="img"
                                                    src={product.image}
                                                    alt={product.name}
                                                    sx={{
                                                        width: 82,
                                                        height: 82,
                                                        mr: 2,
                                                        objectFit: "contain",
                                                        bgcolor: "rgba(255,255,255,0.06)",
                                                        border: "1px solid rgba(255,255,255,0.08)",
                                                    }}
                                                />
                                            )}
                                            <Box>
                                                <Typography variant="subtitle1" sx={{fontWeight: "bold"}}>
                                                    {product.name}
                                                </Typography>
                                                <Typography variant="body2" sx={{color: "rgba(255,255,255,0.55)"}}>
                                                    {product.description}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell data-label="Price" align="center">
                                            <Typography>RS {product.price}</Typography>
                                        </TableCell>
                                        <TableCell data-label="Quantity" align="center">
                                            <Typography>{product.quantity}</Typography>
                                        </TableCell>
                                        <TableCell data-label="Total" align="center">
                                            <Typography>RS {product.price * product.quantity}</Typography>
                                        </TableCell>
                                        {tempPageSettings?.isShowDeleteButtonEachRow && (
                                            <TableCell data-action="" align="center">
                                                <Button size="small" sx={{minWidth: 0}}>
                                                    <DeleteOutlinedIcon fontSize="small" sx={{color: accentColor}}/>
                                                </Button>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </CartTable>
                    </TableContainer>
                </Grid>

                <Grid item xs={12} lg={4}>
                    <Card
                        sx={{
                            position: {lg: "sticky"},
                            top: 96,
                            bgcolor: "rgba(18,18,18,0.86)",
                            border: `1px solid ${alpha(accentColor, 0.45)}`,
                            borderRadius: 0,
                            width: "100%",
                            color: "#f5efe2",
                        }}
                    >
                        <CardContent sx={{p: {xs: 2, sm: 4}}}>
                            <Box sx={{mb: 3}}>
                                {renderEditableText({
                                    field: "orderSummaryTitle",
                                    value: tempTextContent?.orderSummaryTitle,
                                    variant: "h5",
                                    sx: {
                                        fontWeight: "bold",
                                        fontSize: fontSettings.header2.size,
                                        width: "100%",
                                        color: accentColor,
                                        fontFamily: "serif",
                                    },
                                })}
                            </Box>
                            {isEditMode && (
                                <FormControlLabel
                                    sx={{mb: 2, color: "rgba(255,255,255,0.78)"}}
                                    control={
                                        <Switch
                                            checked={tempPageSettings?.isShowDiscount !== false}
                                            onChange={() => handlePageSettingChange("isShowDiscount")}
                                            sx={{
                                                "& .MuiSwitch-switchBase.Mui-checked": {
                                                    color: accentColor,
                                                },
                                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                                    backgroundColor: accentColor,
                                                },
                                            }}
                                        />
                                    }
                                    label="Display Discount"
                                />
                            )}
                            <Stack spacing={1.8}>
                                <SummaryRow
                                    label={renderEditableText({
                                        field: "subTotalText",
                                        value: tempTextContent?.subTotalText,
                                        sx: {width: isEditMode ? "100%" : "auto", color: "rgba(255,255,255,0.62)"},
                                    })}
                                    value={`Rs ${subtotal.toFixed(2)}`}
                                />
                                {tempPageSettings?.isShowDiscount !== false && (
                                <SummaryRow
                                    label={renderEditableText({
                                        field: "discountText",
                                        value: tempTextContent?.discountText,
                                        sx: {width: isEditMode ? "100%" : "auto", color: "rgba(255,255,255,0.62)"},
                                    })}
                                    value={`Rs ${discount.toFixed(2)}`}
                                    accent={accentColor}
                                />
                                )}
                            </Stack>
                            <Divider sx={{my: 3, borderColor: alpha(accentColor, 0.35)}}/>
                            <Box sx={{display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", mb: 3, gap: 2}}>
                                {renderEditableText({
                                    field: "totalText",
                                    value: tempTextContent?.totalText,
                                    variant: "h6",
                                    sx: {
                                        width: isEditMode ? "100%" : "auto",
                                        color: "rgba(255,255,255,0.72)",
                                        letterSpacing: isEditMode ? 0 : "0.28em",
                                        textTransform: isEditMode ? "none" : "uppercase",
                                        fontSize: isEditMode ? "inherit" : 12,
                                    },
                                })}
                                {!isEditMode && (
                                    <Typography sx={{fontFamily: "serif", fontSize: {xs: 22, sm: 28}, color: accentColor}}>
                                        Rs {total.toFixed(2)}
                                    </Typography>
                                )}
                            </Box>
                            {isEditMode ? (
                                renderEditableText({
                                    field: "payButtonText",
                                    value: tempTextContent?.payButtonText,
                                    variant: "h6",
                                    sx: {width: "100%", color: accentColor},
                                })
                            ) : (
                                <Button
                                    variant="contained"
                                    fullWidth
                                    startIcon={<Truck size={16}/>}
                                    sx={{
                                        bgcolor: accentColor,
                                        color: "#080808",
                                        "&:hover": {bgcolor: accentColor, filter: "brightness(1.08)"},
                                        py: 1.5,
                                        borderRadius: 0,
                                        textTransform: "uppercase",
                                        fontSize: "0.95rem",
                                        fontWeight: 700,
                                        letterSpacing: "0.12em",
                                        fontFamily: fontSettings.header2.font,
                                    }}
                                >
                                    {tempTextContent?.payButtonText}
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    </Paper>
);

StyledRadioOption.propTypes = {
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    selectedPalette: templateProps.selectedPalette,
};
SummaryRow.propTypes = {
    label: PropTypes.node,
    value: PropTypes.string,
    accent: PropTypes.string,
};
EditCartComBlack.propTypes = templateProps;

export default EditCartComBlack;
