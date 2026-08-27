import React from "react";
import styles from "./catalog.module.css";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

const Catalog = ({
  products,
  handleEditProductClick,
  handleDeleteProduct,
}: {
  products: any[];
  handleEditProductClick: (product: any) => void;
  handleDeleteProduct: (productId: string) => void;
}) => {
  return (
    <Box className={styles.catalogContainer}>
      <Card sx={{ borderRadius: "2px", padding: 2 }}>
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
                          color: prod.status === "active" ? "green" : "gray",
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
  );
};

export default Catalog;
