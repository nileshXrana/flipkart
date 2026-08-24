"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Box, Button, Typography, TextField } from "@mui/material";
import styles from "./login.module.css";
import { useAppDispatch } from "@/store";
import { loginThunk } from "@/features/users/user.action";
import Image from "next/image";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: any) => {
    setApiError("");
    try {
      const result = await dispatch(
        loginThunk({ email: data.email, password: data.password }),
      ).unwrap();
      if (result?.user) {
        if (result.user.role === "admin") {
          router.push("/admin/dashboard");
        } else if (
          result.user.role === "vendor" ||
          result.user.role === "seller"
        ) {
          router.push("/seller/dashboard");
        } else {
          router.push("/");
        }
      }
    } catch (err: any) {
      setApiError(err || "Invalid credentials");
    }
  };

  return (
    <Box className={styles.container}>
      <Box className={styles.formContainer}>
        <Box className={styles.leftSection}>
          <Box>
            <Box sx={{ fontSize: "28px", fontWeight: "500" }}>Login</Box>
            <Box
              sx={{
                mt: "22px",
                lineHeight: "1.5",
                fontSize: "18px",
                fontWeight: "400",
                color: "rgb(219, 219, 219)",
              }}
            >
              Get access to your Orders, Wishlist and Recommendations
            </Box>
          </Box>
          <Image
            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
            width={222}
            height={140}
            alt="Flipkart login"
            className={styles.leftImage}
          />
        </Box>
        <Box className={styles.rightSection}>
          <Box sx={{ width: "100%" }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                sx={{ width: "100%", mb: "16px" }}
                label="Enter Email"
                variant="standard"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message as string}
              />

              <TextField
                sx={{ width: "100%", mb: "16px" }}
                label="Enter Password"
                type="password"
                variant="standard"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message as string}
              />

              {apiError && (
                <Typography
                  sx={{ color: "red", fontSize: "14px", mt: "8px", mb: "8px" }}
                >
                  {apiError}
                </Typography>
              )}

              <Typography
                sx={{
                  mt: "16px",
                  fontSize: "12px",
                  fontWeight: "400",
                  color: "rgba(46, 42, 42, 0.51)",
                }}
              >
                By continuing, you agree to Flipkart's Terms of Use and Privacy
                Policy.
              </Typography>

              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                className={styles.submitButton}
                sx={{
                  mt: "16px",
                  width: "100%",
                  textTransform: "none",
                  fontSize: "16px",
                  fontWeight: "600",
                  backgroundColor: "#fb641b",
                  height: "48px",
                  "&:hover": {
                    backgroundColor: "#fb641b",
                  },
                }}
              >
                Login
              </Button>
            </form>
          </Box>
          <Box>
            <Link href="/register" className={styles.link}>
              New to Flipkart? Create an account
            </Link>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
