import {Box, Container} from "@mui/material";
import PropTypes from 'prop-types';
import MDropDown from "../MarketDropDown/MDropDown";
import {useEffect, useState} from 'react';
import {apiPost} from '../../api/apiManager';
import {useUserId, useUserType} from "../../hooks/useUserData";

function AdditionalInformation({control, errors}) {
    const [accountManagers, setAccountManagers] = useState([]);
    const ratings = [
      { value: '1', label: '1 Star' },
      { value: '2', label: '2 Stars' },
      { value: '3', label: '3 Stars' },
      { value: '4', label: '4 Stars' },
      { value: '5', label: '5 Stars' },
    ];
    const userId = useUserId();
    const userType = useUserType();

    useEffect(() => {
       if (!userId) return;
        const fetchAccountManagers = async () => {
          try {
            const response = await apiPost({
              path: '/sub-admin/list',
              requestBody: {
                role: 'ACCOUNT_MANAGER',
                page: 1,
                limit: 10,
                sub_admin_id: userType ==="Sub Admin"? userId: null,
              },
            });
            if (response.status === 200 || response.status === 201) {
              setAccountManagers(response.data.data.data.map(manager => ({
                value: manager.id,
                label: manager.name,
              })));
            }
          } catch (error) {
            console.error('Error fetching account managers:', error);
          }
        };
        fetchAccountManagers();
      }, [userId]);

    return (
    <Container sx={{ display: "flex", flexDirection: "column", gap: 2, columnGap: 3, backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2, minWidth: "100%" }}>
      <Box sx={{ display: "flex", flexDirection: "column", width: "100%", gap: 2 }}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, width: "100%" }}>

            <MDropDown
                name={"accountManager"}
                control={control}
                label="Account Manager"
                options={accountManagers}
                placeholder="Select Account Manager"
                required
                fullWidth
                error={errors.accountManager}
            />

            <MDropDown
                name={"rating"}
                control={control}
                label="Vendor Rating"
                options={ratings}
                placeholder="Select Vendor Rating"
                required
                fullWidth
                error={errors.rating}
            />
        </Box>
      </Box>
    </Container>
  );
}

AdditionalInformation.propTypes = {
  control: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired,
};

export default AdditionalInformation;
