'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography, Grid, Card, CardContent, CircularProgress, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, MenuItem } from '@mui/material';
import { useAppSelector } from '@/store';
import axios from 'axios';

export default function AdminDashboardPage() {
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [activeTab, setActiveTab] = React.useState(0);
  const [sellers, setSellers] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchData = React.useCallback(async () => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const sellersRes = await axios.get('http://localhost:8000/users?role=vendor');
      setSellers(sellersRes.data || []);

      const prodRes = await axios.get('http://localhost:8000/products');
      setProducts(prodRes.data?.data || []);
    } catch {}
    setLoading(false);
  }, [actualUser]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleVerification = async (sellerId: string, currentVerified: boolean) => {
    try {
      await axios.patch(`http://localhost:8000/users/seller/${sellerId}`, {
        isVerified: !currentVerified,
      });
      fetchData();
    } catch {}
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
      await axios.patch(`http://localhost:8000/users/${userId}/status`, {
        status: nextStatus,
      });
      fetchData();
    } catch {}
  };

  const handleDeleteProduct = async (prodId: string) => {
    try {
      await axios.delete(`http://localhost:8000/products/${prodId}`);
      fetchData();
    } catch {}
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!actualUser || actualUser.role !== 'admin') {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6">Unauthorized. Access restricted to Admin only.</Typography>
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => router.push('/login')}>Login</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f1f3f6' }}>
      <Box sx={{ backgroundColor: '#2874f0', color: '#fff', p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 700, fontStyle: 'italic' }}>
          Flipkart <span style={{ color: '#ffe500', fontSize: '16px' }}>Admin Dashboard</span>
        </Typography>
        <Button color="inherit" onClick={async () => {
          await axios.post('http://localhost:8000/auth/logout');
          router.push('/login');
        }}>
          Logout
        </Button>
      </Box>

      <Box sx={{ maxWidth: '1200px', margin: '24px auto', p: 2 }}>
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} indicatorColor="primary" textColor="primary" variant="fullWidth">
            <Tab label="Manage Sellers" />
            <Tab label="Oversight Products" />
            <Tab label="Admin Profile" />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <Card sx={{ borderRadius: '2px' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Registered Sellers Hub</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Business Details</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>GSTIN / PAN</TableCell>
                    <TableCell>Account status</TableCell>
                    <TableCell>Verification</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sellers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">No sellers registered.</TableCell>
                    </TableRow>
                  ) : (
                    sellers.map((sel) => {
                      const profile = sel.sellerProfile || {};
                      return (
                        <TableRow key={sel.id}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{profile.businessName || 'N/A'}</Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Mobile: {sel.mobileNumber || profile.mobileNumber || 'N/A'}</Typography>
                          </TableCell>
                          <TableCell>{sel.email}</TableCell>
                          <TableCell>
                            <Typography variant="body2">GST: {profile.gstin || 'N/A'}</Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>PAN: {profile.pancard || 'N/A'}</Typography>
                          </TableCell>
                          <TableCell>
                            <span style={{ color: sel.status === 'active' ? 'green' : 'red', fontWeight: 600 }}>
                              {sel.status.toUpperCase()}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span style={{ color: profile.isVerified ? 'green' : 'orange', fontWeight: 600 }}>
                              {profile.isVerified ? 'VERIFIED' : 'PENDING'}
                            </span>
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant="outlined"
                              sx={{ mr: 1 }}
                              onClick={() => handleToggleVerification(sel.id, !!profile.isVerified)}
                            >
                              {profile.isVerified ? 'Unverify' : 'Verify'}
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color={sel.status === 'active' ? 'error' : 'success'}
                              onClick={() => handleToggleUserStatus(sel.id, sel.status)}
                            >
                              {sel.status === 'active' ? 'Suspend' : 'Activate'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {activeTab === 1 && (
          <Card sx={{ borderRadius: '2px' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>All Listing Products</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Product details</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Stock</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">No products in system.</TableCell>
                    </TableRow>
                  ) : (
                    products.map((prod) => (
                      <TableRow key={prod.id}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{prod.title}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Seller: {prod.seller?.sellerProfile?.businessName || 'N/A'}</Typography>
                        </TableCell>
                        <TableCell>{prod.category?.name || 'Unassigned'}</TableCell>
                        <TableCell>₹{Number(prod.price).toLocaleString()}</TableCell>
                        <TableCell>{prod.stockQuantity}</TableCell>
                        <TableCell>
                          <span style={{ color: prod.status === 'active' ? 'green' : 'gray', fontWeight: 600 }}>
                            {prod.status.toUpperCase()}
                          </span>
                        </TableCell>
                        <TableCell align="right">
                          <Button size="small" color="error" onClick={() => handleDeleteProduct(prod.id)}>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {activeTab === 2 && (
          <Card sx={{ borderRadius: '2px' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Admin Profile Information</Typography>
            </Box>
            <CardContent>
              <Typography variant="body1" sx={{ mb: 1 }}><strong>Email:</strong> {actualUser.email}</Typography>
              <Typography variant="body1" sx={{ mb: 1 }}><strong>Role:</strong> {actualUser.role.toUpperCase()}</Typography>
              <Typography variant="body1"><strong>Admin status:</strong> Active</Typography>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
}
