import PropTypes from 'prop-types';
import { Box, Paper, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import Pagination from '@mui/material/Pagination';

function CategorySetupTable({ title, countLabel, toolbar, columns, loading, skeletonRows = 5, children, page, totalPages, onPageChange, footerText }) {
  const renderSkeleton = (column) => {
    if (column.skeleton === 'logo') return <Skeleton variant="circular" width={36} height={36} />;
    if (column.skeleton === 'banner') return <Skeleton variant="rounded" width={72} height={36} />;
    if (column.skeleton === 'switch') return <Skeleton variant="rounded" width={42} height={22} />;
    if (column.skeleton === 'action') return <Skeleton variant="rounded" width={32} height={28} />;
    return <Skeleton width={column.skeleton === 'name' ? 132 : 48} />;
  };

  return (
    <Paper elevation={0} sx={{ containerType: 'inline-size', borderRadius: 3, border: '1px solid #e4e8ed', bgcolor: 'background.paper', boxShadow: 'none', overflow: 'hidden' }}>
      <Box sx={{ px: 2.5, py: 1.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, '@container (max-width: 680px)': { flexDirection: 'column', alignItems: 'stretch', gap: 1.5 } }}>
        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
          <Typography component="h2" sx={{ fontSize: '19px', fontWeight: 700, color: '#17212e', m: 0, lineHeight: 1.3 }}>{title}</Typography>
          <Box component="span" sx={{ display: 'inline-block', borderRadius: '20px', fontSize: '10px', px: 1, py: 0.5, lineHeight: '15px', fontWeight: 600, whiteSpace: 'nowrap', bgcolor: '#fff7e9', color: '#b7720d' }}>{countLabel}</Box>
        </Stack>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1.25, flexShrink: 0, '@container (max-width: 680px)': { width: '100%', flexWrap: 'wrap', justifyContent: 'stretch' } }}>{toolbar}</Box>
      </Box>

      <TableContainer sx={{ overflowX: 'auto', scrollbarColor: '#bfc6cd #f4f5f7', scrollbarWidth: 'thin' }}>
        <Table sx={{ minWidth: 720, tableLayout: 'auto', '& .MuiTableBody-root .MuiTableCell-root': { py: '7px', px: 2, fontSize: '11px', lineHeight: '16px', color: '#526171', borderBottom: '1px solid #e8ecf0', verticalAlign: 'middle', whiteSpace: 'nowrap', '@container (min-width: 961px)': { fontSize: '12.5px' } } }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              {columns.map((column) => (
                <TableCell key={column.id} align={column.align || 'left'} sx={{ py: '10px', px: 2, fontWeight: 600, fontSize: '11px', letterSpacing: '0.15px', lineHeight: '16px', color: '#596575', bgcolor: '#f8fafc', whiteSpace: 'nowrap', borderTop: '1px solid #f0f2f5', borderBottom: '1px solid #e1e6ec', '@container (min-width: 961px)': { fontSize: '12px' }, ...column.sx }}>{column.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {columns.map((column) => <TableCell key={column.id} align={column.align || 'left'} sx={{ py: '7px', px: 2, fontSize: '11px', lineHeight: '16px', color: '#526171', borderBottom: '1px solid #e8ecf0', verticalAlign: 'middle', whiteSpace: 'nowrap', '@container (min-width: 961px)': { fontSize: '12.5px' } }}>{renderSkeleton(column)}</TableCell>)}
              </TableRow>
            )) : children}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ px: 2.5, py: 1.375, bgcolor: '#fbfcfe', color: '#8993a0', fontSize: '11px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, borderTop: '1px solid #f0f2f5' }}>
        <Typography sx={{ color: '#8993a0', fontSize: '11px' }}>{footerText}</Typography>
        <Pagination count={Math.max(totalPages, 1)} page={page} onChange={(_, nextPage) => onPageChange(nextPage)} color="primary" size="small" />
      </Box>
    </Paper>
  );
}

CategorySetupTable.propTypes = {
  title: PropTypes.string.isRequired,
  countLabel: PropTypes.string.isRequired,
  toolbar: PropTypes.node.isRequired,
  columns: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string.isRequired, label: PropTypes.string.isRequired, align: PropTypes.string, skeleton: PropTypes.string, sx: PropTypes.object })).isRequired,
  loading: PropTypes.bool,
  skeletonRows: PropTypes.number,
  children: PropTypes.node,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  footerText: PropTypes.string.isRequired,
};

export default CategorySetupTable;
