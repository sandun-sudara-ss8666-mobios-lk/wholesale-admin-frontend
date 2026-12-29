import PropTypes from 'prop-types';
import {
  Box,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import Pagination from '@mui/material/Pagination';

const ROUNDED_PAGINATION_SX = {
  '& .MuiPagination-ul': {
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 0.5,
  },
  '& .MuiPaginationItem-root': {
    fontSize: '11px',
    fontWeight: 600,
    minWidth: 28,
    height: 28,
    borderRadius: 1,
    color: '#536172',
    '&:hover': {
      bgcolor: '#eff8fa',
      color: '#17212e',
    },
    '&.Mui-selected': {
      color: 'primary.contrastText',
    },
  },
  '& .MuiPaginationItem-previousNext': {
    bgcolor: '#eff8fa',
    color: '#2592a3',
    '&:hover': {
      bgcolor: '#e1f2f5',
    },
    '&.Mui-disabled': {
      opacity: 0.45,
      bgcolor: '#eff8fa',
    },
  },
};

function CategorySetupTable({
  title,
  countLabel,
  toolbar,
  columns,
  loading,
  skeletonRows = 5,
  children,
  page,
  totalPages,
  onPageChange,
  footerText,
  tableMinWidth = 720,
  cellPx = /** @type {import('@mui/system').ResponsiveStyleValue<number | string>} */ (2),
  rowsPerPage,
  rowsPerPageOptions = [10, 25, 50, 100],
  onRowsPerPageChange,
  rowsPerPageId = 'table-rows-per-page',
  roundedPagination = false,
  responsiveRows = false,
}) {
  const renderSkeleton = (column) => {
    if (typeof column.renderSkeleton === 'function') return column.renderSkeleton();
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
          {countLabel ? (
            <Box component="span" sx={{ display: 'inline-block', borderRadius: '20px', fontSize: '10px', px: 1, py: 0.5, lineHeight: '15px', fontWeight: 600, whiteSpace: 'nowrap', bgcolor: '#fff7e9', color: '#b7720d' }}>{countLabel}</Box>
          ) : null}
        </Stack>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1.25, flexShrink: 0, '@container (max-width: 680px)': { width: '100%', flexWrap: 'wrap', justifyContent: 'stretch' } }}>{toolbar}</Box>
      </Box>

      <TableContainer sx={{ overflowX: responsiveRows ? 'visible' : 'auto', scrollbarColor: '#bfc6cd #f4f5f7', scrollbarWidth: 'thin' }}>
        <Table aria-label={title} sx={{ minWidth: tableMinWidth, width: '100%', tableLayout: responsiveRows ? 'fixed' : 'auto', '& .MuiTableBody-root .MuiTableCell-root': { py: '7px', px: cellPx, fontSize: '11px', lineHeight: '16px', color: '#526171', borderBottom: '1px solid #e8ecf0', verticalAlign: 'middle', whiteSpace: responsiveRows ? 'normal' : 'nowrap', overflowWrap: responsiveRows ? 'anywhere' : undefined, '@container (min-width: 961px)': { fontSize: '12.5px' } },
          ...(responsiveRows && {
            '& .MuiSkeleton-root': { maxWidth: '100%' },
            '@container (max-width: 1040px)': {
              display: 'block',
              '& .MuiTableHead-root': { display: 'none' },
              '& .MuiTableBody-root': { display: 'block' },
              '& .MuiTableBody-root .MuiTableRow-root': { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', borderTop: '1px solid #e1e6ec', p: 1 },
              '& .MuiTableBody-root .MuiTableCell-root': { display: 'block', minWidth: 0, textAlign: 'left', borderBottom: 0, px: 1.5, py: 1,
                '&::before': { content: 'attr(data-label)', display: 'block', whiteSpace: 'nowrap', fontSize: '10px', fontWeight: 600, color: '#596575', mb: 0.5 } },
              '& .MuiTableCell-root[colspan]': { gridColumn: '1 / -1' },
            },
            '@container (max-width: 420px)': { '& .MuiTableBody-root .MuiTableRow-root': { gridTemplateColumns: 'minmax(0, 1fr)' } },
          }),
        }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              {columns.map((column) => (
                <TableCell key={column.id} align={column.align || 'left'} sx={{ py: '10px', px: cellPx, fontWeight: 600, fontSize: '11px', letterSpacing: '0.15px', lineHeight: '16px', color: '#596575', bgcolor: '#f8fafc', whiteSpace: 'nowrap', borderTop: '1px solid #f0f2f5', borderBottom: '1px solid #e1e6ec', '@container (min-width: 961px)': { fontSize: '12px' }, ...column.sx }}>{column.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {columns.map((column) => <TableCell key={column.id} data-label={responsiveRows ? column.label : undefined} align={column.align || 'left'} sx={{ py: '7px', px: cellPx, fontSize: '11px', lineHeight: '16px', color: '#526171', borderBottom: '1px solid #e8ecf0', verticalAlign: 'middle', whiteSpace: 'nowrap', '@container (min-width: 961px)': { fontSize: '12.5px' }, ...column.cellSx }}>{renderSkeleton(column)}</TableCell>)}
              </TableRow>
            )) : children}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          px: 2.5,
          py: 1.375,
          bgcolor: '#fbfcfe',
          color: '#8993a0',
          fontSize: '11px',
          display: 'flex',
          flexWrap: 'wrap',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          borderTop: '1px solid #f0f2f5',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap',
            justifyContent: { xs: 'center', sm: 'flex-start' },
          }}
        >
          {rowsPerPage !== undefined && onRowsPerPageChange ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                component="label"
                htmlFor={rowsPerPageId}
                sx={{ color: '#8993a0', fontSize: '11px', fontWeight: 500, whiteSpace: 'nowrap' }}
              >
                Rows per page:
              </Typography>
              <Select
                id={rowsPerPageId}
                value={rowsPerPage}
                onChange={(event) => onRowsPerPageChange(Number(event.target.value))}
                size="small"
                sx={{
                  height: 30,
                  minWidth: 64,
                  borderRadius: '14px',
                  bgcolor: '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#536172',
                  '& .MuiSelect-select': {
                    py: 0.625,
                    pl: 1.5,
                    pr: '28px !important',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#dce1e6',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#9ba6b2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                    borderWidth: '1.5px',
                  },
                }}
              >
                {rowsPerPageOptions.map((option) => (
                  <MenuItem key={option} value={option} sx={{ fontSize: '12px' }}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </Stack>
          ) : null}
          <Typography
            component="span"
            sx={{ color: '#8993a0', fontSize: '11px', textAlign: { xs: 'center', sm: 'left' } }}
          >
            {footerText}
          </Typography>
        </Box>
        <Pagination
          count={Math.max(totalPages, 1)}
          page={page}
          onChange={(_, nextPage) => onPageChange(nextPage)}
          color="primary"
          size="small"
          shape={roundedPagination ? 'rounded' : 'circular'}
          sx={roundedPagination ? ROUNDED_PAGINATION_SX : undefined}
        />
      </Box>
    </Paper>
  );
}

CategorySetupTable.propTypes = {
  title: PropTypes.string.isRequired,
  countLabel: PropTypes.string,
  toolbar: PropTypes.node.isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.node.isRequired,
      align: PropTypes.string,
      skeleton: PropTypes.string,
      renderSkeleton: PropTypes.func,
      sx: PropTypes.object,
      cellSx: PropTypes.object,
    }),
  ).isRequired,
  loading: PropTypes.bool,
  skeletonRows: PropTypes.number,
  children: PropTypes.node,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  footerText: PropTypes.string.isRequired,
  tableMinWidth: PropTypes.number,
  cellPx: PropTypes.oneOfType([PropTypes.number, PropTypes.string, PropTypes.object]),
  rowsPerPage: PropTypes.number,
  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),
  onRowsPerPageChange: PropTypes.func,
  rowsPerPageId: PropTypes.string,
  roundedPagination: PropTypes.bool,
  responsiveRows: PropTypes.bool,
};

export default CategorySetupTable;
