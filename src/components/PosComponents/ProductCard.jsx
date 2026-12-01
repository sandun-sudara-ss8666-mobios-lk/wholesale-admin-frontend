import PropTypes from 'prop-types';
import { Card, CardMedia, CardContent, Typography, useTheme } from '@mui/material';

const ProductCard = ({ image, name, price, onClick }) => {
    const theme = useTheme();

    // Format price to include commas and two decimal points
    const formatPrice = (amount) => {
        return `Rs. ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <Card 
            onClick={onClick} // Add the onClick prop here
            sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                height: '100%', 
                cursor: 'pointer', 
                '&:hover': { boxShadow: 6 } // Optional hover effect
            }}
        >
            <CardMedia
                component="img"
                height="140"
                image={image}
                alt={name}
            />
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Typography
                    gutterBottom
                    variant="h5"
                    component="div"
                    sx={{
                        fontSize: theme.typography.h6.fontSize,
                        fontWeight: theme.typography.h5.fontWeight,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'normal',
                        display: 'block',
                        lineHeight: '1.5rem',
                        minHeight: '3rem',
                    }}
                >
                    {name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: theme.typography.body2.fontSize }}>
                    {formatPrice(price)}
                </Typography>
            </CardContent>
        </Card>
    );
};

ProductCard.propTypes = {
    image: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    onClick: PropTypes.func, // Add onClick to propTypes
};

export default ProductCard;
