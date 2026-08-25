"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, Button, Typography, TextField } from "@mui/material";
import styles from "./login.module.css";
import { useAppDispatch } from "@/store";
import { loginThunk } from "@/features/users/user.action";
import { sendOtp } from "@/services/auth.service";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [otpError, setOtpError] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");
    setEmailError("");
    if (!email) {
      setEmailError("Email is required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Invalid email address");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendOtp(email);
      setShowOtp(true);
    } catch (err: any) {
      setApiError(
        err?.response?.data?.message || err?.message || "Failed to send OTP"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");
    setOtpError("");
    if (!otp) {
      setOtpError("OTP is required");
      return;
    }
    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setOtpError("OTP must be 6 digits");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await dispatch(
        loginThunk({ email, otp }),
      ).unwrap();
      const actualUser = result?.user || result;
      if (actualUser) {
        if (actualUser.role === "admin") {
          router.push("/admin/dashboard");
        } else if (
          actualUser.role === "vendor" ||
          actualUser.role === "seller"
        ) {
          router.push("/seller/dashboard");
        } else {
          router.push("/");
        }
      }
    } catch (err: any) {
      setApiError(err || "Invalid OTP");
    } finally {
      setIsSubmitting(false);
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
            {!showOtp ? (
              <form onSubmit={handleSendOtp}>
                <TextField
                  sx={{ width: "100%", mb: "16px" }}
                  label="Enter Email"
                  variant="standard"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={!!emailError}
                  helperText={emailError}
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
                  {isSubmitting ? "Sending OTP..." : "Send OTP"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <TextField
                  sx={{ width: "100%", mb: "16px" }}
                  label="Enter Email"
                  variant="standard"
                  value={email}
                  disabled
                />

                <TextField
                  sx={{ width: "100%", mb: "16px" }}
                  label="Enter 6-Digit OTP"
                  variant="standard"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  error={!!otpError}
                  helperText={otpError}
                />

                {apiError && (
                  <Typography
                    sx={{ color: "red", fontSize: "14px", mt: "8px", mb: "8px" }}
                  >
                    {apiError}
                  </Typography>
                )}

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
                  {isSubmitting ? "Verifying..." : "Verify & Login"}
                </Button>

                <Button
                  type="button"
                  variant="text"
                  sx={{ mt: 2, textTransform: "none" }}
                  onClick={() => {
                    setShowOtp(false);
                    setOtp("");
                    setApiError("");
                  }}
                >
                  Change Email
                </Button>
              </form>
            )}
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
