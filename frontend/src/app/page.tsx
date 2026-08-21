import Image from "next/image";
import styles from "./page.module.css";
import { Box, colors, InputAdornment, TextField } from "@mui/material";
import Link from "next/link";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Coin from "@/components/icons/coin";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import KeyboardArrowDownOutlinedIcon from "@mui/icons-material/KeyboardArrowDownOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";

export default function Home() {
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
      <Box className={styles.categoryBar}>
        <Box>For You</Box>
        <Box>Fashion</Box>
        <Box>Mobiles</Box>
        <Box>Electronics</Box>
        <Box>Beauty</Box>
        <Box>Home</Box>
        <Box>Appliances</Box>
        <Box>Toys</Box>
        <Box>Food & Health</Box>
        <Box>Travel</Box>
        <Box>Sports</Box>
        <Box>Furniture</Box>
        <Box>Books</Box>
        <Box>2 Wheelers</Box>
      </Box>
      <Box className={styles.content}>
        <Box className={styles.topBanners}>
          {featuredBanners.map((banner) => (
            <Image
              className={styles.bannerImage}
              key={banner.id}
              src={banner.imageUrl}
              alt={`Banner ${banner.id}`}
              width={460}
              height={224}
            />
          ))}
        </Box>
        <Box className={styles.topProducts}>top products shown to users</Box>
      </Box>
    </Box>
  );
}
