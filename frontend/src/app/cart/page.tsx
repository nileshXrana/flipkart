'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography, Card, CardContent, CircularProgress } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import { getCart, updateCartItem, removeCartItem } from '@/services/cart.service';
import { getAddresses } from '@/services/address.service';
import styles from './cart.module.css';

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
    getCart(actualUser.id)
      .then(res => {
        setCart(res);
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
      await updateCartItem(itemId, {
        userId: actualUser.id,
        quantity: newQty,
      });
      fetchCart();
    } catch {}
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!actualUser?.id) return;
    try {
      await removeCartItem(itemId, actualUser.id);
      fetchCart();
    } catch {}
  };

  const handlePlaceOrder = async () => {
    if (!actualUser?.id) {
      router.push('/login');
      return;
    }
    try {
      const res = await getAddresses(actualUser.id);
      const addresses = res || [];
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
        <Box className={styles.loaderContainer}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  if (!actualUser) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Box className={styles.unauthorizedContainer}>
          <Typography variant="h6" sx={{ mb: 2 }}>Please login to view your cart</Typography>
          <Button variant="contained" className={styles.loginBtn} onClick={() => router.push('/login')}>Login</Button>
        </Box>
      </Box>
    );
  }

  const items = cart?.items || [];
  const totalPrice = items.reduce((acc: number, item: any) => acc + Number(item.unitPrice) * item.quantity, 0);

  return (
    <Box>
      <PrimarySearchAppBar />
      <Box className={styles.container}>
        <Box className={styles.cartLayout} sx={{ flexDirection: { xs: 'column', md: 'row' } }}>
          <Box className={styles.leftCol} sx={{ width: { xs: '100%', md: '70%' } }}>
            <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
              <Box className={styles.cardHeader}>
                <Typography variant="h6" className={styles.cardHeaderTitle}>My Cart ({items.length})</Typography>
              </Box>

              {items.length === 0 ? (
                <Box className={styles.emptyBox}>
                  <Typography variant="body1" className={styles.emptyText}>Your cart is empty!</Typography>
                  <Button variant="contained" className={styles.loginBtn} onClick={() => router.push('/')}>Shop Now</Button>
                </Box>
              ) : (
                <Box>
                  {items.map((item: any) => {
                    const prod = item.product || {};
                    const primaryImg = prod.images?.[0]?.imageUrl || 'https://via.placeholder.com/120';
                    return (
                      <Box key={item.id} className={styles.cartItem}>
                        <Box className={styles.imageBox}>
                          <img src={primaryImg} alt={prod.title} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                        </Box>
                        <Box className={styles.itemInfo}>
                          <Typography variant="body1" className={styles.itemTitle}>{prod.title}</Typography>
                          {item.variant && (
                            <Typography variant="caption" className={styles.itemVariantText}>
                              Options: {Object.entries(item.variant.attributes || {}).map(([k, v]) => `${k}: ${v}`).join(', ')}
                            </Typography>
                          )}
                          <Typography variant="h6" className={styles.itemPrice}>₹{Number(item.unitPrice).toLocaleString()}</Typography>

                          <Box className={styles.qtyRow}>
                            <Box className={styles.qtyBox}>
                              <Button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} className={styles.qtyBtn}>-</Button>
                              <Typography className={styles.qtyVal}>{item.quantity}</Typography>
                              <Button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} className={styles.qtyBtn}>+</Button>
                            </Box>
                            <Button onClick={() => handleRemoveItem(item.id)} className={styles.removeBtn}>REMOVE</Button>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                  <Box className={styles.checkoutRow}>
                    <Button
                      variant="contained"
                      className={styles.checkoutBtn}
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
            <Box className={styles.rightCol} sx={{ width: { xs: '100%', md: '30%' } }}>
              <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
                <Box className={styles.priceDetailsTitle}>
                  <Typography variant="body2" className={styles.priceDetailsLabel}>PRICE DETAILS</Typography>
                </Box>
                <CardContent className={styles.priceDetailsContent}>
                  <Box className={styles.priceRow}>
                    <Typography>Price ({items.length} items)</Typography>
                    <Typography>₹{totalPrice.toLocaleString()}</Typography>
                  </Box>
                  <Box className={styles.priceRow}>
                    <Typography>Delivery Charges</Typography>
                    <Typography className={styles.freeText}>FREE</Typography>
                  </Box>
                  <Box className={styles.totalRow}>
                    <Typography variant="h6" className={styles.totalText}>Total Amount</Typography>
                    <Typography variant="h6" className={styles.totalText}>₹{totalPrice.toLocaleString()}</Typography>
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
