import { Box, useTheme, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, Rating, Tooltip, alpha, CircularProgress } from '@mui/material';
import MSearchField from '../../MarketSearchField/MSearchField';
import NoData from '../../../assets/images/nodata.png';
import PropTypes from 'prop-types';
import { styled } from '@mui/system';
import StarIcon from '@mui/icons-material/Star';

function ReviewTable({reviews, loading}) {

    const theme = useTheme();

    // Custom styled Rating component
    const StyledRating = styled(Rating)({
        '& .MuiRating-iconFilled': {
            color: alpha(theme.palette.primary.main, 1), // Change this to your desired color
        },
        '& .MuiRating-iconHover': {
            color: alpha(theme.palette.primary.main, 1), // Change this to your desired hover color
        },
    });

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'center',
          gap: { xs: 1.5, sm: 0 },
        }}
      >
        <Typography
            sx={{
                fontSize: theme.typography.h6.fontSize,
                fontWeight: 600,
            }}
        >
            Review table
        </Typography>
        <Box sx={{ flex: 1, display: { xs: 'none', sm: 'block' } }}/>
        <Box sx={{ width: { xs: '100%', sm: '55%', md: '40%' }, display: 'flex', alignItems: 'center', gap: 1 }}>
            <MSearchField
                onChange={(e) => console.log(e.target.value)}
                placeholder="Search"
                fullWidth={true}
            />
            <Button variant="contained" color="primary" sx={{ flexShrink: 0 }}>
                Search
            </Button>
        </Box>
      </Box>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box 
          sx={{
            overflowX: 'auto',
            borderRadius: 1,
          }}
        > 
        { loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <CircularProgress/>
            </Box>
        ) : (
            <Table sx={{ width: '100%', minWidth: 650, borderCollapse: 'collapse' }}>
                <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
                    <TableRow>                            
                        <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                        <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Reviewer</TableCell>
                        <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Reviewer Email</TableCell>
                        <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Review Description</TableCell>
                        <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Rating</TableCell>   
                    </TableRow>
                </TableHead>
                <TableBody>
                        {reviews.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan="4" sx={{ textAlign: 'center', padding: '20px' }}>
                                <Box>
                                    <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px' }} />
                                    <Typography variant="body2" color="textSecondary">
                                        No Data Found
                                    </Typography>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ) : (
                        reviews.map((reviews, index) => (
                        <TableRow key={reviews.id}>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {index + 1}
                            </TableCell>
                            <TableCell
                                sx={{
                                    padding: '12px 16px',
                                    borderBottom: '1px solid #f0f0f0',
                                    fontSize: theme.typography.body2.fontSize,
                                    textAlign: 'left',
                                }}
                            >
                                <span>{reviews.user.name}</span>
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                                {reviews.user.email}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                                {reviews.review_description}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, display: 'flex', alignItems: 'center', justifyContent: 'center', }}>
                                <Tooltip title={`${reviews.rating}/5`} placement="right" arrow>
                                    <Box sx={{ display: 'flex', width: 'fit-content', gap: 1, fontSize: theme.typography.body2.fontSize }}>
                                        <StyledRating
                                            name="read-only"
                                            value={reviews.rating}
                                            readOnly
                                            icon={<StarIcon fontSize="inherit" />}
                                        />
                                        <Typography sx={{ display: 'flex', justifyContent: 'center', minWidth: 25, }}>{reviews.rating}</Typography>
                                    </Box>
                                </Tooltip>
                            </TableCell>
                        </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        )}
        </Box>
      </Box>
    </Box>
  )
}
ReviewTable.propTypes = {
    reviews: PropTypes.array.isRequired,
    loading: PropTypes.bool.isRequired,
};

export default ReviewTable
