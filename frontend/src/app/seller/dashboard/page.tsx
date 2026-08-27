"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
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
import Catalog from "@/components/seller/catalog/catalog";
import Orders from "@/components/seller/orders/orders";
import History from "@/components/seller/history/history";
import Profile from "@/components/seller/profile/profile";
import Product from "@/components/seller/product/product";

export default function SellerDashboardPage() {
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [images, setImages] = React.useState<string[]>([]);
  const [attributes, setAttributes] = React.useState<{ key: string; value: string }[]>([]);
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
        attributes: attributes,
        variants: variantData.map((v, idx) => ({
          variant: idx,
          price: v.price,
          stockQuantity: v.stockQuantity,
          attributes: v.attributes,
          images: v.images,
        })),
      };

      console.log("Payload for product:", payload);

      if (isEditing && productForm.id) {
        await updateProduct(productForm.id, payload);
      } else {
        await createProduct(payload);
      }

      // reset product form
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
      setImages([]);
      setAttributes([]);

      // reset product variants
      setVariantData([]);
      setVariantCount(0);
      setAttributeCount(0);
      setVariantImages([]);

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
          <Catalog
            products={products}
            handleEditProductClick={handleEditProductClick}
            handleDeleteProduct={handleDeleteProduct}
          />
        )}

        {activeTab === 1 && (
          <Orders
            orders={orders}
            handleUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === 2 && (
          <History totalEarnings={totalEarnings} earnings={earnings} />
        )}

        {activeTab === 3 && <Profile actualUser={actualUser} />}

        {activeTab == 4 && (
          <Product
            handleCreateOrUpdateProduct={handleCreateOrUpdateProduct}
            productForm={productForm}
            setProductForm={setProductForm}
            categories={categories}
            images={images}
            setImages={setImages}
            variantCount={variantCount}
            setVariantCount={setVariantCount}
            variantData={variantData}
            setVariantData={setVariantData}
            handleVariantDataChange={handleVariantDataChange}
            attributeCount={attributeCount}
            setAttributeCount={setAttributeCount}
            variantAttributes={variantAttributes}
            setVariantAttributes={setVariantAttributes}
            variantImages={variantImages}
            setVariantImages={setVariantImages}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            attributes={attributes}
            setAttributes={setAttributes}
          />
        )}
      </Box>
    </Box>
  );
}
