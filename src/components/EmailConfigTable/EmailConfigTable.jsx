import PropTypes from "prop-types";
import {
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { DeleteOutline, EditOutlined } from "@mui/icons-material";

function EmailConfigTable({ configs, onEdit, onDelete }) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="medium" aria-label="Email sender configurations">
        <TableHead>
          <TableRow>
            <TableCell>Email purpose</TableCell>
            <TableCell>From email</TableCell>
            <TableCell>SMTP host</TableCell>
            <TableCell>Port / encryption</TableCell>
            <TableCell>From name</TableCell>

            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {configs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                <Typography color="text.secondary">No email senders configured yet.</Typography>
              </TableCell>
            </TableRow>
          ) : configs.map((config) => (
            <TableRow key={config.id} hover>
              <TableCell>
                <Chip
                  size="small"
                  color={config.type === "DEFAULT" ? "primary" : "default"}
                  label={config.type === "DEFAULT" ? "DEFAULT · Fallback" : config.type}
                />
              </TableCell>
              <TableCell>{config.email}</TableCell>
              <TableCell>{config.smtp_host}</TableCell>
              <TableCell>{config.smtp_port} · {config.secure || Number(config.smtp_port) === 465 ? "SSL/TLS" : "STARTTLS"}</TableCell>
              <TableCell>{config.from_name || "BizBuddy"}</TableCell>
              <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                <Tooltip title="Edit sender">
                  <IconButton aria-label={`Edit ${config.type} sender`} onClick={() => onEdit(config)}>
                    <EditOutlined />
                  </IconButton>
                </Tooltip>
                <Tooltip title={config.type === "DEFAULT" ? "DEFAULT is required as fallback" : "Delete sender"}>
                  <span>
                    <IconButton
                      aria-label={`Delete ${config.type} sender`}
                      color="error"
                      disabled={config.type === "DEFAULT"}
                      onClick={() => onDelete(config)}
                    >
                      <DeleteOutline />
                    </IconButton>
                  </span>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

EmailConfigTable.propTypes = {
  configs: PropTypes.arrayOf(PropTypes.object).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default EmailConfigTable;
