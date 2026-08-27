import { Box, Card, CardContent, Typography } from "@mui/material";
import React from "react";
import styles from "./profile.module.css";

const Profile = ({ actualUser }: { actualUser: any }) => {
  return (
    <Card sx={{ borderRadius: "2px" }}>
      <Box className={styles.cardTitle}>
        <Typography variant="h6" className={styles.cardTitleText}>
          Business Profile Information
        </Typography>
      </Box>
      <CardContent className={styles.cardContent}>
        <Box className={styles.profileRow}>
          <Box className={styles.profileCol}>
            <Typography variant="caption" className={styles.profileLabel}>
              BUSINESS NAME
            </Typography>
            <Typography variant="body1" className={styles.profileValue}>
              {actualUser.sellerProfile?.businessName}
            </Typography>
          </Box>
          <Box className={styles.profileCol}>
            <Typography variant="caption" className={styles.profileLabel}>
              GSTIN
            </Typography>
            <Typography variant="body1" className={styles.profileValue}>
              {actualUser.sellerProfile?.gstin}
            </Typography>
          </Box>
          <Box className={styles.profileCol}>
            <Typography variant="caption" className={styles.profileLabel}>
              PAN CARD
            </Typography>
            <Typography variant="body1" className={styles.profileValue}>
              {actualUser.sellerProfile?.pancard}
            </Typography>
          </Box>
          <Box className={styles.profileCol}>
            <Typography variant="caption" className={styles.profileLabel}>
              BUSINESS TYPE
            </Typography>
            <Typography variant="body1" className={styles.profileValue}>
              {actualUser.sellerProfile?.businessType?.replace(/_/g, " ")}
            </Typography>
          </Box>
          <Box className={styles.profileCol}>
            <Typography variant="caption" className={styles.profileLabel}>
              VERIFICATION STATUS
            </Typography>
            <Typography
              variant="body1"
              className={styles.verificationVal}
              sx={{
                color: actualUser.sellerProfile?.isVerified
                  ? "green"
                  : "orange",
              }}
            >
              {actualUser.sellerProfile?.isVerified
                ? "VERIFIED"
                : "PENDING APPROVAL"}
            </Typography>
          </Box>
        </Box>
      </CardContent>
      
    </Card>
  );
};

export default Profile;
