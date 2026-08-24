'use client';

import * as React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Box, Button, Typography, CircularProgress, IconButton } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PrimarySearchAppBar from '@/components/appbar';
import { useAppSelector } from '@/store';
import axios from 'axios';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const prodId = params.id as string;
  const user = useAppSelector((state: any) => state.users?.user);
  const actualUser = user?.user || user;

  const [product, setProduct] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [quantity, setQuantity] = React.useState(1);
  const [inWishlist, setInWishlist] = React.useState(false);
  const [activeImage, setActiveImage] = React.useState('');

  React.useEffect(() => {
    setLoading(true);
    axios.get(`http://localhost:8000/products/${prodId}`)
      .then(res => {
        setProduct(res.data);
        setActiveImage(res.data.images?.[0]?.imageUrl || 'https://via.placeholder.com/350');
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    if (actualUser?.id) {
      axios.get(`http://localhost:8000/products/wishlist/user/${actualUser.id}`)
        .then(res => {
          const list = res.data || [];
          const found = list.some((item: any) => item.productId === prodId);
          setInWishlist(found);
        })
        .catch(() => {});
    }
  }, [prodId, actualUser]);

  const handleToggleWishlist = async () => {
    if (!actualUser?.id) {
      router.push('/login');
      return;
    }
    try {
      if (inWishlist) {
        await axios.delete(`http://localhost:8000/products/wishlist/${actualUser.id}/${prodId}`);
        setInWishlist(false);
      } else {
        await axios.post('http://localhost:8000/products/wishlist', {
          userId: actualUser.id,
          productId: prodId,
        });
        setInWishlist(true);
      }
    } catch {}
  };

  const handleAddToCart = async () => {
    if (!actualUser?.id) {
      router.push('/login');
      return;
    }
    try {
      await axios.post('http://localhost:8000/cart/add', {
        userId: actualUser.id,
        productId: prodId,
        quantity,
        unitPrice: Number(product.price),
      });
      router.push('/cart');
    } catch {}
  };

  const handleBuyNow = async () => {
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
        router.push(`/checkout?productId=${prodId}&quantity=${quantity}`);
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

  if (!product) {
    return (
      <Box>
        <PrimarySearchAppBar />
        <Typography align="center" sx={{ p: 8 }}>Product not found</Typography>
      </Box>
    );
  }

  const sideImages = product.images || [];

  return (
    <Box>
      <PrimarySearchAppBar />
      <Box sx={{ maxWidth: '1248px', margin: '16px auto', p: '16px', backgroundColor: '#fff' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
          <Box sx={{ width: { xs: '100%', md: '40%' } }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {sideImages.map((img: any, i: number) => (
                  <Box
                    key={i}
                    sx={{ width: '60px', height: '60px', border: '1px solid #e0e0e0', p: '4px', cursor: 'pointer' }}
                    onClick={() => setActiveImage(img.imageUrl)}
                  >
                    <img src={img.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Box>
                ))}
              </Box>

              <Box sx={{ position: 'relative', flex: 1, border: '1px solid #f0f0f0', p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '380px' }}>
                <img src={activeImage} alt={product.title} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                <IconButton
                  sx={{ position: 'absolute', top: 8, right: 8, backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                  onClick={handleToggleWishlist}
                >
                  {inWishlist ? <FavoriteIcon sx={{ color: 'red' }} /> : <FavoriteBorderIcon />}
                </IconButton>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button
                variant="contained"
                fullWidth
                sx={{ backgroundColor: '#ff9f00', color: '#fff', py: 1.5, fontWeight: 600 }}
                onClick={handleAddToCart}
              >
                ADD TO CART
              </Button>
              <Button
                variant="contained"
                fullWidth
                sx={{ backgroundColor: '#fb641b', color: '#fff', py: 1.5, fontWeight: 600 }}
                onClick={handleBuyNow}
              >
                BUY NOW
              </Button>
            </Box>
          </Box>

          <Box sx={{ width: { xs: '100%', md: '60%' } }}>
            <Typography variant="h5" sx={{ fontWeight: 500, mb: 1 }}>
              {product.title}
            </Typography>
            
            <Typography variant="h4" sx={{ fontWeight: 600, color: '#212121', mb: 2 }}>
              ₹{Number(product.price).toLocaleString()}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Quantity:</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid #ccc', borderRadius: '4px' }}>
                <Button onClick={() => setQuantity(q => Math.max(1, q - 1))} sx={{ minWidth: '32px', p: 0 }}>-</Button>
                <Typography sx={{ px: 2 }}>{quantity}</Typography>
                <Button onClick={() => setQuantity(q => q + 1)} sx={{ minWidth: '32px', p: 0 }}>+</Button>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mb: 1 }}>
              Product Description
            </Typography>
            <Typography variant="body1" sx={{ color: '#212121', mb: 4, whiteSpace: 'pre-line' }}>
              {product.description || 'No description available for this product.'}
            </Typography>

            <Box sx={{ border: '1px solid #f0f0f0', p: 2, borderRadius: '4px' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>Seller Details</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#2874f0', mt: 0.5 }}>
                {product.seller?.sellerProfile?.businessName || 'Flipkart Retails'}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
