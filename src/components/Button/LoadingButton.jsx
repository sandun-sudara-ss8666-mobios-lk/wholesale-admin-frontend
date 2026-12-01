import PropTypes from "prop-types";
import {Button, CircularProgress, useTheme} from "@mui/material";

const LoadingButton = ({variant, isLoading, text, prefixIcon, suffixIcon, sx, onClick}) => {
    const theme = useTheme()
    const PrefixIcon = prefixIcon;
    const SuffixIcon = suffixIcon;

    return (
        <Button
            variant={variant || "outlined"}
            disabled={isLoading}
            sx={{
                marginLeft: 2,
                paddingRight: 2,
                display: 'flex',
                height: '36px',
                alignItems: 'center',
                justifyContent: 'center',
                width: '130px',
                fontWeight: theme.typography.button.fontWeight,
                fontSize: theme.typography.button.fontSize,
                ...sx
            }}
            onClick={onClick}
        >
            {isLoading ? (
                <CircularProgress size={16}/>
            ) : (
                <>
                    {PrefixIcon && (
                        <PrefixIcon sx={{fontSize: "16px", mr: 0.5, color: "inherit"}}/>
                    )}


                    {text || "Button"}

                    {SuffixIcon && (
                        <SuffixIcon sx={{fontSize: "16px", ml: 0.5, color: "inherit"}}/>
                    )}
                </>
            )}
        </Button>
    );
};

LoadingButton.propTypes = {
    variant: PropTypes.oneOf(["text", "outlined", "contained"]),
    isLoading: PropTypes.bool,
    text: PropTypes.string.isRequired,
    prefixIcon: PropTypes.elementType,
    suffixIcon: PropTypes.elementType,
    sx: PropTypes.object,
    onClick: PropTypes.func,
};

export default LoadingButton;
