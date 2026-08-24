"use client";

import * as React from "react";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
} from "@mui/material";
import PrimarySearchAppBar from "@/components/appbar";
import styles from "./page.module.css";
import axios from "axios";

import { colors, InputAdornment, TextField } from "@mui/material";
import Link from "next/link";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Coin from "@/components/icons/coin";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import KeyboardArrowDownOutlinedIcon from "@mui/icons-material/KeyboardArrowDownOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";

// swiper
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchVal = searchParams.get("search") || "";

  const [categories, setCategories] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string>("");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    axios
      .get("http://localhost:8000/categories")
      .then((res) => {
        setCategories(res.data?.data || []);
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    setLoading(true);
    let url = "http://localhost:8000/products?status=active";
    if (searchVal) {
      url += `&search=${encodeURIComponent(searchVal)}`;
    }
    if (selectedCategory) {
      url += `&categoryId=${selectedCategory}`;
    }
    axios
      .get(url)
      .then((res) => {
        setProducts(res.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [searchVal, selectedCategory]);

  const featuredBanners = [
    {
      id: 1,
      imageUrl:
        "https://rukminim2.flixcart.com/fk-p-flap/896/438/image/aa567e779be9989f.jpg?q=60",
    },
    {
      id: 2,
      imageUrl:
        "https://rukminim2.flixcart.com/fk-p-flap/3200/1560/image/b6851225f8d43d7c.jpg?q=60",
    },
    {
      id: 3,
      imageUrl:
        "https://rukminim2.flixcart.com/fk-p-flap/3200/1560/image/01037932d398ad83.jpg?q=60",
    },
    {
      id: 4,
      imageUrl:
        "https://rukminim2.flixcart.com/fk-p-flap/896/438/image/aa567e779be9989f.jpg?q=60",
    },
    {
      id: 5,
      imageUrl:
        "https://rukminim2.flixcart.com/fk-p-flap/3200/1560/image/b6851225f8d43d7c.jpg?q=60",
    },
    {
      id: 6,
      imageUrl:
        "https://rukminim2.flixcart.com/fk-p-flap/3200/1560/image/01037932d398ad83.jpg?q=60",
    },
  ];

  return (
    <Box className={styles.container}>
      <Box className={styles.header}>
        <Box className={styles.headerTop}>
          <Box className={styles.headerTopLeft}>
            <Box className={styles.headerLogo}>
              <Image
                src={
                  "https://rukminim1.flixcart.com/fk-p-flap/26/22/image/d2ecfddf891a3922.png?q=80"
                }
                alt="Logo"
                width={20}
                height={20}
              />
              Flipkart
            </Box>
            <Box className={styles.headerTravel}>
              <Image
                src={
                  "https://rukminim1.flixcart.com/fk-p-flap/29/22/image/7ab4040af860941d.png?q=80"
                }
                alt="plane"
                width={20}
                height={20}
              />
              Travel
            </Box>
          </Box>

          <Box className={styles.headerTopRight}>
            <Box className={styles.headerLink}>
              <LocationOnIcon sx={{ fontSize: 16 }} />
              Location not set{" "}
              <Link
                href=""
                style={{
                  color: "#0771f3",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                Select delivery location
                <ChevronRightIcon sx={{ fontSize: 16 }} />
              </Link>
            </Box>
            <Box className={styles.coin}>
              <Coin /> 0
            </Box>
          </Box>
        </Box>

        <Box className={styles.headerBottom}>
          <Box className={styles.searchBar} sx={{ width: "74%" }}>
            <TextField
              fullWidth
              id="fullWidth"
              placeholder="Search for products, brands and more"
              sx={{
                "& .MuiInputBase-root": {
                  height: "42px",
                  borderRadius: "10px",
                  border: "2px solid #2EA1FF",
                  "& fieldset": {
                    border: "none", // Removes default border
                  },
                  "&:hover fieldset": {
                    border: "none", // Removes hover border
                  },
                  "&.Mui-focused fieldset": {
                    border: "none", // Removes focus border
                  },
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
          <Box className={styles.headerBottomRight}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "14px",
                fontWeight: "200",
              }}
            >
              <AccountCircleOutlinedIcon />
              Login
              <KeyboardArrowDownOutlinedIcon />
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "14px",
              }}
            >
              More
              <KeyboardArrowDownOutlinedIcon />
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "14px",
              }}
            >
              <ShoppingCartOutlinedIcon />
              Cart
            </Box>
          </Box>
        </Box>
      </Box>

      <Swiper
        modules={[Pagination]}
        spaceBetween={0}
        slidesPerView="auto"
        onSwiper={(swiper) => console.log(swiper)}
        onSlideChange={() => console.log("slide change")}
      >
        <SwiperSlide>
          <Box
            sx={{
              fontWeight: selectedCategory === "" ? "bold" : "normal",
              cursor: "pointer",
              color: selectedCategory === "" ? "#2874f0" : "inherit",
              whiteSpace: "nowrap",
            }}
            onClick={() => setSelectedCategory("")}
          >
            For You
          </Box>
        </SwiperSlide>
        {categories.map((cat) => (
          <SwiperSlide key={cat.id}>
            <Box
              component="span"
              sx={{
                fontWeight: selectedCategory === cat.id ? "bold" : "normal",
                cursor: "pointer",
                color: selectedCategory === cat.id ? "#2874f0" : "inherit",
                whiteSpace: "nowrap",
              }}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </Box>
          </SwiperSlide>
        ))}
        ...
      </Swiper>

      {/* <Box className={styles.categoryBar}>
        <Box
          sx={{
            fontWeight: selectedCategory === "" ? "bold" : "normal",
            cursor: "pointer",
            color: selectedCategory === "" ? "#2874f0" : "inherit",
            whiteSpace: "nowrap",
          }}
          onClick={() => setSelectedCategory("")}
        >
          For You
        </Box>
        {categories.map((cat) => (
          <Box
            key={cat.id}
            sx={{
              fontWeight: selectedCategory === cat.id ? "bold" : "normal",
              cursor: "pointer",
              color: selectedCategory === cat.id ? "#2874f0" : "inherit",
              whiteSpace: "nowrap",
            }}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </Box>
        ))}
      </Box> */}

      <Box sx={{ p: "8px" }}>
        <Swiper
          modules={[Pagination]}
          spaceBetween={0}
          slidesPerView={2.5}
          loop={true}
          pagination={{
            clickable: true,

            el: ".custom-pagination",
          }}
          onSwiper={(swiper) => console.log(swiper)}
          onSlideChange={() => console.log("slide change")}
        >
          {featuredBanners.map((banner) => (
            <SwiperSlide>
              <Image
                className={styles.bannerImage}
                key={banner.id}
                src={banner.imageUrl}
                alt={`Banner ${banner.id}`}
                width={430}
                height={224}
              />
            </SwiperSlide>
          ))}
          ...
        </Swiper>
        <Box
          className="custom-pagination"
          sx={{ display: "flex", justifyContent: "center", marginTop: "2px" }}
        ></Box>

        <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
          {searchVal ? `Search results for "${searchVal}"` : "Deals of the Day"}
        </Typography>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            {products.length === 0 ? (
              <Box sx={{ width: "100%", p: 4, textAlign: "center" }}>
                <Typography sx={{ color: "text.secondary" }}>
                  No products found.
                </Typography>
              </Box>
            ) : (
              products.map((prod) => {
                const primaryImg =
                  prod.images?.[0]?.imageUrl ||
                  "https://via.placeholder.com/200";
                return (
                  <Box
                    key={prod.id}
                    sx={{
                      width: {
                        xs: "100%",
                        sm: "calc(50% - 16px)",
                        md: "calc(25% - 16px)",
                      },
                    }}
                  >
                    <Card
                      sx={{
                        height: "100%",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: "4px",
                        boxShadow: "none",
                        border: "1px solid #f0f0f0",
                      }}
                      onClick={() => router.push(`/products/${prod.id}`)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          p: 2,
                          height: "180px",
                          alignItems: "center",
                        }}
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
                      <CardContent sx={{ flexGrow: 1, pt: 0 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            height: "40px",
                            mb: 1,
                          }}
                        >
                          {prod.title}
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 700, color: "#212121" }}
                        >
                          ₹{Number(prod.price).toLocaleString()}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: "green", fontWeight: 600 }}
                        >
                          Free delivery
                        </Typography>
                      </CardContent>
                    </Card>
                  </Box>
                );
              })
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default function Home() {
  return (
    <Box>
      <PrimarySearchAppBar />
      <React.Suspense
        fallback={
          <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
            <CircularProgress />
          </Box>
        }
      >
        <HomeContent />
      </React.Suspense>
    </Box>
  );
}
