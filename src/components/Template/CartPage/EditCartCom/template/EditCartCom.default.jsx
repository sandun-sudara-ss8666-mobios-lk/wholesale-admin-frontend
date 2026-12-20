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
    Switch,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import CartTable from "../CartTable.jsx";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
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

const EditCartComDefault = ({
    isEditMode,
    products,
    selectedItems,
    selectAll,
    deliveryMethod,
    tempTextContent,
    tempPageSettings,
    fontSettings,
    selectedColorPalette,
    selectedPalette,
    tableHeaderColor,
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
            border: `2px solid ${selectedColorPalette?.primary}`,
            p: {xs: 1.5, sm: 3},
        }}
    >
        <Box sx={{display: "flex", alignItems: "center", mb: 2, width: {xs: "100%", sm: "50%"}}}>
            {renderEditableText({
                field: "pageTitle",
                value: tempTextContent?.pageTitle,
                variant: "h4",
                sx: {
                    fontWeight: "bold",
                    mb: 0,
                    fontFamily: fontSettings.header1.font,
                    fontSize: fontSettings.header1.size,
                    color: fontSettings.header1.color,
                    width: "100%",
                },
            })}
        </Box>

        <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
                <Box
                    sx={{
                        mb: 2,
                        display: "flex",
                        flexDirection: {xs: "column", sm: "row"},
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        alignItems: "center",
                    }}
                >
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={selectAll}
                                onChange={handleSelectAll}
                                sx={{
                                    color: selectedPalette.primary,
                                    "&.Mui-checked": {
                                        color: selectedPalette.primary,
                                    },
                                }}
                            />
                        }
                        label={`Select All (${selectedItems.length})`}
                    />
                    <Box>
                        <RadioGroup
                            row
                            name="deliveryMethod"
                            value={deliveryMethod}
                            onChange={handleDeliveryMethodChange}
                        >
                            <StyledRadioOption
                                label="Delivery"
                                value="Delivery"
                                selectedPalette={selectedPalette}
                            />
                            <StyledRadioOption
                                label="Pick Up"
                                value="PickUp"
                                selectedPalette={selectedPalette}
                            />
                        </RadioGroup>
                    </Box>
                </Box>

                <TableContainer component={Paper} sx={{mb: 3, boxShadow: "none"}}>
                    <CartTable>
                        <TableHead sx={{bgcolor: tableHeaderColor}}>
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
                                <TableRow
                                    key={product.id}
                                    sx={{"&:last-child td, &:last-child th": {border: 0}}}
                                >
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedItems.includes(product.id)}
                                            onChange={(event) => handleSelectItem(event, product.id)}
                                            sx={{
                                                color: selectedPalette.primary,
                                                "&.Mui-checked": {
                                                    color: selectedPalette.primary,
                                                },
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
                                                    width: 80,
                                                    height: 80,
                                                    mr: 2,
                                                    objectFit: "contain",
                                                }}
                                            />
                                        )}
                                        <Box>
                                            <Typography
                                                variant="subtitle1"
                                                sx={{fontWeight: "bold"}}
                                            >
                                                {product.name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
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
                                        <Typography>
                                            RS {product.price * product.quantity}
                                        </Typography>
                                    </TableCell>
                                    {tempPageSettings?.isShowDeleteButtonEachRow && (
                                        <TableCell data-action="" align="center">
                                            <Button size="small" sx={{minWidth: 0}}>
                                                <DeleteOutlinedIcon
                                                    fontSize="small"
                                                    sx={{color: selectedPalette.primary}}
                                                />
                                            </Button>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </CartTable>
                </TableContainer>
            </Grid>

            <Grid
                item
                xs={12}
                md={4}
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <Card
                    sx={{
                        bgcolor: "#f5f5f5",
                        border: "1px solid #e0e0e0",
                        borderRadius: 2,
                        width: "100%",
                    }}
                >
                    <CardContent sx={{p: {xs: 2, sm: 3}}}>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                mb: 1.5,
                            }}
                        >
                            {renderEditableText({
                                field: "orderSummaryTitle",
                                value: tempTextContent?.orderSummaryTitle,
                                variant: "h5",
                                sx: {
                                    fontWeight: "bold",
                                    fontSize: fontSettings.header2.size,
                                    width: {xs: "100%", sm: 200},
                                    color: fontSettings.header2.color,
                                    fontFamily: fontSettings.header2.font,
                                    textAlign: "center",
                                },
                            })}
                        </Box>
                        {isEditMode && (
                            <FormControlLabel
                                sx={{mb: 1.5}}
                                control={
                                    <Switch
                                        checked={tempPageSettings?.isShowDiscount !== false}
                                        onChange={() => handlePageSettingChange("isShowDiscount")}
                                        sx={{
                                            "& .MuiSwitch-switchBase.Mui-checked": {
                                                color: selectedPalette.primary,
                                            },
                                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                                backgroundColor: selectedPalette.primary,
                                            },
                                        }}
                                    />
                                }
                                label="Display Discount"
                            />
                        )}
                        <Box sx={{display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 1.5}}>
                            {renderEditableText({
                                field: "subTotalText",
                                value: tempTextContent?.subTotalText,
                                sx: {width: {xs: isEditMode ? "100%" : "auto", sm: 200}},
                            })}
                            {!isEditMode && (
                                <Typography variant="body1">
                                    Rs {subtotal.toFixed(2)}
                                </Typography>
                            )}
                        </Box>
                        {tempPageSettings?.isShowDiscount !== false && (
                        <Box sx={{display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 1.5}}>
                            {renderEditableText({
                                field: "discountText",
                                value: tempTextContent?.discountText,
                                sx: {width: {xs: isEditMode ? "100%" : "auto", sm: 200}},
                            })}
                            {!isEditMode && (
                                <Typography variant="body1">
                                    Rs {discount.toFixed(2)}
                                </Typography>
                            )}
                        </Box>
                        )}
                        <Divider sx={{my: 2}}/>
                        <Box sx={{display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 3}}>
                            {renderEditableText({
                                field: "totalText",
                                value: tempTextContent?.totalText,
                                variant: "h6",
                                sx: {width: {xs: isEditMode ? "100%" : "auto", sm: 200}},
                            })}
                            {!isEditMode && (
                                <Typography
                                    variant="h6"
                                    sx={{
                                        fontWeight: "bold",
                                        color: selectedPalette.primary,
                                    }}
                                >
                                    Rs {total.toFixed(2)}
                                </Typography>
                            )}
                        </Box>
                        {isEditMode ? (
                            renderEditableText({
                                field: "payButtonText",
                                value: tempTextContent?.payButtonText,
                                variant: "h6",
                                sx: {width: {xs: "100%", sm: 200}},
                            })
                        ) : (
                            <Button
                                variant="contained"
                                fullWidth
                                sx={{
                                    bgcolor: selectedPalette.primary,
                                    "&:hover": {bgcolor: "#d32f2f"},
                                    py: 1.5,
                                    borderRadius: 1,
                                    textTransform: "none",
                                    fontSize: "1.1rem",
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
    </Paper>
);

StyledRadioOption.propTypes = {
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    selectedPalette: templateProps.selectedPalette,
};
EditCartComDefault.propTypes = templateProps;

export default EditCartComDefault;
