'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, Typography, Card, CardContent, TextField, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, Alert, CircularProgress } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import { getUserById, updateCustomerProfile } from '@/services/user.service';
import { getAddresses, createAddress, deleteAddress } from '@/services/address.service';
import styles from './profile.module.css';

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');

  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [profile, setProfile] = React.useState<any>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'male',
    profilePictureUrl: '',
  });

  const [addresses, setAddresses] = React.useState<any[]>([]);
  const [newAddress, setNewAddress] = React.useState<any>({
    fullName: '',
    mobileNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false,
  });

  const [showAddAddress, setShowAddAddress] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  const fetchProfileAndAddresses = React.useCallback(async () => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    try {
      const userRes = await getUserById(actualUser.id);
      const customerProf = userRes?.customerProfile || {};
      setProfile({
        firstName: customerProf.firstName || '',
        lastName: customerProf.lastName || '',
        dateOfBirth: customerProf.dateOfBirth ? customerProf.dateOfBirth.substring(0, 10) : '',
        gender: customerProf.gender || 'male',
        profilePictureUrl: customerProf.profilePictureUrl || '',
      });

      const addrRes = await getAddresses(actualUser.id);
      setAddresses(addrRes || []);
    } catch {}
    setLoading(false);
  }, [actualUser]);

  React.useEffect(() => {
    fetchProfileAndAddresses();
  }, [fetchProfileAndAddresses]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actualUser?.id) return;
    try {
      await updateCustomerProfile(actualUser.id, profile);
      alert('Profile updated successfully');
      fetchProfileAndAddresses();
    } catch {}
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actualUser?.id) return;
    try {
      await createAddress({
        ...newAddress,
        userId: actualUser.id,
      });
      setShowAddAddress(false);
      setNewAddress({
        fullName: '',
        mobileNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
      fetchProfileAndAddresses();
    } catch {}
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteAddress(id);
      fetchProfileAndAddresses();
    } catch {}
  };

  if (loading) {
    return (
      <Box className={styles.loaderContainer}>
        <CircularProgress />
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box className={styles.unauthorizedContainer}>
        <Typography variant="h6" sx={{ mb: 2 }}>Please login to view your profile</Typography>
        <Button variant="contained" className={styles.loginBtn} onClick={() => router.push('/login')}>Login</Button>
      </Box>
    );
  }

  return (
    <Box className={styles.container}>
      {errorParam === 'address_required' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Please add a delivery address to place your order!
        </Alert>
      )}

      <Box className={styles.layoutRow} sx={{ flexDirection: { xs: 'column', md: 'row' } }}>
        <Box className={styles.leftCol} sx={{ width: { xs: '100%', md: '50%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)', mb: 3 }}>
            <Box className={styles.cardHeader}>
              <Typography variant="h6" className={styles.cardHeaderTitle}>Personal Information</Typography>
            </Box>
            <CardContent>
              <form onSubmit={handleUpdateProfile}>
                <TextField
                  label="First Name"
                  variant="outlined"
                  fullWidth
                  className={styles.formField}
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                />
                <TextField
                  label="Last Name"
                  variant="outlined"
                  fullWidth
                  className={styles.formField}
                  value={profile.lastName}
                  onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                />
                <TextField
                  label="Profile Picture URL"
                  variant="outlined"
                  fullWidth
                  className={styles.formField}
                  value={profile.profilePictureUrl}
                  onChange={(e) => setProfile({ ...profile, profilePictureUrl: e.target.value })}
                />
                <TextField
                  label="Date of Birth"
                  type="date"
                  variant="outlined"
                  fullWidth
                  className={styles.formField}
                  value={profile.dateOfBirth}
                  onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                />
                <FormControl component="fieldset" className={styles.formField}>
                  <FormLabel component="legend">Gender</FormLabel>
                  <RadioGroup
                    row
                    value={profile.gender}
                    onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                  >
                    <FormControlLabel value="male" control={<Radio />} label="Male" />
                    <FormControlLabel value="female" control={<Radio />} label="Female" />
                  </RadioGroup>
                </FormControl>

                <Button type="submit" variant="contained" className={styles.saveChangesBtn}>
                  SAVE CHANGES
                </Button>
              </form>
            </CardContent>
          </Card>
        </Box>

        <Box className={styles.rightCol} sx={{ width: { xs: '100%', md: '50%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
            <Box className={styles.cardHeaderWithBtn}>
              <Typography variant="h6" className={styles.cardHeaderTitle}>Manage Addresses</Typography>
              <Button variant="outlined" size="small" onClick={() => setShowAddAddress(!showAddAddress)}>
                {showAddAddress ? 'CANCEL' : 'ADD NEW'}
              </Button>
            </Box>
            <CardContent>
              {showAddAddress && (
                <form onSubmit={handleAddAddress} className={styles.addAddressForm}>
                  <TextField
                    label="Full Name"
                    variant="outlined"
                    fullWidth
                    required
                    className={styles.formField}
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  />
                  <TextField
                    label="Mobile Number"
                    variant="outlined"
                    fullWidth
                    required
                    className={styles.formField}
                    value={newAddress.mobileNumber}
                    onChange={(e) => setNewAddress({ ...newAddress, mobileNumber: e.target.value })}
                  />
                  <TextField
                    label="Address Line 1"
                    variant="outlined"
                    fullWidth
                    required
                    className={styles.formField}
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                  />
                  <TextField
                    label="Address Line 2 (Optional)"
                    variant="outlined"
                    fullWidth
                    className={styles.formField}
                    value={newAddress.addressLine2}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                  />
                  <Box className={styles.flexRow}>
                    <Box className={styles.flexCol}>
                      <TextField
                        label="City"
                        variant="outlined"
                        fullWidth
                        required
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      />
                    </Box>
                    <Box className={styles.flexCol}>
                      <TextField
                        label="State"
                        variant="outlined"
                        fullWidth
                        required
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      />
                    </Box>
                  </Box>
                  <TextField
                    label="Pincode"
                    variant="outlined"
                    fullWidth
                    required
                    className={styles.formField}
                    value={newAddress.postalCode}
                    onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                  />
                  <FormControlLabel
                    control={
                      <Radio
                        checked={newAddress.isDefault}
                        onClick={() => setNewAddress({ ...newAddress, isDefault: !newAddress.isDefault })}
                      />
                    }
                    label="Set as default address"
                    className={styles.formField}
                  />
                  <Box>
                    <Button type="submit" variant="contained" className={styles.saveAddressBtn}>
                      SAVE ADDRESS
                    </Button>
                  </Box>
                </form>
              )}

              {addresses.length === 0 ? (
                <Typography className={styles.noAddressText}>No addresses found. Please add one.</Typography>
              ) : (
                <Box>
                  {addresses.map((addr) => (
                    <Box key={addr.id} className={styles.addressCard}>
                      <Typography className={styles.addressTitle}>
                        {addr.fullName} {addr.isDefault && <span style={{ color: 'green', fontSize: '12px' }}>(Default)</span>}
                      </Typography>
                      <Typography variant="body2" className={styles.addressSubText}>
                        {addr.addressLine1}, {addr.addressLine2 ? `${addr.addressLine2}, ` : ''}{addr.city}, {addr.state} - {addr.postalCode}
                      </Typography>
                      <Typography variant="body2" className={styles.addressSubText}>
                        Phone: {addr.mobileNumber}
                      </Typography>
                      <Button
                        color="error"
                        size="small"
                        className={styles.deleteBtn}
                        onClick={() => handleDeleteAddress(addr.id)}
                      >
                        DELETE
                      </Button>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}

export default function ProfilePage() {
  return (
    <Box>
      <PrimarySearchAppBar />
      <React.Suspense fallback={
        <Box className={styles.loaderContainer}>
          <CircularProgress />
        </Box>
      }>
        <ProfileContent />
      </React.Suspense>
    </Box>
  );
}
