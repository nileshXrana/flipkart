"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Step,
  Stepper,
  StepLabel,
  Alert,
  TextField,
} from "@mui/material";
import PrimarySearchAppBar from "@/components/appbar";
import { useAppSelector } from "@/store";
import { getCustomerOrders, cancelOrder } from "@/services/order.service";
import Rating from "@mui/material/Rating";

import styles from "./order.module.css";

function OrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const successParam = searchParams.get("success");

  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [orders, setOrders] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchOrders = React.useCallback(() => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    getCustomerOrders(actualUser.id)
      .then((res) => {
        setOrders(res || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [actualUser]);

  React.useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId: string) => {
    try {
      await cancelOrder(orderId, "customer");
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to cancel order");
    }
  };

  const getActiveStep = (status: string) => {
    switch (status) {
      case "pending":
        return 0;
      case "confirmed":
        return 1;
      case "shipped":
        return 2;
      case "delivered":
        return 3;
      default:
        return 0;
    }
  };

  const steps = ["Placed", "Confirmed", "Shipped", "Delivered"];

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Please login to view your orders
        </Typography>
        <Button
          variant="contained"
          sx={{ backgroundColor: "#2874f0" }}
          onClick={() => router.push("/login")}
        >
          Login
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: "1000px", margin: "16px auto", p: "16px" }}>
      {successParam === "true" && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Order placed successfully!
        </Alert>
      )}

      <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
        My Orders
      </Typography>

      {orders.length === 0 ? (
        <Card sx={{ p: 6, textAlign: "center", borderRadius: "2px" }}>
          <Typography variant="body1" sx={{ color: "text.secondary", mb: 2 }}>
            You haven't placed any orders yet.
          </Typography>
          <Button
            variant="contained"
            sx={{ backgroundColor: "#2874f0" }}
            onClick={() => router.push("/")}
          >
            Shop Now
          </Button>
        </Card>
      ) : (
        <Box>
          {orders.map((order) => {
            const orderDate = new Date(order.createdAt);
            const canCancel =
              order.status !== "cancelled" &&
              order.status !== "delivered" &&
              new Date().getTime() - orderDate.getTime() < 24 * 60 * 60 * 1000;
            const isCancelled = order.status === "cancelled";

            return (
              <Card
                key={order.id}
                sx={{
                  mb: 3,
                  borderRadius: "2px",
                  boxShadow: "0 1px 2px 0 rgba(0,0,0,0.1)",
                }}
              >
                <Box
                  sx={{
                    p: 2,
                    borderBottom: "1px solid #f0f0f0",
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 2,
                    backgroundColor: "#f9f9f9",
                  }}
                >
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      ORDER PLACED
                    </Typography>
                    <Typography variant="body2">
                      {orderDate.toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      TOTAL
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      ₹{Number(order.totalAmount).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      ORDER #
                    </Typography>
                    <Typography variant="body2">{order.orderNumber}</Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      SHIP TO
                    </Typography>
                    <Typography variant="body2">
                      {order.shippingFullName}
                    </Typography>
                  </Box>
                </Box>

                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", md: "row" },
                      gap: 3,
                    }}
                  >
                    <Box sx={{ width: { xs: "100%", md: "50%" } }}>
                      {order.items?.map((item: any, i: number) => (
                        <Box key={i} sx={{ mb: 2 }}>
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600 }}
                            >
                              {item.productName}
                            </Typography>
                            <Typography
                              sx={{ color: "text.secondary", fontSize: "14px" }}
                            >
                              Qty: {item.quantity}
                            </Typography>
                            <Typography
                              sx={{ color: "text.secondary", fontSize: "14px" }}
                            >
                              Price: ₹ {Number(item.unitPrice).toLocaleString()}
                            </Typography>
                          </Box>

                          {order.status === "delivered" && (
                            <Box className={styles.orderActions}>
                              <Rating
                                name="half-rating"
                                defaultValue={0}
                                precision={0.5}
                              />
                              <TextField
                                id="standard-multiline-static"
                                placeholder="Write a review"
                                multiline
                                defaultValue="Default Value"
                                variant="standard"
                              />
                            </Box>
                          )}
                        </Box>
                      ))}
                    </Box>
                    <Box
                      sx={{
                        width: { xs: "100%", md: "50%" },
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                      }}
                    >
                      {isCancelled ? (
                        <Typography
                          variant="body1"
                          sx={{ color: "red", fontWeight: 600, mb: 1 }}
                        >
                          Order Cancelled
                        </Typography>
                      ) : (
                        <Box sx={{ width: "100%", mb: 2 }}>
                          <Stepper
                            activeStep={getActiveStep(order.status)}
                            alternativeLabel
                          >
                            {steps.map((label) => (
                              <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                              </Step>
                            ))}
                          </Stepper>
                        </Box>
                      )}
                      {canCancel && (
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          sx={{
                            mt: 1,
                            width: "fit-content",
                            alignSelf: "flex-end",
                          }}
                          onClick={() => handleCancelOrder(order.id)}
                        >
                          Cancel Order
                        </Button>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export default function OrdersPage() {
  return (
    <Box>
      <PrimarySearchAppBar />
      <React.Suspense
        fallback={
          <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
            <CircularProgress />
          </Box>
        }
      >
        <OrdersContent />
      </React.Suspense>
    </Box>
  );
}
