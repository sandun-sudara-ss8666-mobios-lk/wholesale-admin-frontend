import { Box, Typography } from "@mui/material";
import WalletIcon from '../../../assets/icons/wallet.png';
import { useTheme } from '@mui/material/styles';
import WalletCard from './WalletCard';
import CheckMarkIcon from '../../../assets/icons/check-mark.png';
import DeliveryWalletIcon from '../../../assets/icons/deliveryWallet.png';
import MoneyIcon from '../../../assets/icons/money.png';
import PercentIcon from '../../../assets/icons/percent.png';
import PromotionIcon from '../../../assets/icons/promotion.png';
import WallClockIcon from '../../../assets/icons/wallClockIcon.png';

function VendorWallet() {

    const theme = useTheme();

  return (
    <Box
        sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            columnGap: 3,
            backgroundColor: 'white',
            boxShadow: 1,
            borderRadius: 2,
            padding: { xs: 2, sm: 3 },
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
        }}
    >
        <Typography variant="h6" fontWeight="bold" gutterBottom>
            Vendor Wallet
        </Typography>
        <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
        }}>
            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: theme.palette.background.default,
                padding: 2,
                borderRadius: 2,
                minWidth: { xs: 0, md: 300 },
                minHeight: { xs: 200, md: 300 },
                width: { xs: '100%', md: '35%' },
                boxSizing: 'border-box',
            }}>
                <img src={WalletIcon} />
                <Typography variant="h2" sx={{ color: theme.palette.primary.main, marginTop: 2, marginBottom: 1, fontSize: { xs: '2.25rem', sm: '3.75rem' } }}>
                    500,000
                </Typography>
                <Typography variant="caption" sx={{ color: theme.palette.primary.main, }} fontWeight="bold">
                    Withdrawable balance
                </Typography>
            </Box>
            <Box sx={{
                display: 'flex',
                flexDirection: 'row',
                width: { xs: '100%', md: '65%' },
                minWidth: 0,
            }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2, width: '100%', }}>
                    <WalletCard amount="RS 00.00" label="Pending Withdraw" icon={WallClockIcon} />
                    <WalletCard amount="RS 00.00" label="Total Commission given" icon={PercentIcon} />
                    <WalletCard amount="RS 00.00" label="Already Withdrawn" icon={CheckMarkIcon} />
                    <WalletCard amount="RS 00.00" label="Total delivery charge earned" icon={DeliveryWalletIcon} />
                    <WalletCard amount="RS 00.00" label="Total tax given" icon={PromotionIcon} />
                    <WalletCard amount="RS 00.00" label="Collected cash" icon={MoneyIcon} />
                </Box>
            </Box>
        </Box>
    </Box>
  )
}

export default VendorWallet
