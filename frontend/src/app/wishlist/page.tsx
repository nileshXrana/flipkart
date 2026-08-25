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
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PrimarySearchAppBar from "@/components/appbar";
import { useAppSelector } from "@/store";
import { getWishlist, removeFromWishlist } from "@/services/product.service";
import styles from "./wishlist.module.css";

export default function WishlistPage() {
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [wishlist, setWishlist] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchWishlist = React.useCallback(() => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    getWishlist(actualUser.id)
      .then((res) => {
        setWishlist(res || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [actualUser]);

  React.useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemove = async (productId: string) => {
    if (!actualUser?.id) return;
    try {
      await removeFromWishlist(actualUser.id, productId);
      fetchWishlist();
    } catch {}
  };

  if (loading) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Box
          className={styles.emptyWishlist}
          sx={{ p: 4, textAlign: "center" }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            Please login to view your wishlist
          </Typography>
          <Button
            variant="contained"
            sx={{ backgroundColor: "#2874f0" }}
            onClick={() => router.push("/login")}
          >
            Login
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <PrimarySearchAppBar />
      <Box sx={{ maxWidth: "1000px", margin: "16px auto", p: "16px" }}>
        <Card
          sx={{ borderRadius: "2px", boxShadow: "0 1px 2px 0 rgba(0,0,0,0.1)" }}
        >
          <Box sx={{ p: "16px 24px", borderBottom: "1px solid #f0f0f0" }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              My Wishlist ({wishlist.length})
            </Typography>
          </Box>

          {wishlist.length === 0 ? (
            <Box sx={{ p: 6, textAlign: "center" }}>
              <Typography
                variant="body1"
                sx={{ color: "text.secondary", mb: 2 }}
              >
                Your wishlist is empty!
              </Typography>
              <Button
                variant="contained"
                sx={{ backgroundColor: "#2874f0" }}
                onClick={() => router.push("/")}
              >
                Discover Products
              </Button>
            </Box>
          ) : (
            <Box>
              {wishlist.map((item: any) => {
                const prod = item.product || {};
                const primaryImg =
                  prod.images?.[0]?.imageUrl ||
                  "https://via.placeholder.com/100";
                return (
                  <Box
                    key={item.id}
                    sx={{
                      p: 3,
                      borderBottom: "1px solid #f0f0f0",
                      display: "flex",
                      gap: 3,
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: "100px",
                        height: "100px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        cursor: "pointer",
                      }}
                      onClick={() => router.push(`/products/${prod.id}`)}
                    >
                      <img
                        src={primaryImg}
                        alt={prod.title}
                        style={{
                          maxHeight: "100%",
                          maxWidth: "100%",
                          objectFit: "contain",
                        }}
                      />
                    </Box>
                    <Box
                      sx={{ flexGrow: 1, cursor: "pointer" }}
                      onClick={() => router.push(`/products/${prod.id}`)}
                    >
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 600, mb: 0.5 }}
                      >
                        {prod.title}
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 700, color: "#212121" }}
                      >
                        ₹{Number(prod.price).toLocaleString()}
                      </Typography>
                    </Box>
                    <Button
                      onClick={() => handleRemove(prod.id)}
                      sx={{ color: "red", minWidth: "auto", p: 1 }}
                    >
                      <DeleteIcon />
                    </Button>
                  </Box>
                );
              })}
            </Box>
          )}
        </Card>
      </Box>
    </Box>
  );
}
