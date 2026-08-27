import React from "react";
import {
  Box,
  Card,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import styles from "./history.module.css";

const History = ({ totalEarnings, earnings }: { totalEarnings: number; earnings: any[] }) => {
  return (
    <Box
      className={styles.earningsRow}
      sx={{ flexDirection: { xs: "column", md: "row" } }}
    >
      <Box
        className={styles.earningsCardCol}
        sx={{ width: { xs: "100%", md: "30%" } }}
      >
        <Card className={styles.earningsCard}>
          <Typography variant="h6" className={styles.earningsLabel}>
            TOTAL EARNINGS
          </Typography>
          <Typography variant="h3" className={styles.earningsVal}>
            ₹{totalEarnings.toLocaleString()}
          </Typography>
        </Card>
      </Box>
      <Box
        className={styles.earningsLeftCol}
        sx={{ width: { xs: "100%", md: "70%" } }}
      >
        <Card sx={{ borderRadius: "2px" }}>
          <Box className={styles.cardTitle}>
            <Typography variant="h6" className={styles.cardTitleText}>
              Transactions Log
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Product Details</TableCell>
                  <TableCell align="right">Earned Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {earnings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No transactions available yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  earnings.map((txn, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        {new Date(txn.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {txn.productName} (Qty: {txn.quantity})
                      </TableCell>
                      <TableCell align="right" className={styles.earningsVal}>
                        + ₹{Number(txn.amount).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Box>
    </Box>
  );
};

export default History;
