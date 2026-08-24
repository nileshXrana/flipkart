"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AppBar,
  Box,
  Toolbar,
  Button,
  InputBase,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import styles from "./appbar.module.css";
import { useAppDispatch, useAppSelector } from "@/store";
import { getUserThunk, logoutThunk } from "@/features/users/user.action";
import axios from "axios";

export default function PrimarySearchAppBar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [cartCount, setCartCount] = React.useState(0);
  const [searchQuery, setSearchQuery] = React.useState("");

  const isMenuOpen = Boolean(anchorEl);

  React.useEffect(() => {
    dispatch(getUserThunk());
  }, [dispatch]);

  React.useEffect(() => {
    if (user?.user?.id || user?.id) {
      const uId = user?.user?.id || user?.id;
      axios
        .get(`http://localhost:8000/cart/user/${uId}`)
        .then((res) => {
          setCartCount(res.data?.items?.length || 0);
        })
        .catch(() => {});
    } else {
      setCartCount(0);
    }
  }, [user]);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNavigate = (path: string) => {
    router.push(path);
    handleMenuClose();
  };

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    handleMenuClose();
    router.push("/login");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push("/");
    }
  };

  const actualUser = user?.user || user;

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="fixed" className={styles.appbar}>
        <Toolbar className={styles.toolbar}>
          <Box className={styles.leftContainer}>
            <Box
              className={styles.logoContainer}
              onClick={() => router.push("/")}
            >
              <span className={styles.logoText}>Flipkart</span>
              <span className={styles.logoSub}>
                Explore <span className={styles.plusText}>Plus</span>
              </span>
            </Box>

            <form
              onSubmit={handleSearchSubmit}
              className={styles.searchContainer}
            >
              <Box
                sx={{
                  display: "flex",
                  backgroundColor: "#fff",
                  borderRadius: "2px",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <InputBase
                  placeholder="Search for products, brands and more"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  sx={{ ml: 2, flex: 1, fontSize: "14px", height: "36px" }}
                />
                <Button
                  type="submit"
                  sx={{ minWidth: "auto", p: "8px 12px", color: "#2874f0" }}
                >
                  <SearchIcon />
                </Button>
              </Box>
            </form>
          </Box>

          <Box className={styles.rightContainer}>
            {actualUser ? (
              <Box
                className={styles.profileMenu}
                onClick={handleProfileMenuOpen}
              >
                {actualUser.email.split("@")[0]}
                <KeyboardArrowDownIcon />
              </Box>
            ) : (
              <Button
                variant="contained"
                className={styles.loginButton}
                onClick={() => router.push("/login")}
              >
                Login
              </Button>
            )}

            <Link href="/seller/signup" className={styles.becomeSeller}>
              Become a Seller
            </Link>

            <Link href="/cart" className={styles.cartContainer}>
              <ShoppingCartIcon sx={{ fontSize: 20 }} />
              <span>Cart ({cartCount})</span>
            </Link>
          </Box>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleMenuClose}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MenuItem onClick={() => handleNavigate("/profile")}>
          My Profile
        </MenuItem>
        <MenuItem onClick={() => handleNavigate("/wishlist")}>
          Wishlist
        </MenuItem>
        <MenuItem onClick={() => handleNavigate("/orders")}>Orders</MenuItem>
        {actualUser?.role === "admin" && (
          <MenuItem onClick={() => handleNavigate("/admin/dashboard")}>
            Admin Panel
          </MenuItem>
        )}
        {Object.values(actualUser || {}).some(
          (r) => r === "vendor" || r === "seller",
        ) && (
          <MenuItem onClick={() => handleNavigate("/seller/dashboard")}>
            Seller Panel
          </MenuItem>
        )}
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>

      <Box sx={{ height: "56px" }} />
    </Box>
  );
}
