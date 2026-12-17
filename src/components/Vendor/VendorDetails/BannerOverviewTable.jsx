import React from 'react';
import {
    Box,
    Button,
    IconButton,
    Pagination,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    useTheme
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import NoData from '../../../assets/images/nodata.png';
import PropTypes from 'prop-types';
import AddBannerModal from '../../../pages/Admin/BannerSetup/AddBanners';
import {apiPost} from '../../../api/apiManager'; // Import the apiPost function
import {showAlterToast} from '../../../utils/swalHelper.js';

// const BASE_URL = import.meta.env.VITE_BASE_URL;
const BASE_URL = import.meta.env.VITE_BASE_URL;

function BannerOverviewTable({ banner = [], vendorInfo, currentPage = 1, totalPages = 1, onPageChange }) {
    const theme = useTheme();
    const [bannerList, setBannerList] = React.useState(banner);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingBanner, setEditingBanner] = React.useState(null);


    React.useEffect(() => {
        setBannerList(banner);
      }, [banner]);

    const handleAddBannerClick = () => {
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
    };

    const handleAddBanner = (newBanner) => {
        setBannerList((prev) => [...prev, { ...newBanner, id: Date.now() }]);
    };

    const handleEditBannerClick = (banner) => {
        setEditingBanner(banner);
        setIsModalOpen(true);
    };
      
    const handleUpdateBanner = (updatedBanner) => {
        setBannerList((prev) =>
            prev.map((banner) => (banner.id === updatedBanner.id ? updatedBanner : banner))
        );
    };        

    const handleDeleteBanner = async (id) => {
        try {
            await apiPost({
                path: '/shop-banner/delete',
                requestBody: { id },
            });
            showAlterToast({
                icon: 'success',
                title: 'Banner deleted successfully.',
            });
            setBannerList((prevBanners) => prevBanners.filter((banner) => banner.id !== id));
        } catch (error) {
            console.error('Error deleting banner:', error);
        }
    };

    const handleToggle = async (id, isActive) => {
        const updatedStatus = !isActive; // Toggle the current status
    
        try {
            await apiPost({
                path: "/shop-banner/status/update",
                requestBody: { id, is_active: updatedStatus },
            });
    
            // Update UI state only if API request is successful
            setBannerList((prevBanners) =>
                prevBanners.map((banner) =>
                    banner.id === id ? { ...banner, isActive: updatedStatus } : banner
                )
            );

            showAlterToast({
                icon: "success",
                title: `Banner ${updatedStatus ? "activated" : "deactivated"} successfully.`,
            });
        } catch (error) {
            console.error("Error updating banner status:", error);
            showAlterToast({
                icon: "error",
                title: "Failed to update banner status.",
            });
        }
    };        

    return (
        <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
            <AddBannerModal
                open={isModalOpen}
                onClose={handleModalClose}
                onAdd={handleAddBanner}
                onUpdate={handleUpdateBanner}
                userRole="Vendor"
                shopId={vendorInfo.shop.id}
                editingBanner={editingBanner}
            />

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                }}
            >
                <Typography
                    sx={{
                        fontSize: theme.typography.h6.fontSize,
                        fontWeight: 600,
                    }}
                >
                    Banner table
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Button
                    variant="contained"
                    onClick={handleAddBannerClick}
                    sx={{
                        paddingRight: 2,
                        display: 'flex',
                        height: '36px',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: { xs: '100%', sm: '200px' },
                        fontWeight: theme.typography.button.fontWeight,
                        fontSize: theme.typography.button.fontSize,
                    }}
                >
                    Add Banner
                </Button>
            </Box>

            {/* Table */}
            <Box sx={{ marginTop: 2 }}>
                <Box
                    sx={{
                        overflowX: 'auto',
                        borderRadius: 1,
                    }}
                >
                    <Table sx={{ width: '100%', borderCollapse: 'collapse', minWidth: { xs: 650, md: 1200 } }}>
                        <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
                            <TableRow>
                                <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                                <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap', fontSize: theme.typography.body2.fontSize }}>Banner</TableCell>
                                <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap', fontSize: theme.typography.body2.fontSize }}>Banner Type</TableCell>
                                <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap', fontSize: theme.typography.body2.fontSize }}>Published</TableCell>
                                <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap', fontSize: theme.typography.body2.fontSize }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {bannerList.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan="13" sx={{ textAlign: 'center', padding: '20px' }}>
                                        <Box>
                                            <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px' }} />
                                            <Typography variant="body2" color="textSecondary">
                                                No Data Found
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                bannerList.map((banner, index) => (
                                    <TableRow key={banner.id}>
                                        <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                            {index + 1}
                                            {/* | {banner.id} */}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                padding: '12px 16px',
                                                borderBottom: '1px solid #f0f0f0',
                                                fontSize: theme.typography.body2.fontSize,
                                                textAlign: 'center',
                                            }}
                                        >
                                            <img
                                                src={`${BASE_URL}/media/${banner.imageUrl || banner.banner_image}?type=banner`}
                                                style={{ width: '100px', height: '40px', objectFit: 'contain' }}
                                                alt="Banner"
                                            />
                                        </TableCell>
                                        <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                            {banner.type}
                                        </TableCell>
                                        <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                        <Switch
                                            checked={banner.isActive}
                                            onChange={() => handleToggle(banner.id, banner.isActive)}
                                        />
                                        </TableCell>
                                        <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                            <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none' } }} onClick={() => handleEditBannerClick(banner)}>
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton color="error" sx={{ marginRight: 1, '&:focus': { outline: 'none' } }} onClick={() => handleDeleteBanner(banner.id)}>
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Box>
                {bannerList.length > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                        <Pagination
                            count={totalPages}
                            page={currentPage}
                            onChange={onPageChange}
                            color="primary"
                            showFirstButton
                            showLastButton
                            sx={{ '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
                        />
                    </Box>
                )}
            </Box>
        </Box>
    );
}

BannerOverviewTable.propTypes = {
    banner: PropTypes.array,
    vendorInfo: PropTypes.shape({
        shop: PropTypes.shape({
            id: PropTypes.number.isRequired,
        }).isRequired,
    }).isRequired,
    currentPage: PropTypes.number,
    totalPages: PropTypes.number,
    onPageChange: PropTypes.func,
};

export default BannerOverviewTable;