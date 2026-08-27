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
import React from "react";
import styles from "./orders.module.css";

const Orders = ({ orders, handleUpdateOrderStatus }: { orders: any[]; handleUpdateOrderStatus: (orderId: string, status: string) => void }) => {
  return (
    <Card sx={{ borderRadius: "2px", padding: 2 }}>
      <Box className={styles.cardTitle}>
        <Typography variant="h6" className={styles.cardTitleText}>
          Manage Customer Orders
        </Typography>
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Customer Details</TableCell>
              <TableCell>Product / Qty</TableCell>
              <TableCell>Current Status</TableCell>
              <TableCell align="right">Update Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No customer orders placed yet.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((ord) => (
                <TableRow key={ord.id}>
                  <TableCell className={styles.boldCell}>
                    {ord.order?.orderNumber}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {ord.order?.shippingFullName}
                    </Typography>
                    <Typography
                      variant="caption"
                      className={styles.textSecondary}
                    >
                      Ph: {ord.order?.shippingMobileNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{ord.productName}</Typography>
                    <Typography
                      variant="caption"
                      className={styles.textSecondary}
                    >
                      Qty: {ord.quantity} | Total: ₹
                      {(ord.quantity * ord.unitPrice).toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <span
                      style={{
                        color:
                          ord.order?.status === "cancelled" ? "red" : "green",
                        fontWeight: 600,
                      }}
                    >
                      {ord.order?.status?.toUpperCase()}
                    </span>
                  </TableCell>
                  <TableCell align="right">
                    <TextField
                      select
                      size="small"
                      value={ord.order?.status}
                      disabled={
                        ord.order?.status === "cancelled" ||
                        ord.order?.status === "delivered"
                      }
                      onChange={(e) =>
                        handleUpdateOrderStatus(ord.orderId, e.target.value)
                      }
                    >
                      <MenuItem value="pending">Placed</MenuItem>
                      <MenuItem value="confirmed">Confirmed</MenuItem>
                      <MenuItem value="shipped">Shipped</MenuItem>
                      <MenuItem value="delivered">Delivered</MenuItem>
                    </TextField>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};

export default Orders;
