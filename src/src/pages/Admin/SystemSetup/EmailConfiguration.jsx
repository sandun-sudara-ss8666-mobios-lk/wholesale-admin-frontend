import { Box, Container, Grid, Typography } from "@mui/material"
import { AttachEmailOutlined } from '@mui/icons-material';
import Email from "../../../components/EmailConfiguration/EmailConfiguration"
import EmailConfigTable from '../../../components/EmailConfigTable/EmailConfigTable';
import { useState } from "react";

function EmailConfiguration() {
  const [products, setProducts] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 2 }}
      >
        <AttachEmailOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h4" color="textPrimary">
        Email Configuration
        </Typography>
      </Box>

      <Grid container spacing={2}>
      <Email />
      <Grid item xs={12}>
          <EmailConfigTable
            products={products}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            // fetchProducts={fetchProducts} 
          />
        </Grid>

      </Grid>
      
    </Container>
  )
}

export default EmailConfiguration
