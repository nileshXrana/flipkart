"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
} from "@mui/material";
import {
  getUsers,
  updateSellerProfile,
  updateUserStatus,
} from "@/services/user.service";
import { getProducts, deleteProduct } from "@/services/product.service";
import { logout } from "@/services/auth.service";

import { getUserThunk, logoutThunk } from "@/features/users/user.action";
import { useAppDispatch, useAppSelector } from "@/store";
import UploadButton from "@/components/UploadButton";
import { uploadFeaturedBanner } from "@/services/admin.service";
import Snackbar, { SnackbarCloseReason } from "@mui/material/Snackbar";

export default function AdminDashboardPage() {
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = React.useState(0);
  const [sellers, setSellers] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [images, setImages] = React.useState<string[]>([]);
  const [redirectUrl, setRedirectUrl] = React.useState<string>("");

  // snackbar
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0 || !redirectUrl.trim()) {
      return;
    }

    try {
      await uploadFeaturedBanner(images, redirectUrl);
      setImages([]);
      setRedirectUrl("");
    } catch (error) {
      console.error("Error adding featured banners:", error);
    }

    // snackbar
    handleClick();
  };

  const fetchData = React.useCallback(async () => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const sellersRes = await getUsers({ role: "vendor" });
      setSellers(sellersRes?.data || sellersRes || []);

      const prodRes = await getProducts();
      setProducts(prodRes?.data || []);
    } catch {}
    setLoading(false);
  }, [actualUser]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  React.useEffect(() => {
    dispatch(getUserThunk());
  }, [dispatch]);

  const handleToggleVerification = async (
    sellerId: string,
    currentVerified: boolean,
  ) => {
    try {
      await updateSellerProfile(sellerId, {
        isVerified: !currentVerified,
      });
      fetchData();
    } catch {}
  };

  const handleToggleUserStatus = async (
    userId: string,
    currentStatus: string,
  ) => {
    try {
      const nextStatus = currentStatus === "active" ? "suspended" : "active";
      await updateUserStatus(userId, nextStatus);
      fetchData();
    } catch {}
  };

  const handleDeleteProduct = async (prodId: string) => {
    try {
      await deleteProduct(prodId);
      fetchData();
    } catch {}
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f1f3f6" }}>
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={handleClose}
        message="Featured Banner added successfully."
      />
      <Box
        sx={{
          backgroundColor: "#2874f0",
          color: "#fff",
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 700, fontStyle: "italic" }}>
          Flipkart{" "}
          <span style={{ color: "#ffe500", fontSize: "16px" }}>
            Admin Dashboard
          </span>
        </Typography>
        <Button
          color="inherit"
          onClick={async () => {
            await logout();
            router.push("/login");
          }}
        >
          Logout
        </Button>
      </Box>

      <Box sx={{ maxWidth: "1200px", margin: "24px auto", p: 2 }}>
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(e, val) => setActiveTab(val)}
            indicatorColor="primary"
            textColor="primary"
            variant="fullWidth"
          >
            <Tab label="Manage Sellers" />
            <Tab label="Oversight Products" />
            <Tab label="Admin Profile" />
            <Tab label="Featured Banners" />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <Card sx={{ borderRadius: "2px" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Registered Sellers Hub
              </Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Business Details</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>GSTIN / PAN</TableCell>
                    <TableCell>Account status</TableCell>
                    <TableCell>Verification</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sellers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No sellers registered.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sellers.map((sel) => {
                      const profile = sel.sellerProfile || {};
                      return (
                        <TableRow key={sel.id}>
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600 }}
                            >
                              {profile.businessName || "N/A"}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "text.secondary" }}
                            >
                              Mobile:{" "}
                              {sel.mobileNumber ||
                                profile.mobileNumber ||
                                "N/A"}
                            </Typography>
                          </TableCell>
                          <TableCell>{sel.email}</TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              GST: {profile.gstin || "N/A"}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "text.secondary" }}
                            >
                              PAN: {profile.pancard || "N/A"}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <span
                              style={{
                                color:
                                  sel.status === "active" ? "green" : "red",
                                fontWeight: 600,
                              }}
                            >
                              {sel.status.toUpperCase()}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span
                              style={{
                                color: profile.isVerified ? "green" : "orange",
                                fontWeight: 600,
                              }}
                            >
                              {profile.isVerified ? "VERIFIED" : "PENDING"}
                            </span>
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant="outlined"
                              sx={{ mr: 1 }}
                              onClick={() =>
                                handleToggleVerification(
                                  sel.id,
                                  !!profile.isVerified,
                                )
                              }
                            >
                              {profile.isVerified ? "Unverify" : "Verify"}
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color={
                                sel.status === "active" ? "error" : "success"
                              }
                              onClick={() =>
                                handleToggleUserStatus(sel.id, sel.status)
                              }
                            >
                              {sel.status === "active" ? "Suspend" : "Activate"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {activeTab === 1 && (
          <Card sx={{ borderRadius: "2px" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                All Listing Products
              </Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Product details</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Stock</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No products in system.
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((prod) => (
                      <TableRow key={prod.id}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {prod.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary" }}
                          >
                            Seller:{" "}
                            {prod.seller?.sellerProfile?.businessName || "N/A"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {prod.category?.name || "Unassigned"}
                        </TableCell>
                        <TableCell>
                          ₹{Number(prod.price).toLocaleString()}
                        </TableCell>
                        <TableCell>{prod.stockQuantity}</TableCell>
                        <TableCell>
                          <span
                            style={{
                              color:
                                prod.status === "active" ? "green" : "gray",
                              fontWeight: 600,
                            }}
                          >
                            {prod.status.toUpperCase()}
                          </span>
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            color="error"
                            onClick={() => handleDeleteProduct(prod.id)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {activeTab === 2 && (
          <Card sx={{ borderRadius: "2px" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Admin Profile Information
              </Typography>
            </Box>
            <CardContent>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Email:</strong> {actualUser.email}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Role:</strong> {actualUser.role.toUpperCase()}
              </Typography>
              <Typography variant="body1">
                <strong>Admin status:</strong> Active
              </Typography>
            </CardContent>
          </Card>
        )}

        {activeTab === 3 && (
          <Card sx={{ borderRadius: "2px" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Featured Banners On Homepage
              </Typography>
            </Box>
            <CardContent>
              <form onSubmit={handleSubmit}>
                <Box
                  className="form-group-item"
                  sx={{ mb: 3, display: "flex", flexDirection: "column" }}
                >
                  <label htmlFor="image">Upload Featured Banner Here !</label>
                  <br />
                  <UploadButton
                    signatureEndpoint="/api/sign-cloudinary-params"
                    className="seller-input"
                    onSuccess={(result: { info: { secure_url: string } }) => {
                      setImages((prev) => [...prev, result.info.secure_url]);
                    }}
                  />
                  {images.length > 0 && (
                    <Box
                      sx={{
                        display: "flex",
                        gap: 2,
                        flexWrap: "wrap",
                        mt: 2,
                      }}
                    >
                      {images.map((url, i) => (
                        <Box
                          key={i}
                          sx={{
                            position: "relative",
                            width: "100px",
                            height: "100px",
                            borderRadius: "8px",
                            overflow: "hidden",
                            border: "1px solid #e5e7eb",
                            bgcolor: "#f3f4f6",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            p: 0.5,
                          }}
                        >
                          <Box
                            component="img"
                            src={url}
                            alt={`uploaded-${i}`}
                            sx={{
                              maxWidth: "100%",
                              maxHeight: "100%",
                              objectFit: "contain",
                            }}
                          />
                          <Button
                            onClick={() =>
                              setImages(images.filter((_, idx) => idx !== i))
                            }
                            sx={{
                              position: "absolute",
                              top: 2,
                              right: 2,
                              minWidth: "20px",
                              width: "20px",
                              height: "20px",
                              bgcolor: "rgba(0, 0, 0, 0.6)",
                              color: "white",
                              borderRadius: "50%",
                              fontSize: "0.75rem",
                              p: 0,
                              "&:hover": { bgcolor: "rgba(0, 0, 0, 0.8)" },
                            }}
                          >
                            ×
                          </Button>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
                <TextField
                  sx={{ mb: 3 }}
                  fullWidth
                  name="redirectUrl"
                  value={redirectUrl}
                  onChange={(e) => setRedirectUrl(e.target.value)}
                  id="redirectUrl"
                  label="Banner URL"
                  variant="outlined"
                  required
                />
                <Button type="submit" variant="contained" color="primary">
                  Add Featured Banners
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
}
