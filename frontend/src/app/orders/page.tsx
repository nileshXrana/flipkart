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
import { createProductReview } from "@/services/product.service";
import Rating from "@mui/material/Rating";
import styles from "./order.module.css";
import Snackbar, { SnackbarCloseReason } from "@mui/material/Snackbar";

function OrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const successParam = searchParams.get("success");

  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [orders, setOrders] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [reviewInputs, setReviewInputs] = React.useState<
    Record<string, { rating: number; comment: string }>
  >({});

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
      console.error(err);
    }
  };

  const handleReviewChange = (
    itemId: string,
    field: "rating" | "comment",
    value: any,
  ) => {
    setReviewInputs((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value,
      },
    }));
  };

  const handleSubmitInlineReview = async (
    productId: string,
    orderId: string,
    itemId: string,
  ) => {
    const input = reviewInputs[itemId];
    if (!input || !input.rating) {
      alert("Please select a rating before submitting.");
      return;
    }
    try {
      await createProductReview(productId, {
        rating: input.rating,
        comment: input.comment || "",
        orderId,
      });
      // clear the input after successful submission
      setReviewInputs((prev) => ({
        ...prev,
        [itemId]: { rating: 0, comment: "" },
      }));
      handleClick();
    } catch (err: any) {
      console.error(err);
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

  // snack bar
  const [open, setOpen] = React.useState(false);

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = (
    event: React.SyntheticEvent | Event,
    reason?: SnackbarCloseReason,
  ) => {
    if (reason === "clickaway") {
      return;
    }

    setOpen(false);
  };

  if (loading) {
    return (
      <Box className={styles.loaderContainer}>
        <CircularProgress />
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box className={styles.unauthorizedContainer}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Please login to view your orders
        </Typography>
        <Button
          variant="contained"
          className={styles.loginButton}
          onClick={() => router.push("/login")}
        >
          Login
        </Button>
      </Box>
    );
  }

  return (
    <Box className={styles.container}>
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={handleClose}
        message="Review submitted successfully!"
      />
      {successParam === "true" && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Order placed successfully!
        </Alert>
      )}

      <Typography variant="h5" className={styles.title}>
        My Orders
      </Typography>

      {orders.length === 0 ? (
        <Card className={styles.emptyCard}>
          <Typography variant="body1" className={styles.emptyText}>
            You haven't placed any orders yet.
          </Typography>
          <Button
            variant="contained"
            className={styles.loginButton}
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
              <Card key={order.id} className={styles.orderCard}>
                <Box className={styles.orderHeader}>
                  <Box>
                    <Typography
                      variant="caption"
                      className={styles.headerLabel}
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
                      className={styles.headerLabel}
                    >
                      TOTAL
                    </Typography>
                    <Typography
                      variant="body2"
                      className={styles.headerValueBold}
                    >
                      ₹{Number(order.totalAmount).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      className={styles.headerLabel}
                    >
                      ORDER #
                    </Typography>
                    <Typography variant="body2">{order.orderNumber}</Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      className={styles.headerLabel}
                    >
                      SHIP TO
                    </Typography>
                    <Typography variant="body2">
                      {order.shippingFullName}
                    </Typography>
                  </Box>
                </Box>

                <CardContent className={styles.cardContent}>
                  <Box
                    className={styles.flexRow}
                    sx={{ flexDirection: { xs: "column", md: "row" } }}
                  >
                    <Box
                      className={styles.leftCol}
                      sx={{ width: { xs: "100%", md: "50%" } }}
                    >
                      {order.items?.map((item: any, i: number) => (
                        <Box key={i} className={styles.itemBox}>
                          <Box>
                            <Typography
                              variant="body2"
                              className={styles.itemTitle}
                            >
                              {item.productName}
                            </Typography>
                            {item.variant && (
                              <Typography
                                variant="caption"
                                className={styles.itemSub}
                                sx={{ display: "block", mb: 0.5 }}
                              >
                                Variant:{" "}
                                {Object.entries(item.variant.attributes || {})
                                  .map(([k, v]) => `${k}: ${v}`)
                                  .join(", ")}
                              </Typography>
                            )}
                            <Typography
                              variant="caption"
                              className={styles.itemSub}
                            >
                              Qty: {item.quantity}
                            </Typography>
                            <br />
                            <Typography
                              variant="caption"
                              className={styles.itemSub}
                            >
                              Price: ₹ {Number(item.unitPrice).toLocaleString()}
                            </Typography>
                          </Box>

                          {order.status === "delivered" && (
                            <Box className={styles.orderActions}>
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 600 }}
                              >
                                Rate & Review this product:
                              </Typography>
                              <Rating
                                name={`rating-${item.id}`}
                                value={reviewInputs[item.id]?.rating ?? 0}
                                onChange={(_, newValue) =>
                                  handleReviewChange(
                                    item.id,
                                    "rating",
                                    newValue,
                                  )
                                }
                                precision={1}
                              />
                              <TextField
                                placeholder="Write a review"
                                multiline
                                rows={2}
                                value={reviewInputs[item.id]?.comment ?? ""}
                                onChange={(e) =>
                                  handleReviewChange(
                                    item.id,
                                    "comment",
                                    e.target.value,
                                  )
                                }
                                variant="standard"
                                fullWidth
                              />
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() =>
                                  handleSubmitInlineReview(
                                    item.productId,
                                    order.id,
                                    item.id,
                                  )
                                }
                                sx={{
                                  mt: 1,
                                  backgroundColor: "#fb641b",
                                  color: "#fff",
                                  alignSelf: "flex-start",
                                  fontWeight: 600,
                                }}
                              >
                                Submit Review
                              </Button>
                            </Box>
                          )}
                        </Box>
                      ))}
                    </Box>
                    <Box
                      className={styles.rightCol}
                      sx={{ width: { xs: "100%", md: "50%" } }}
                    >
                      {isCancelled ? (
                        <Typography
                          variant="body1"
                          className={styles.cancelledText}
                        >
                          Order Cancelled
                        </Typography>
                      ) : (
                        <Box className={styles.stepperContainer}>
                          <Stepper
                            activeStep={getActiveStep(order.status)}
                            alternativeLabel
                          >
                            {steps.map((label) => (
                              <Step key={label}>
                                <StepLabel>
                                  {label}
                                  <br />
              
                                  {getActiveStep(order.status) >=
                                    steps.indexOf(label) && (
                                    <img
                                      src={`/truck.png`}
                                      alt="Truck"
                                      className={styles.truckImage}
                                      width={50}
                                      height={50}
                                    />
                                  )}
                                </StepLabel>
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
                          className={styles.cancelBtn}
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
          <Box className={styles.loaderContainer}>
            <CircularProgress />
          </Box>
        }
      >
        <OrdersContent />
      </React.Suspense>
    </Box>
  );
}
