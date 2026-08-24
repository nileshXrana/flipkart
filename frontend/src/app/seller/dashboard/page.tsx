"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Typography,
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
import axios from "axios";
import { getUserThunk } from "@/features/users/user.action";
import { useAppDispatch, useAppSelector } from "@/store";
import UploadButton from "@/components/UploadButton";
import Image from "next/image";

export default function SellerDashboardPage() {
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [images, setImages] = React.useState<string[]>([]);

  const [activeTab, setActiveTab] = React.useState(0);
  const [products, setProducts] = React.useState<any[]>([]);
  const [categories, setCategories] = React.useState<any[]>([]);
  const [orders, setOrders] = React.useState<any[]>([]);
  const [earnings, setEarnings] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [productForm, setProductForm] = React.useState<any>({
    id: "",
    title: "",
    description: "",
    price: "",
    stockQuantity: "",
    categoryId: "",
    imageUrl: "",
    status: "draft",
  });

  const [isEditing, setIsEditing] = React.useState(false);
  const dispatch = useAppDispatch();

  React.useEffect(() => {
    dispatch(getUserThunk());
  }, [dispatch]);

  const fetchData = React.useCallback(async () => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const prodRes = await axios.get(
        `http://localhost:8000/products?sellerId=${actualUser.id}`,
      );
      setProducts(prodRes.data?.data || []);

      const catRes = await axios.get("http://localhost:8000/categories");
      const catList = catRes.data?.data || [];
      setCategories(catList);
      if (categories.length > 0 && !productForm.categoryId) {
        setProductForm((prev: any) => ({
          ...prev,
          categoryId: categories[0].id,
        }));
      }

      const ordRes = await axios.get(
        `http://localhost:8000/orders/seller/${actualUser.id}`,
      );
      setOrders(ordRes.data || []);

      const earnRes = await axios.get(
        `http://localhost:8000/orders/seller/${actualUser.id}/history`,
      );
      // setEarnings(earnRes.data || []);
    } catch {}
    setLoading(false);
  }, [actualUser, productForm.categoryId]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actualUser?.id) return;
    try {
      const payload = {
        title: productForm.title,
        description: productForm.description,
        price: Number(productForm.price),
        stockQuantity: Number(productForm.stockQuantity),
        categoryId: productForm.categoryId,
        status: productForm.status,
        sellerId: actualUser.id,
        images: images,
      };
      console.log(payload);

      if (isEditing && productForm.id) {
        await axios.patch(
          `http://localhost:8000/products/${productForm.id}`,
          payload,
        );
      } else {
        await axios.post("http://localhost:8000/products", payload);
      }

      setProductForm({
        id: "",
        title: "",
        description: "",
        price: "",
        stockQuantity: "",
        categoryId: categories[0]?.id || "",
        imageUrl: "",
        status: "draft",
      });
      setIsEditing(false);
      fetchData();
    } catch {}
  };

  const handleEditProductClick = (prod: any) => {
    setIsEditing(true);
    setProductForm({
      id: prod.id,
      title: prod.title,
      description: prod.description || "",
      price: prod.price,
      stockQuantity: prod.stockQuantity,
      categoryId: prod.categoryId,
      imageUrl: prod.images?.[0]?.imageUrl || "",
      status: prod.status,
    });
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await axios.delete(`http://localhost:8000/products/${id}`);
      fetchData();
    } catch {}
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: string,
  ) => {
    try {
      await axios.patch(`http://localhost:8000/orders/${orderId}/status`, {
        status: newStatus,
        role: "seller",
      });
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

  if (!actualUser) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6">
          Please login to access the Seller Dashboard
        </Typography>
        <Button
          variant="contained"
          sx={{ mt: 2 }}
          onClick={() => router.push("/seller/login")}
        >
          Login
        </Button>
      </Box>
    );
  }

  const totalEarnings = earnings.reduce(
    (acc, curr) => acc + Number(curr.amount),
    0,
  );

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f1f3f6" }}>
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
            Seller Panel
          </span>
        </Typography>
        <Button
          color="inherit"
          onClick={async () => {
            await axios.post("http://localhost:8000/auth/logout");
            router.push("/seller/login");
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
            <Tab label="Manage Catalog" />
            <Tab label="Customer Orders" />
            <Tab label="Earnings History" />
            <Tab label="Business Profile" />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 3,
            }}
          >
            <Box sx={{ width: { xs: "100%", md: "60%" } }}>
              <Card sx={{ borderRadius: "2px" }}>
                <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    My Products Catalog
                  </Typography>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Title</TableCell>
                        <TableCell>Price</TableCell>
                        <TableCell>Stock</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {products.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            No products in catalog yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        products.map((prod) => (
                          <TableRow key={prod.id}>
                            <TableCell sx={{ fontWeight: 600 }}>
                              {prod.title}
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
                                onClick={() => handleEditProductClick(prod)}
                                sx={{ mr: 1 }}
                              >
                                Edit
                              </Button>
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
            </Box>

            <Box sx={{ width: { xs: "100%", md: "40%" } }}>
              <Card sx={{ borderRadius: "2px" }}>
                <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {isEditing ? "Edit Product" : "Add New Product"}
                  </Typography>
                </Box>
                <CardContent>
                  <form onSubmit={handleCreateOrUpdateProduct}>
                    <TextField
                      label="Product Title"
                      fullWidth
                      required
                      sx={{ mb: 2 }}
                      value={productForm.title}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          title: e.target.value,
                        })
                      }
                    />
                    <TextField
                      label="Description"
                      fullWidth
                      multiline
                      required
                      rows={3}
                      sx={{ mb: 2 }}
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          description: e.target.value,
                        })
                      }
                    />
                    <TextField
                      label="Price (₹)"
                      type="number"
                      fullWidth
                      required
                      sx={{ mb: 2 }}
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          price: e.target.value,
                        })
                      }
                    />
                    <TextField
                      label="Stock Quantity"
                      type="number"
                      fullWidth
                      required
                      sx={{ mb: 2 }}
                      value={productForm.stockQuantity}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          stockQuantity: e.target.value,
                        })
                      }
                    />
                    <TextField
                      select
                      label="Category"
                      fullWidth
                      required
                      sx={{ mb: 2 }}
                      value={productForm.categoryId ?? ""}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          categoryId: e.target.value,
                        })
                      }
                    >
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </TextField>
                    
                    <Box className="form-group-item" sx={{ mb: 3, display: "flex", flexDirection: "column", }}>
                      <label htmlFor="image">Upload Product Images</label>
                      <br />
                      <UploadButton
                        signatureEndpoint="/api/sign-cloudinary-params"
                        className="seller-input"
                        onSuccess={(result: {
                          info: { secure_url: string };
                        }) => {
                          setImages((prev) => [
                            ...prev,
                            result.info.secure_url,
                          ]);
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
                            // <Image
                            //   key={i}
                            //   src={url}
                            //   alt="images"
                            //   width={100}
                            //   height={100}
                            // />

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
                                  setImages(
                                    images.filter((_, idx) => idx !== i),
                                  )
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
                      select
                      label="Publish Status"
                      fullWidth
                      sx={{ mb: 3 }}
                      value={productForm.status}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          status: e.target.value,
                        })
                      }
                    >
                      <MenuItem value="draft">Save as Draft</MenuItem>
                      <MenuItem value="active">Active / Publish</MenuItem>
                    </TextField>

                    <Box sx={{ display: "flex", gap: 2 }}>
                      {isEditing && (
                        <Button
                          variant="outlined"
                          fullWidth
                          onClick={() => {
                            setIsEditing(false);
                            setProductForm({
                              id: "",
                              title: "",
                              description: "",
                              price: "",
                              stockQuantity: "",
                              categoryId: categories[0]?.id || "",
                              imageUrl: "",
                              status: "draft",
                            });
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{
                          backgroundColor: "#fb641b",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      >
                        {isEditing ? "Save Product" : "Add Product"}
                      </Button>
                    </Box>
                  </form>
                </CardContent>
              </Card>
            </Box>
          </Box>
        )}

        {activeTab === 1 && (
          <Card sx={{ borderRadius: "2px" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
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
                        <TableCell sx={{ fontWeight: 600 }}>
                          {ord.order?.orderNumber}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {ord.order?.shippingFullName}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary" }}
                          >
                            Ph: {ord.order?.shippingMobileNumber}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {ord.productName}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary" }}
                          >
                            Qty: {ord.quantity} | Total: ₹
                            {(ord.quantity * ord.unitPrice).toLocaleString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <span
                            style={{
                              color:
                                ord.order?.status === "cancelled"
                                  ? "red"
                                  : "green",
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
                              handleUpdateOrderStatus(
                                ord.orderId,
                                e.target.value,
                              )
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
        )}

        {activeTab === 2 && (
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 3,
            }}
          >
            <Box sx={{ width: { xs: "100%", md: "30%" } }}>
              <Card
                sx={{
                  textAlign: "center",
                  p: 4,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ color: "text.secondary", fontWeight: 600 }}
                >
                  TOTAL EARNINGS
                </Typography>
                <Typography
                  variant="h3"
                  sx={{ color: "green", fontWeight: 700, mt: 2 }}
                >
                  ₹{totalEarnings.toLocaleString()}
                </Typography>
              </Card>
            </Box>
            <Box sx={{ width: { xs: "100%", md: "70%" } }}>
              <Card sx={{ borderRadius: "2px" }}>
                <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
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
                            <TableCell
                              align="right"
                              sx={{ color: "green", fontWeight: 600 }}
                            >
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
        )}

        {activeTab === 3 && (
          <Card sx={{ borderRadius: "2px" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #f0f0f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Business Profile Information
              </Typography>
            </Box>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                <Box sx={{ width: "calc(50% - 12px)" }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    BUSINESS NAME
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {actualUser.sellerProfile?.businessName}
                  </Typography>
                </Box>
                <Box sx={{ width: "calc(50% - 12px)" }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    GSTIN
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {actualUser.sellerProfile?.gstin}
                  </Typography>
                </Box>
                <Box sx={{ width: "calc(50% - 12px)" }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    PAN CARD
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {actualUser.sellerProfile?.pancard}
                  </Typography>
                </Box>
                <Box sx={{ width: "calc(50% - 12px)" }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    BUSINESS TYPE
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {actualUser.sellerProfile?.businessType?.replace(/_/g, " ")}
                  </Typography>
                </Box>
                <Box sx={{ width: "calc(50% - 12px)" }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    VERIFICATION STATUS
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 700,
                      color: actualUser.sellerProfile?.isVerified
                        ? "green"
                        : "orange",
                    }}
                  >
                    {actualUser.sellerProfile?.isVerified
                      ? "VERIFIED"
                      : "PENDING APPROVAL"}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
}
