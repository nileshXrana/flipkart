'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, Typography, Card, CardContent, TextField, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, Alert, CircularProgress } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import axios from 'axios';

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
      const userRes = await axios.get(`http://localhost:8000/users/${actualUser.id}`);
      const customerProf = userRes.data?.customerProfile || {};
      setProfile({
        firstName: customerProf.firstName || '',
        lastName: customerProf.lastName || '',
        dateOfBirth: customerProf.dateOfBirth ? customerProf.dateOfBirth.substring(0, 10) : '',
        gender: customerProf.gender || 'male',
        profilePictureUrl: customerProf.profilePictureUrl || '',
      });

      const addrRes = await axios.get(`http://localhost:8000/addresses/user/${actualUser.id}`);
      setAddresses(addrRes.data || []);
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
      await axios.patch(`http://localhost:8000/users/customer/${actualUser.id}`, profile);
      alert('Profile updated successfully');
      fetchProfileAndAddresses();
    } catch {}
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actualUser?.id) return;
    try {
      await axios.post('http://localhost:8000/addresses', {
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
      await axios.delete(`http://localhost:8000/addresses/${id}`);
      fetchProfileAndAddresses();
    } catch {}
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Please login to view your profile</Typography>
        <Button variant="contained" sx={{ backgroundColor: '#2874f0' }} onClick={() => router.push('/login')}>Login</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: '1000px', margin: '16px auto', p: '16px' }}>
      {errorParam === 'address_required' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Please add a delivery address to place your order!
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        <Box sx={{ width: { xs: '100%', md: '50%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)', mb: 3 }}>
            <Box sx={{ p: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Personal Information</Typography>
            </Box>
            <CardContent>
              <form onSubmit={handleUpdateProfile}>
                <TextField
                  label="First Name"
                  variant="outlined"
                  fullWidth
                  sx={{ mb: 2 }}
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                />
                <TextField
                  label="Last Name"
                  variant="outlined"
                  fullWidth
                  sx={{ mb: 2 }}
                  value={profile.lastName}
                  onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                />
                <TextField
                  label="Profile Picture URL"
                  variant="outlined"
                  fullWidth
                  sx={{ mb: 2 }}
                  value={profile.profilePictureUrl}
                  onChange={(e) => setProfile({ ...profile, profilePictureUrl: e.target.value })}
                />
                <TextField
                  label="Date of Birth"
                  type="date"
                  variant="outlined"
                  fullWidth
                  sx={{ mb: 2 }}
                  value={profile.dateOfBirth}
                  onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                />
                <FormControl component="fieldset" sx={{ mb: 2 }}>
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

                <Button type="submit" variant="contained" sx={{ backgroundColor: '#2874f0', color: '#fff', fontWeight: 600 }}>
                  SAVE CHANGES
                </Button>
              </form>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ width: { xs: '100%', md: '50%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
            <Box sx={{ p: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Manage Addresses</Typography>
              <Button variant="outlined" size="small" onClick={() => setShowAddAddress(!showAddAddress)}>
                {showAddAddress ? 'CANCEL' : 'ADD NEW'}
              </Button>
            </Box>
            <CardContent>
              {showAddAddress && (
                <form onSubmit={handleAddAddress} style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px dashed #ccc' }}>
                  <TextField
                    label="Full Name"
                    variant="outlined"
                    fullWidth
                    required
                    sx={{ mb: 2 }}
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  />
                  <TextField
                    label="Mobile Number"
                    variant="outlined"
                    fullWidth
                    required
                    sx={{ mb: 2 }}
                    value={newAddress.mobileNumber}
                    onChange={(e) => setNewAddress({ ...newAddress, mobileNumber: e.target.value })}
                  />
                  <TextField
                    label="Address Line 1"
                    variant="outlined"
                    fullWidth
                    required
                    sx={{ mb: 2 }}
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                  />
                  <TextField
                    label="Address Line 2 (Optional)"
                    variant="outlined"
                    fullWidth
                    sx={{ mb: 2 }}
                    value={newAddress.addressLine2}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                  />
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        label="City"
                        variant="outlined"
                        fullWidth
                        required
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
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
                    sx={{ mb: 2 }}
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
                    sx={{ mb: 2 }}
                  />
                  <Box>
                    <Button type="submit" variant="contained" sx={{ backgroundColor: '#fb641b', color: '#fff', fontWeight: 600 }}>
                      SAVE ADDRESS
                    </Button>
                  </Box>
                </form>
              )}

              {addresses.length === 0 ? (
                <Typography sx={{ color: 'text.secondary' }}>No addresses found. Please add one.</Typography>
              ) : (
                <Box>
                  {addresses.map((addr) => (
                    <Box key={addr.id} sx={{ mb: 2, p: 2, border: '1px solid #f0f0f0', borderRadius: '4px', position: 'relative' }}>
                      <Typography sx={{ fontWeight: 600 }}>
                        {addr.fullName} {addr.isDefault && <span style={{ color: 'green', fontSize: '12px' }}>(Default)</span>}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                        {addr.addressLine1}, {addr.addressLine2 ? `${addr.addressLine2}, ` : ''}{addr.city}, {addr.state} - {addr.postalCode}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                        Phone: {addr.mobileNumber}
                      </Typography>
                      <Button
                        color="error"
                        size="small"
                        sx={{ mt: 1 }}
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
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      }>
        <ProfileContent />
      </React.Suspense>
    </Box>
  );
}
