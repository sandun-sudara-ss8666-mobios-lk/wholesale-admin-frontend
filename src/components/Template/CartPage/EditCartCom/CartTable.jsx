import { styled, Table } from "@mui/material";

// On narrow screens keep each product and its labeled amounts together.
const CartTable = styled(Table)(({ theme }) => ({
    [theme.breakpoints.down("sm")]: {
        "&, & tbody": { display: "block" },
        "& thead": { display: "none" },
        "& thead[data-select-all], & thead[data-select-all] tr": { display: "block" },
        "& thead[data-select-all] th": { display: "none" },
        "& thead[data-select-all] th:first-child": {
            display: "flex",
            alignItems: "center",
            width: "100%",
            padding: theme.spacing(0.5, 1),
            "&::after": { content: '"Select all"' },
        },
        "& tbody tr": {
            display: "grid",
            gridTemplateColumns: "auto auto minmax(0, 1fr) auto",
            alignItems: "center",
            gap: theme.spacing(1),
            padding: theme.spacing(1.5),
            "& + tr": { borderTop: "1px solid", borderColor: theme.palette.divider },
        },
        "& tbody td": {
            padding: 0,
            border: 0,
            width: "auto",
            minWidth: 0,
            overflowWrap: "anywhere",
        },
        "& tbody td[data-product]": { gridColumnEnd: -2 },
        "& tbody td[data-action]": { gridColumn: -2, gridRow: 1 },
        "& tbody td[colspan]": { gridColumn: "1 / -1" },
        "& tbody td[data-label]": {
            gridColumn: "1 / -1",
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            "&::before": { content: "attr(data-label)", fontWeight: 500, fontSize: "0.875rem" },
        },
        "& tbody img": { width: 56, height: 56 },
    },
}));

export default CartTable;
