'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography, Card, CardContent, CircularProgress } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import axios from 'axios';

export default function CartPage() {
  const router = useRouter();
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [cart, setCart] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  const fetchCart = React.useCallback(() => {
    if (!actualUser?.id) {
      setLoading(false);
      return;
    }
    axios.get(`http://localhost:8000/cart/user/${actualUser.id}`)
      .then(res => {
        setCart(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [actualUser]);

  React.useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleUpdateQuantity = async (itemId: string, newQty: number) => {
    if (!actualUser?.id) return;
    try {
      await axios.patch(`http://localhost:8000/cart/item/${itemId}`, {
        userId: actualUser.id,
        quantity: newQty,
      });
      fetchCart();
    } catch {}
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!actualUser?.id) return;
    try {
      await axios.delete(`http://localhost:8000/cart/item/${itemId}/user/${actualUser.id}`);
      fetchCart();
    } catch {}
  };

  const handlePlaceOrder = async () => {
    if (!actualUser?.id) {
      router.push('/login');
      return;
    }
    try {
      const res = await axios.get(`http://localhost:8000/addresses/user/${actualUser.id}`);
      const addresses = res.data || [];
      if (addresses.length === 0) {
        router.push('/profile?error=address_required');
      } else {
        router.push('/checkout');
      }
    } catch {}
  };

  if (loading) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Please login to view your cart</Typography>
          <Button variant="contained" sx={{ backgroundColor: '#2874f0' }} onClick={() => router.push('/login')}>Login</Button>
        </Box>
      </Box>
    );
  }

  const items = cart?.items || [];
  const totalPrice = items.reduce((acc: number, item: any) => acc + Number(item.unitPrice) * item.quantity, 0);

  return (
    <Box>
      <PrimarySearchAppBar />
      <Box sx={{ maxWidth: '1248px', margin: '16px auto', p: '16px' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          <Box sx={{ width: { xs: '100%', md: '70%' } }}>
            <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
              <Box sx={{ p: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>My Cart ({items.length})</Typography>
              </Box>

              {items.length === 0 ? (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                  <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>Your cart is empty!</Typography>
                  <Button variant="contained" sx={{ backgroundColor: '#2874f0' }} onClick={() => router.push('/')}>Shop Now</Button>
                </Box>
              ) : (
                <Box>
                  {items.map((item: any) => {
                    const prod = item.product || {};
                    const primaryImg = prod.images?.[0]?.imageUrl || 'https://via.placeholder.com/120';
                    return (
                      <Box key={item.id} sx={{ p: 3, borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 3 }}>
                        <Box sx={{ width: '120px', height: '120px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <img src={primaryImg} alt={prod.title} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>{prod.title}</Typography>
                          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>₹{Number(item.unitPrice).toLocaleString()}</Typography>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid #ccc', borderRadius: '4px' }}>
                              <Button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} sx={{ minWidth: '24px', p: 0 }}>-</Button>
                              <Typography sx={{ px: 1.5 }}>{item.quantity}</Typography>
                              <Button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} sx={{ minWidth: '24px', p: 0 }}>+</Button>
                            </Box>
                            <Button onClick={() => handleRemoveItem(item.id)} sx={{ color: '#212121', fontWeight: 600, minWidth: 'auto', p: 0 }}>REMOVE</Button>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                  <Box sx={{ p: 3, display: 'flex', justifyContent: 'flex-end', backgroundColor: '#fff' }}>
                    <Button
                      variant="contained"
                      sx={{ backgroundColor: '#fb641b', color: '#fff', fontWeight: 600, p: '12px 40px', borderRadius: '2px' }}
                      onClick={handlePlaceOrder}
                    >
                      PLACE ORDER
                    </Button>
                  </Box>
                </Box>
              )}
            </Card>
          </Box>

          {items.length > 0 && (
            <Box sx={{ width: { xs: '100%', md: '30%' } }}>
              <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
                <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>PRICE DETAILS</Typography>
                </Box>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Price ({items.length} items)</Typography>
                    <Typography>₹{totalPrice.toLocaleString()}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Delivery Charges</Typography>
                    <Typography sx={{ color: 'green' }}>FREE</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #f0f0f0', pt: 2, mt: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>Total Amount</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>₹{totalPrice.toLocaleString()}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
