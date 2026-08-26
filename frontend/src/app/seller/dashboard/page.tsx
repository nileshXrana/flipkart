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
import { getUserThunk } from "@/features/users/user.action";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/product.service";
import { getCategories } from "@/services/category.service";
import {
  getSellerOrders,
  getSellerHistory,
  updateOrderStatus,
} from "@/services/order.service";
import { logout } from "@/services/auth.service";
import UploadButton from "@/components/UploadButton";
import styles from "./dashboard.module.css";
import { set } from "react-hook-form";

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

  // product variants
  const [variants, setVariants] = React.useState<any[]>([]);
  const [variantCount, setVariantCount] = React.useState(0);
  const [attributeCount, setAttributeCount] = React.useState(0);
  const [variantImages, setVariantImages] = React.useState<
    { variant: number; image: string }[]
  >([]);
  const [variantAttributes, setVariantAttributes] = React.useState<
    { variant: number; attribute: string; key: string; value: string }[]
  >([]);

  const handleVariantDataChange = (
    index: number,
    field: string,
    value: any,
  ) => {
    setVariantData((prev) => {
      const newData = [...prev];
      newData[index] = { ...newData[index], [field]: value };
      return newData;
    });
  };

  const handleVariantAttributeChange = (
    variantIndex: number,
    attrIndex: number,
    field: string,
    value: any,
  ) => {
    setVariantData((prev) => {
      const newData = [...prev];
      newData[variantIndex] = {
        ...newData[variantIndex],
        attributes: newData[variantIndex].attributes.map((attr, idx) =>
          idx === attrIndex ? { ...attr, [field]: value } : attr,
        ),
      };
      return newData;
    });
  };

  interface VariantData {
    variant: number;
    price: number;
    stockQuantity: number;
    attributes: { key: string; value: string }[];
    images: string[];
  }

  const [variantData, setVariantData] = React.useState<VariantData[]>([]);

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
      const prodRes = await getProducts({ sellerId: actualUser.id });
      setProducts(prodRes?.data || []);

      const catRes = await getCategories();
      const catList = catRes?.data || [];
      setCategories(catList);
      if (categories.length > 0 && !productForm.categoryId) {
        setProductForm((prev: any) => ({
          ...prev,
          categoryId: categories[0].id,
        }));
      }

      const ordRes = await getSellerOrders(actualUser.id);
      setOrders(ordRes || []);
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
      // add variantImages to variantData
      variantData.forEach((variant, index) => {
        const variantImgs = variantImages.filter((v) => v.variant === index);
        variant.images = variantImgs.map((v) => v.image);
      });

      // add variantAttributes to variantData
      variantData.forEach((variant, index) => {
        const variantAttrs = variantAttributes.filter(
          (attr) => attr.variant === index,
        );
        variant.attributes = variantAttrs.map((attr) => ({
          key: attr.key,
          value: attr.value,
        }));
      });

      const payload = {
        title: productForm.title,
        description: productForm.description,
        price: Number(productForm.price),
        stockQuantity: Number(productForm.stockQuantity),
        categoryId: productForm.categoryId,
        status: productForm.status,
        sellerId: actualUser.id,
        images: images,
        variants: variantData.map((v, idx) => ({
          variant: idx,
          price: v.price,
          stockQuantity: v.stockQuantity,
          attributes: v.attributes,
          images: v.images,
        })),
      };

      console.log("Payload for create/update product:", payload);

      // if (isEditing && productForm.id) {
      //   await updateProduct(productForm.id, payload);
      // } else {
      //   await createProduct(payload);
      // }

      // setProductForm({
      //   id: "",
      //   title: "",
      //   description: "",
      //   price: "",
      //   stockQuantity: "",
      //   categoryId: categories[0]?.id || "",
      //   imageUrl: "",
      //   status: "draft",
      // });
      // setImages([]);

      // setVariantData([]);
      // setVariantCount(0);
      // setAttributeCount(0);
      // setVariantImages([]);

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
      await deleteProduct(id);
      fetchData();
    } catch {}
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: string,
  ) => {
    try {
      await updateOrderStatus(orderId, {
        status: newStatus,
        role: "seller",
      });
      fetchData();
    } catch {}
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
    <Box className={styles.container}>
      <Box className={styles.navbar}>
        <Typography variant="h5" className={styles.navTitle}>
          Flipkart{" "}
          <span style={{ color: "#ffe500", fontSize: "16px" }}>
            Seller Panel
          </span>
        </Typography>
        <Button
          color="inherit"
          onClick={async () => {
            await logout();
            router.push("/seller/login");
          }}
        >
          Logout
        </Button>
      </Box>

      <Box className={styles.mainContent}>
        <Paper className={styles.tabsPaper}>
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
            <Tab label="Add Product" />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <Box
            className={styles.catalogLayout}
            sx={{ flexDirection: { xs: "column", md: "row" } }}
          >
            <Box
              className={styles.catalogLeft}
              sx={{ width: { xs: "100%", md: "60%" } }}
            >
              <Card sx={{ borderRadius: "2px" }}>
                <Box className={styles.cardTitle}>
                  <Typography variant="h6" className={styles.cardTitleText}>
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
                            <TableCell className={styles.boldCell}>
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

          </Box>
        )}

        {activeTab === 1 && (
          <Card sx={{ borderRadius: "2px" }}>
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
                          <Typography variant="body2">
                            {ord.productName}
                          </Typography>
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
                            <TableCell
                              align="right"
                              className={styles.earningsVal}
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
            <Box className={styles.cardTitle}>
              <Typography variant="h6" className={styles.cardTitleText}>
                Business Profile Information
              </Typography>
            </Box>
            <CardContent className={styles.cardContent}>
              <Box className={styles.profileRow}>
                <Box className={styles.profileCol}>
                  <Typography variant="caption" className={styles.profileLabel}>
                    BUSINESS NAME
                  </Typography>
                  <Typography variant="body1" className={styles.profileValue}>
                    {actualUser.sellerProfile?.businessName}
                  </Typography>
                </Box>
                <Box className={styles.profileCol}>
                  <Typography variant="caption" className={styles.profileLabel}>
                    GSTIN
                  </Typography>
                  <Typography variant="body1" className={styles.profileValue}>
                    {actualUser.sellerProfile?.gstin}
                  </Typography>
                </Box>
                <Box className={styles.profileCol}>
                  <Typography variant="caption" className={styles.profileLabel}>
                    PAN CARD
                  </Typography>
                  <Typography variant="body1" className={styles.profileValue}>
                    {actualUser.sellerProfile?.pancard}
                  </Typography>
                </Box>
                <Box className={styles.profileCol}>
                  <Typography variant="caption" className={styles.profileLabel}>
                    BUSINESS TYPE
                  </Typography>
                  <Typography variant="body1" className={styles.profileValue}>
                    {actualUser.sellerProfile?.businessType?.replace(/_/g, " ")}
                  </Typography>
                </Box>
                <Box className={styles.profileCol}>
                  <Typography variant="caption" className={styles.profileLabel}>
                    VERIFICATION STATUS
                  </Typography>
                  <Typography
                    variant="body1"
                    className={styles.verificationVal}
                    sx={{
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
            d
          </Card>
        )}

        {activeTab == 4 && (
          <Box
            className={styles.addProductForm}
            sx={{ width: { xs: "100%", md: "100%" } }}
          >
            <Card sx={{ borderRadius: "2px" }}>
              <Box className={styles.cardTitle}>
                <Typography variant="h6" className={styles.cardTitleText}>
                  {isEditing ? "Edit Product" : "Add New Product"}
                </Typography>
              </Box>
              <CardContent>
                <form onSubmit={handleCreateOrUpdateProduct}>
                  <TextField
                    label="Product Title"
                    fullWidth
                    required
                    className={styles.formField}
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
                    className={styles.formField}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                  />
                  <Box sx={{ display: "flex", gap: 2 }}>
                    <TextField
                      label="Price (₹)"
                      type="number"
                      fullWidth
                      required
                      className={styles.formField}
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
                      className={styles.formField}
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
                      className={styles.formField}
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
                  </Box>

                  <Box className={styles.imageUploadGroup}>
                    <label htmlFor="image">Upload Product Images</label>
                    <br />
                    <UploadButton
                      signatureEndpoint="/api/sign-cloudinary-params"
                      className="seller-input"
                      onSuccess={(result: { info: { secure_url: string } }) => {
                        setImages((prev) => [...prev, result.info.secure_url]);
                      }}
                    />
                    {images.length > 0 && (
                      <Box className={styles.imagePreviewContainer}>
                        {images.map((url, i) => (
                          <Box key={i} className={styles.imageBox}>
                            <Box
                              component="img"
                              src={url}
                              alt={`uploaded-${i}`}
                              className={styles.uploadedImage}
                            />
                            <Button
                              onClick={() =>
                                setImages(images.filter((_, idx) => idx !== i))
                              }
                              className={styles.removeImageBtn}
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
                    className={styles.formField}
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

                  <Box className={styles.variantsSection}>
                    <Typography
                      variant="subtitle1"
                      className={styles.variantsTitle}
                    >
                      Product Variants (Optional)
                      <Button
                        disabled={variantCount >= 5}
                        variant="text"
                        onClick={() => setVariantCount(variantCount + 1)}
                      >
                        + Add Variant
                      </Button>
                    </Typography>

                    {Array.from({ length: variantCount }).map((_, idx) => (
                      <Box key={idx} className={styles.variantRow}>
                        <Typography
                          variant="body2"
                          className={styles.variantLabel}
                        >
                          Variant {idx + 1}
                        </Typography>
                        <Box sx={{ display: "flex", gap: 2 }}>
                          <TextField
                            variant="standard"
                            type="number"
                            label="Variant Price (₹)"
                            fullWidth
                            className={styles.formField}
                            value={variantData[idx]?.price || ""}
                            onChange={(e) =>
                              handleVariantDataChange(
                                idx,
                                "price",
                                e.target.value,
                              )
                            }
                          />
                          <TextField
                            variant="standard"
                            type="number"
                            label="Variant Stock Quantity"
                            fullWidth
                            className={styles.formField}
                            value={variantData[idx]?.stockQuantity || ""}
                            onChange={(e) =>
                              handleVariantDataChange(
                                idx,
                                "stockQuantity",
                                e.target.value,
                              )
                            }
                          />
                        </Box>
                        <Box className={styles.variantAttributesRow}>
                          <Button
                            disabled={attributeCount >= 5}
                            onClick={() =>
                              setAttributeCount(attributeCount + 1)
                            }
                          >
                            + Add Variant Attributes
                          </Button>
                        </Box>
                        {Array.from({ length: attributeCount }).map(
                          (_, attrIdx) => (
                            <Box
                              key={attrIdx}
                              className={styles.variantAttributesBox}
                            >
                              <TextField
                                label="Attribute Key"
                                fullWidth
                                className={styles.formField}
                                // add value as idx and attrIdx to find the correct attribute in variantAttributes
                                value={
                                  variantAttributes.find(
                                    (attr) =>
                                      attr.variant === idx &&
                                      attr.attribute === `attr-${attrIdx}`,
                                  )?.key || ""
                                }
                                onChange={(e) =>
                                  setVariantAttributes((prev) => {
                                    const existingAttrIndex = prev.findIndex(
                                      (attr) =>
                                        attr.variant === idx &&
                                        attr.attribute === `attr-${attrIdx}`,
                                    );
                                    if (existingAttrIndex !== -1) {
                                      const updatedAttrs = [...prev];
                                      updatedAttrs[existingAttrIndex].key =
                                        e.target.value;
                                      return updatedAttrs;
                                    } else {
                                      return [
                                        ...prev,
                                        {
                                          variant: idx,
                                          attribute: `attr-${attrIdx}`,
                                          key: e.target.value,
                                          value: "",
                                        },
                                      ];
                                    }
                                  })
                                }
                              />
                              <TextField
                                label="Attribute Value"
                                fullWidth
                                className={styles.formField}
                                value={
                                  variantAttributes.find(
                                    (attr) =>
                                      attr.variant === idx &&
                                      attr.attribute === `attr-${attrIdx}`,
                                  )?.value || ""
                                }
                                onChange={(e) =>
                                  setVariantAttributes((prev) => {
                                    const existingAttrIndex = prev.findIndex(
                                      (attr) =>
                                        attr.variant === idx &&
                                        attr.attribute === `attr-${attrIdx}`,
                                    );
                                    if (existingAttrIndex !== -1) {
                                      const updatedAttrs = [...prev];
                                      updatedAttrs[existingAttrIndex].value =
                                        e.target.value;
                                      return updatedAttrs;
                                    } else {
                                      return [
                                        ...prev,
                                        {
                                          variant: idx,
                                          attribute: `attr-${attrIdx}`,
                                          key: "",
                                          value: e.target.value,
                                        },
                                      ];
                                    }
                                  })
                                }
                              />
                            </Box>
                          ),
                        )}

                        <Box className={styles.imageUploadGroup}>
                          <label htmlFor="image">Upload Variant Images</label>
                          <br />
                          <UploadButton
                            signatureEndpoint="/api/sign-cloudinary-params"
                            className="seller-input"
                            onSuccess={(result: {
                              info: { secure_url: string };
                            }) => {
                              setVariantImages((prev) => [
                                ...prev,
                                {
                                  variant: idx,
                                  image: result.info.secure_url,
                                },
                              ]);
                            }}
                          />
                          {variantImages.length > 0 && (
                            <Box className={styles.imagePreviewContainer}>
                              {variantImages
                                .filter((v) => v.variant === idx)
                                .map((variantImage, i) => (
                                  <Box key={i} className={styles.imageBox}>
                                    <Box
                                      component="img"
                                      src={variantImage.image}
                                      alt={`uploaded-${i}`}
                                      className={styles.uploadedImage}
                                    />
                                    <Button
                                      onClick={() =>
                                        setVariantImages(
                                          variantImages.filter(
                                            (_, idx) => idx !== i,
                                          ),
                                        )
                                      }
                                      className={styles.removeImageBtn}
                                    >
                                      ×
                                    </Button>
                                  </Box>
                                ))}
                            </Box>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>

                  <Box className={styles.formActions}>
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
                      className={styles.submitBtn}
                    >
                      {isEditing ? "Save Product" : "Add Product"}
                    </Button>
                  </Box>
                </form>
              </CardContent>
            </Card>
          </Box>
        )}
      </Box>
    </Box>
  );
}
