'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, Typography, Card, CardContent, CircularProgress, Radio, RadioGroup, FormControlLabel } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import { getAddresses } from '@/services/address.service';
import { getProductById } from '@/services/product.service';
import { getCart, clearCart } from '@/services/cart.service';
import { createOrder } from '@/services/order.service';
import styles from './checkout.module.css';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prodId = searchParams.get('productId');
  const qtyVal = Number(searchParams.get('quantity') || 1);
  const variantId = searchParams.get('variantId');

  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [loading, setLoading] = React.useState(true);
  const [addresses, setAddresses] = React.useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = React.useState<string>('');
  const [checkoutItems, setCheckoutItems] = React.useState<any[]>([]);
  const [paymentMethod, setPaymentMethod] = React.useState('cod');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!actualUser?.id) {
      router.push('/login');
      return;
    }

    const fetchAddresses = getAddresses(actualUser.id);
    
    let fetchItemsPromise;
    if (prodId) {
      fetchItemsPromise = getProductById(prodId).then(data => {
        const variant = data.variants?.find((v: any) => v.id === variantId);
        return [{
          productId: data.id,
          variantId: variantId || undefined,
          sellerId: data.sellerId,
          productName: data.title,
          quantity: qtyVal,
          unitPrice: Number(variant ? variant.price : data.price),
          product: data,
          variant,
        }];
      });
    } else {
      fetchItemsPromise = getCart(actualUser.id).then(data => {
        return (data?.items || []).map((item: any) => ({
          productId: item.productId,
          variantId: item.variantId || undefined,
          sellerId: item.product.sellerId,
          productName: item.product.title,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          product: item.product,
          variant: item.variant,
        }));
      });
    }

    Promise.all([fetchAddresses, fetchItemsPromise])
      .then(([addrList, items]) => {
        setAddresses(addrList || []);
        if (addrList && addrList.length > 0) {
          const defaultAddr = addrList.find((a: any) => a.isDefault) || addrList[0];
          setSelectedAddress(defaultAddr.id);
        } else {
          router.push('/profile?error=address_required');
        }
        setCheckoutItems(items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [actualUser, prodId, qtyVal, variantId, router]);

  const handlePlaceOrder = async () => {
    if (!actualUser?.id || !selectedAddress) return;
    const address = addresses.find((a: any) => a.id === selectedAddress);
    if (!address) return;

    setSubmitting(true);
    const totalAmount = checkoutItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

    try {
      await createOrder({
        userId: actualUser.id,
        shippingFullName: address.fullName,
        shippingMobileNumber: address.mobileNumber,
        shippingAddressLine1: address.addressLine1,
        shippingAddressLine2: address.addressLine2,
        shippingCity: address.city,
        shippingState: address.state,
        shippingPostalCode: address.postalCode,
        paymentMethod,
        totalAmount,
        items: checkoutItems.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          sellerId: item.sellerId,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      });

      if (!prodId) {
        await clearCart(actualUser.id);
      }

      router.push('/orders?success=true');
    } catch {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box className={styles.loaderContainer}>
        <CircularProgress />
      </Box>
    );
  }

  const totalPrice = checkoutItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

  return (
    <Box className={styles.container}>
      <Box className={styles.layoutRow} sx={{ flexDirection: { xs: 'column', md: 'row' } }}>
        <Box className={styles.leftCol} sx={{ width: { xs: '100%', md: '70%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)', mb: 3 }}>
            <Box className={styles.cardHeader}>
              <Typography variant="body1" className={styles.cardHeaderTitle}>1. DELIVERY ADDRESS</Typography>
            </Box>
            <CardContent>
              <RadioGroup value={selectedAddress} onChange={(e) => setSelectedAddress(e.target.value)}>
                {addresses.map((addr) => (
                  <Box key={addr.id} className={styles.addressBox}>
                    <FormControlLabel
                      value={addr.id}
                      control={<Radio />}
                      label={
                        <Box className={styles.addressDetails}>
                          <Typography className={styles.addressName}>{addr.fullName} — {addr.mobileNumber}</Typography>
                          <Typography variant="body2" className={styles.addressText}>
                            {addr.addressLine1}, {addr.addressLine2 ? `${addr.addressLine2}, ` : ''}{addr.city}, {addr.state} - {addr.postalCode}
                          </Typography>
                        </Box>
                      }
                    />
                  </Box>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)', mb: 3 }}>
            <Box className={styles.cardHeader}>
              <Typography variant="body1" className={styles.cardHeaderTitle}>2. PAYMENT OPTIONS</Typography>
            </Box>
            <CardContent>
              <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <FormControlLabel value="cod" control={<Radio />} label="Cash on Delivery (COD)" className={styles.paymentOption} />
                <FormControlLabel value="upi" control={<Radio />} label="UPI (PhonePe, Google Pay)" className={styles.paymentOption} />
                <FormControlLabel value="card" control={<Radio />} label="Credit / Debit Card" className={styles.paymentOption} />
                <FormControlLabel value="net_banking" control={<Radio />} label="Net Banking" />
              </RadioGroup>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
            <Box className={styles.confirmBtnContainer}>
              <Button
                variant="contained"
                disabled={submitting}
                className={styles.confirmBtn}
                onClick={handlePlaceOrder}
              >
                CONFIRM ORDER
              </Button>
            </Box>
          </Card>
        </Box>

        <Box className={styles.rightCol} sx={{ width: { xs: '100%', md: '30%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
            <Box className={styles.priceTitle}>
              <Typography variant="body2" className={styles.priceLabelText}>PRICE DETAILS</Typography>
            </Box>
            <CardContent className={styles.priceDetailsContent}>
              <Box className={styles.priceRow}>
                <Typography>Price ({checkoutItems.length} items)</Typography>
                <Typography>₹{totalPrice.toLocaleString()}</Typography>
              </Box>
              <Box className={styles.priceRow}>
                <Typography>Delivery Charges</Typography>
                <Typography className={styles.freeText}>FREE</Typography>
              </Box>
              <Box className={styles.totalRow}>
                <Typography variant="h6" className={styles.totalVal}>Total Payable</Typography>
                <Typography variant="h6" className={styles.totalVal}>₹{totalPrice.toLocaleString()}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}

export default function CheckoutPage() {
  return (
    <Box>
      <PrimarySearchAppBar />
      <React.Suspense fallback={
        <Box className={styles.loaderContainer}>
          <CircularProgress />
        </Box>
      }>
        <CheckoutContent />
      </React.Suspense>
    </Box>
  );
}
