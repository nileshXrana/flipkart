import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import styles from "./product.module.css";
import UploadButton from "@/components/UploadButton";

const Product = ({
  handleCreateOrUpdateProduct,
  productForm,

  setProductForm,
  categories,

  images,
  setImages,

  variantCount,
  setVariantCount,

  variantData,
  setVariantData,
  handleVariantDataChange,

  attributeCount,
  setAttributeCount,
  variantAttributes,
  setVariantAttributes,
  variantImages,
  setVariantImages,
  isEditing,
  setIsEditing,
  attributes,
  setAttributes,
}: {
  handleCreateOrUpdateProduct: (e: React.FormEvent<HTMLFormElement>) => void;
  productForm: any;
  setProductForm: React.Dispatch<React.SetStateAction<any>>;
  categories: any[];
  images: string[];
  setImages: React.Dispatch<React.SetStateAction<string[]>>;
  variantCount: number;
  setVariantCount: React.Dispatch<React.SetStateAction<number>>;
  variantData: any[];
  setVariantData: React.Dispatch<React.SetStateAction<any[]>>;
  handleVariantDataChange: (
    index: number,
    field: string,
    value: string | number,
  ) => void;
  attributeCount: number;
  setAttributeCount: React.Dispatch<React.SetStateAction<number>>;
  variantAttributes: any[];
  setVariantAttributes: React.Dispatch<React.SetStateAction<any[]>>;
  variantImages: { variant: number; image: string }[];
  setVariantImages: React.Dispatch<
    React.SetStateAction<{ variant: number; image: string }[]>
  >;
  isEditing: boolean;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  attributes: { key: string; value: string }[];
  setAttributes: React.Dispatch<
    React.SetStateAction<{ key: string; value: string }[]>
  >;
}) => {
  return (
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

            <Box>
              <Box className={styles.variantAttributesRow}>
                <Button
                  disabled={attributeCount >= 5}
                  onClick={() => setAttributeCount(attributeCount + 1)}
                >
                  + Add Product Attributes
                </Button>
              </Box>
              {Array.from({ length: attributeCount }).map((_, attrIdx) => (
                <Box key={attrIdx} className={styles.variantAttributesBox}>
                  <TextField
                    label="Attribute Key"
                    fullWidth
                    className={styles.formField}
                    value={attributes[attrIdx]?.key || ""}
                    onChange={(e) =>
                      setAttributes((prev) => {
                        const updatedAttributes = [...prev];
                        updatedAttributes[attrIdx] = {
                          ...updatedAttributes[attrIdx],
                          key: e.target.value,
                        };
                        return updatedAttributes;
                      })
                    }
                  />
                  <TextField
                    label="Attribute Value"
                    fullWidth
                    className={styles.formField}
                    value={attributes[attrIdx]?.value || ""}
                    onChange={(e) =>
                      setAttributes((prev) => {
                        const updatedAttributes = [...prev];
                        updatedAttributes[attrIdx] = {
                          ...updatedAttributes[attrIdx],
                          value: e.target.value,
                        };
                        return updatedAttributes;
                      })
                    }
                  />
                </Box>
              ))}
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
              <Typography variant="subtitle1" className={styles.variantsTitle}>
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
                  <Typography variant="body2" className={styles.variantLabel}>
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
                        handleVariantDataChange(idx, "price", e.target.value)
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
                      onClick={() => setAttributeCount(attributeCount + 1)}
                    >
                      + Add Variant Attributes
                    </Button>
                  </Box>
                  {Array.from({ length: attributeCount }).map((_, attrIdx) => (
                    <Box key={attrIdx} className={styles.variantAttributesBox}>
                      <TextField
                        label="Attribute Key"
                        fullWidth
                        className={styles.formField}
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
                  ))}

                  <Box className={styles.imageUploadGroup}>
                    <label htmlFor="image">Upload Variant Images</label>
                    <br />
                    <UploadButton
                      signatureEndpoint="/api/sign-cloudinary-params"
                      className="seller-input"
                      onSuccess={(result: { info: { secure_url: string } }) => {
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
                                    variantImages.filter((_, idx) => idx !== i),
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
  );
};

export default Product;
