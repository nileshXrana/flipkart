"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  IconButton,
  Rating,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PrimarySearchAppBar from "@/components/appbar";
import { useAppSelector } from "@/store";
import {
  getProductById,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getProductReviews,
} from "@/services/product.service";
import { addToCart } from "@/services/cart.service";
import { getAddresses } from "@/services/address.service";
import styles from "./product-detail.module.css";
import Image from "next/image";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const prodId = params.id as string;
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [product, setProduct] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [quantity, setQuantity] = React.useState(1);
  const [inWishlist, setInWishlist] = React.useState(false);
  const [activeImage, setActiveImage] = React.useState("");
  const [reviews, setReviews] = React.useState<any[]>([]);

  const [selectedAttributes, setSelectedAttributes] = React.useState<
    Record<string, string>
  >({});
  const [selectedVariant, setSelectedVariant] = React.useState<any>(null);

  React.useEffect(() => {
    setLoading(true);
    getProductById(prodId)
      .then((data) => {
        setProduct(data);
        setActiveImage(data.images?.[0]?.imageUrl || data.images?.[0] || "");
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    getProductReviews(prodId)
      .then((res) => {
        setReviews(res || []);
      })
      .catch(() => {});

    if (actualUser?.id) {
      getWishlist(actualUser.id)
        .then((res) => {
          const list = res || [];
          const found = list.some((item: any) => item.productId === prodId);
          setInWishlist(found);
        })
        .catch(() => {});
    }
  }, [prodId, actualUser]);

  const attributeGroups = React.useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return {};
    const groups: Record<string, string[]> = {};
    product.variants.forEach((variant: any) => {
      Object.entries(variant.attributes || {}).forEach(([key, val]) => {
        if (!groups[key]) groups[key] = [];
        if (!groups[key].includes(val as string)) {
          groups[key].push(val as string);
        }
      });
    });
    return groups;
  }, [product]);

  const handleSelectAttribute = (key: string, value: string) => {
    const updated = { ...selectedAttributes, [key]: value };
    setSelectedAttributes(updated);

    if (product?.variants) {
      const match = product.variants.find((v: any) => {
        return Object.entries(updated).every(
          ([k, val]) => v.attributes?.[k] === val,
        );
      });
      setSelectedVariant(match || null);
    }
  };

  const handleToggleWishlist = async () => {
    if (!actualUser?.id) {
      router.push("/login");
      return;
    }
    try {
      if (inWishlist) {
        await removeFromWishlist(actualUser.id, prodId);
        setInWishlist(false);
      } else {
        await addToWishlist(actualUser.id, prodId);
        setInWishlist(true);
      }
    } catch {}
  };

  const handleAddToCart = async () => {
    if (!actualUser?.id) {
      router.push("/login");
      return;
    }
    // if (product.variants?.length > 0 && !selectedVariant) {
    //   return;
    // }
    try {
      await addToCart({
        userId: actualUser.id,
        productId: prodId,
        variantId: selectedVariant?.id,
        quantity,
        unitPrice: Number(
          selectedVariant ? selectedVariant.price : product.price,
        ),
      });
      router.push("/cart");
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  const handleBuyNow = async () => {
    if (!actualUser?.id) {
      router.push("/login");
      return;
    }
    if (product.variants?.length > 0 && !selectedVariant) {
      return;
    }
    try {
      const res = await getAddresses(actualUser.id);
      const addresses = res || [];
      if (addresses.length === 0) {
        router.push("/profile?error=address_required");
      } else {
        const variantParam = selectedVariant
          ? `&variantId=${selectedVariant.id}`
          : "";
        router.push(
          `/checkout?productId=${prodId}&quantity=${quantity}${variantParam}`,
        );
      }
    } catch {}
  };

  if (loading) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Box className={styles.loaderContainer}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  if (!product) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Typography align="center" sx={{ p: 8 }}>
          Product not found
        </Typography>
      </Box>
    );
  }

  const sideImages = product.images || [];
  const currentPrice = selectedVariant ? selectedVariant.price : product.price;
  const currentStock = selectedVariant
    ? selectedVariant.stockQuantity
    : product.stockQuantity;
  const isOutOfStock = currentStock <= 0;

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  return (
    <Box>
      <PrimarySearchAppBar />
      <Box className={styles.container}>
        <Box
          className={styles.productLayout}
          sx={{ flexDirection: { xs: "column", md: "row" } }}
        >
          <Box
            className={styles.leftColumn}
            sx={{ width: { xs: "100%", md: "40%" } }}
          >
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box className={styles.thumbnailContainer}>
                {sideImages.map((img: any, i: number) => (
                  <Box
                    key={i}
                    className={styles.thumbnailBox}
                    onClick={() => setActiveImage(img.imageUrl || img)}
                  >
                    <img
                      src={img.imageUrl || img}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </Box>
                ))}
              </Box>

              <Box className={styles.mainImageContainer}>
                <img
                  src={activeImage}
                  alt={product.title || product.product.title}
                  style={{
                    maxHeight: "100%",
                    maxWidth: "100%",
                    objectFit: "contain",
                  }}
                />
                <IconButton
                  className={styles.favoriteBtn}
                  onClick={handleToggleWishlist}
                >
                  {inWishlist ? (
                    <FavoriteIcon sx={{ color: "red" }} />
                  ) : (
                    <FavoriteBorderIcon />
                  )}
                </IconButton>
              </Box>
            </Box>

            <Box className={styles.actionsContainer}>
              <Button
                variant="contained"
                fullWidth
                className={styles.addToCartBtn}
                onClick={handleAddToCart}
                disabled={isOutOfStock}
              >
                ADD TO CART
              </Button>
              <Button
                variant="contained"
                fullWidth
                className={styles.buyNowBtn}
                onClick={handleBuyNow}
                disabled={isOutOfStock}
              >
                BUY NOW
              </Button>
            </Box>
          </Box>

          <Box
            className={styles.rightColumn}
            sx={{ width: { xs: "100%", md: "60%" } }}
          >
            <Typography variant="h5" className={styles.productTitle}>
              {product.title || product.product.title}
            </Typography>

            {averageRating && (
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
              >
                <Rating
                  value={Number(averageRating)}
                  readOnly
                  size="small"
                  precision={0.1}
                />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {averageRating} / 5
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  ({reviews.length} reviews)
                </Typography>
              </Box>
            )}

            <Typography variant="h4" className={styles.productPrice}>
              ₹{Number(currentPrice).toLocaleString()}
            </Typography>

            <Box className={styles.qtySection}>
              <Typography variant="body2" className={styles.qtyTitle}>
                Quantity:
              </Typography>
              <Box className={styles.qtyBox}>
                <Button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className={styles.qtyBtn}
                >
                  -
                </Button>
                <Typography className={styles.qtyValue}>{quantity}</Typography>
                <Button
                  onClick={() => setQuantity((q) => q + 1)}
                  className={styles.qtyBtn}
                >
                  +
                </Button>
              </Box>
              <Typography
                variant="caption"
                color={isOutOfStock ? "error" : "textSecondary"}
                sx={{ fontWeight: 600 }}
              >
                {isOutOfStock ? "OUT OF STOCK" : `${currentStock} items left`}
              </Typography>
            </Box>

            <Box className={styles.attributesSection}>
              {product.attributes &&
                product.attributes.map(
                  (attr: { key: string; value: string }, index: number) => (
                    <Box key={index} className={styles.attributeItem}>
                      <Typography variant="body2" className={styles.attrTitle}>
                        {attr.key}: {attr.value}
                      </Typography>
                    </Box>
                  ),
                )}
            </Box>

            <Box className={styles.variantsSection}>
              {product.product && (
                <Box className={styles.variantsSection}>
                  <Box
                    className={styles.variantBox}
                    onClick={() =>
                      router.push(`/products/${product.product.id}`)
                    }
                  >
                    <Image
                      src={product.product.images[0].imageUrl}
                      alt="variant_image"
                      width={50}
                      height={50}
                    />
                    <Box className={styles.variantAttribute}>
                      {product.product.attributes[0].value}
                    </Box>
                    <Box className={styles.variantAttribute}>
                      {product.product.attributes[1].value}
                    </Box>
                  </Box>
                </Box>
              )}
              {product.product?.variants && (
                <Box className={styles.variantsSection}>
                  {product.product.variants.map((variant: any) =>
                    product.id === variant.id ? null : (
                      <Box
                        className={styles.variantBox}
                        key={variant.id}
                        onClick={() => router.push(`/products/${variant.id}`)}
                      >
                        <Image
                          key={variant.id}
                          src={variant.images[0]}
                          alt="variant_image"
                          width={50}
                          height={50}
                        />
                        <Box className={styles.variantAttribute}>
                          {variant.attributes[0].value}
                        </Box>
                        <Box className={styles.variantAttribute}>
                          {variant.attributes[1].value}
                        </Box>
                      </Box>
                    ),
                  )}
                </Box>
              )}
              {product.variants && (
                <Box className={styles.variantsSection}>
                  {product.variants.map((variant: any) =>
                    product.id === variant.id ? null : (
                      <Box
                        className={styles.variantBox}
                        key={variant.id}
                        onClick={() => router.push(`/products/${variant.id}`)}
                      >
                        <Image
                          key={variant.id}
                          src={variant.images[0]}
                          alt="variant_image"
                          width={50}
                          height={50}
                        />
                        <Box className={styles.variantAttribute}>
                          {variant.attributes[0].value}
                        </Box>
                        <Box className={styles.variantAttribute}>
                          {variant.attributes[1].value}
                        </Box>
                      </Box>
                    ),
                  )}
                </Box>
              )}
            </Box>

            <Typography variant="body2" className={styles.descTitle}>
              Product Description
            </Typography>
            <Typography variant="body1" className={styles.descContent}>
              {product.description ||
                product.product.description ||
                "No description available for this product."}
            </Typography>

            <Box className={styles.sellerBox}>
              <Typography variant="body2" className={styles.sellerTitle}>
                Seller Details
              </Typography>
              <Typography variant="body1" className={styles.sellerName}>
                {product.seller?.sellerProfile?.businessName ||
                  "Flipkart Retails"}
              </Typography>
            </Box>

            {reviews.length > 0 && (
              <Box className={styles.reviewsSection}>
                <Typography variant="h6" className={styles.reviewsTitle}>
                  Customer Reviews
                </Typography>
                {reviews.map((rev) => (
                  <Box key={rev.id} className={styles.reviewItem}>
                    <Box className={styles.reviewHeader}>
                      <Rating value={rev.rating} readOnly size="small" />
                      <Typography className={styles.reviewerName}>
                        {rev.user?.customerProfile?.firstName ||
                          "Verified Customer"}
                      </Typography>
                      <Typography className={styles.reviewDate}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Typography className={styles.reviewComment}>
                      {rev.comment || "No comments left."}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
