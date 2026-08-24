'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, Typography, Card, CardContent, CircularProgress, Radio, RadioGroup, FormControlLabel } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import axios from 'axios';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prodId = searchParams.get('productId');
  const qtyVal = Number(searchParams.get('quantity') || 1);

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

    const fetchAddresses = axios.get(`http://localhost:8000/addresses/user/${actualUser.id}`);
    
    let fetchItemsPromise;
    if (prodId) {
      fetchItemsPromise = axios.get(`http://localhost:8000/products/${prodId}`).then(res => [{
        productId: res.data.id,
        sellerId: res.data.sellerId,
        productName: res.data.title,
        quantity: qtyVal,
        unitPrice: Number(res.data.price),
        product: res.data,
      }]);
    } else {
      fetchItemsPromise = axios.get(`http://localhost:8000/cart/user/${actualUser.id}`).then(res => {
        return (res.data?.items || []).map((item: any) => ({
          productId: item.productId,
          sellerId: item.product.sellerId,
          productName: item.product.title,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          product: item.product,
        }));
      });
    }

    Promise.all([fetchAddresses, fetchItemsPromise])
      .then(([addrRes, items]) => {
        const addrList = addrRes.data || [];
        setAddresses(addrList);
        if (addrList.length > 0) {
          const defaultAddr = addrList.find((a: any) => a.isDefault) || addrList[0];
          setSelectedAddress(defaultAddr.id);
        } else {
          router.push('/profile?error=address_required');
        }
        setCheckoutItems(items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [actualUser, prodId, qtyVal, router]);

  const handlePlaceOrder = async () => {
    if (!actualUser?.id || !selectedAddress) return;
    const address = addresses.find((a: any) => a.id === selectedAddress);
    if (!address) return;

    setSubmitting(true);
    const totalAmount = checkoutItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

    try {
      await axios.post('http://localhost:8000/orders', {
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
          sellerId: item.sellerId,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      });

      if (!prodId) {
        await axios.delete(`http://localhost:8000/cart/clear/user/${actualUser.id}`);
      }

      router.push('/orders?success=true');
    } catch {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const totalPrice = checkoutItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

  return (
    <Box sx={{ maxWidth: '1248px', margin: '16px auto', p: '16px' }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        <Box sx={{ width: { xs: '100%', md: '70%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)', mb: 3 }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0', backgroundColor: '#2874f0', color: '#fff' }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>1. DELIVERY ADDRESS</Typography>
            </Box>
            <CardContent>
              <RadioGroup value={selectedAddress} onChange={(e) => setSelectedAddress(e.target.value)}>
                {addresses.map((addr) => (
                  <Box key={addr.id} sx={{ mb: 2, p: 1.5, borderBottom: '1px solid #f0f0f0' }}>
                    <FormControlLabel
                      value={addr.id}
                      control={<Radio />}
                      label={
                        <Box sx={{ ml: 1 }}>
                          <Typography sx={{ fontWeight: 600 }}>{addr.fullName} — {addr.mobileNumber}</Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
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
            <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0', backgroundColor: '#2874f0', color: '#fff' }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>2. PAYMENT OPTIONS</Typography>
            </Box>
            <CardContent>
              <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <FormControlLabel value="cod" control={<Radio />} label="Cash on Delivery (COD)" sx={{ mb: 1.5 }} />
                <FormControlLabel value="upi" control={<Radio />} label="UPI (PhonePe, Google Pay)" sx={{ mb: 1.5 }} />
                <FormControlLabel value="card" control={<Radio />} label="Credit / Debit Card" sx={{ mb: 1.5 }} />
                <FormControlLabel value="net_banking" control={<Radio />} label="Net Banking" />
              </RadioGroup>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', backgroundColor: '#fff' }}>
              <Button
                variant="contained"
                disabled={submitting}
                sx={{ backgroundColor: '#fb641b', color: '#fff', fontWeight: 600, p: '12px 40px', borderRadius: '2px' }}
                onClick={handlePlaceOrder}
              >
                CONFIRM ORDER
              </Button>
            </Box>
          </Card>
        </Box>

        <Box sx={{ width: { xs: '100%', md: '30%' } }}>
          <Card sx={{ borderRadius: '2px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.1)' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #f0f0f0' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>PRICE DETAILS</Typography>
            </Box>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography>Price ({checkoutItems.length} items)</Typography>
                <Typography>₹{totalPrice.toLocaleString()}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography>Delivery Charges</Typography>
                <Typography sx={{ color: 'green' }}>FREE</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #f0f0f0', pt: 2, mt: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Total Payable</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>₹{totalPrice.toLocaleString()}</Typography>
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
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      }>
        <CheckoutContent />
      </React.Suspense>
    </Box>
  );
}
