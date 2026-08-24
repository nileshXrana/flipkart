'use client';

import * as React from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { Box, Card, CardContent, Typography, CircularProgress } from '@mui/material';
import PrimarySearchAppBar from '@/components/appbar';
import styles from './page.module.css';
import axios from 'axios';

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchVal = searchParams.get('search') || '';

  const [categories, setCategories] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string>('');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    axios.get('http://localhost:8000/categories')
      .then(res => {
        setCategories(res.data?.data || []);
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    setLoading(true);
    let url = 'http://localhost:8000/products?status=active';
    if (searchVal) {
      url += `&search=${encodeURIComponent(searchVal)}`;
    }
    if (selectedCategory) {
      url += `&categoryId=${selectedCategory}`;
    }
    axios.get(url)
      .then(res => {
        setProducts(res.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [searchVal, selectedCategory]);

  const bannerImages = [
    'https://rukminim2.flixcart.com/fk-p-flap/1600/350/image/aa567e779be9989f.jpg?q=20',
    'https://rukminim2.flixcart.com/fk-p-flap/1600/350/image/b6851225f8d43d7c.jpg?q=20',
  ];

  return (
    <Box className={styles.container}>
      <Box className={styles.categoryBar}>
        <Box
          sx={{ fontWeight: selectedCategory === '' ? 'bold' : 'normal', cursor: 'pointer', color: selectedCategory === '' ? '#2874f0' : 'inherit' }}
          onClick={() => setSelectedCategory('')}
        >
          All Categories
        </Box>
        {categories.map((cat) => (
          <Box
            key={cat.id}
            sx={{ fontWeight: selectedCategory === cat.id ? 'bold' : 'normal', cursor: 'pointer', color: selectedCategory === cat.id ? '#2874f0' : 'inherit' }}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </Box>
        ))}
      </Box>

      <Box sx={{ p: '8px' }}>
        <Box sx={{ mb: 3 }}>
          <Image
            src={bannerImages[0]}
            alt="Promo Banner"
            width={1600}
            height={350}
            layout="responsive"
            priority
          />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
          {searchVal ? `Search results for "${searchVal}"` : 'Deals of the Day'}
        </Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {products.length === 0 ? (
              <Box sx={{ width: '100%', p: 4, textAlign: 'center' }}>
                <Typography sx={{ color: 'text.secondary' }}>
                  No products found.
                </Typography>
              </Box>
            ) : (
              products.map((prod) => {
                const primaryImg = prod.images?.[0]?.imageUrl || 'https://via.placeholder.com/200';
                return (
                  <Box
                    key={prod.id}
                    sx={{
                      width: {
                        xs: '100%',
                        sm: 'calc(50% - 16px)',
                        md: 'calc(25% - 16px)',
                      },
                    }}
                  >
                    <Card
                      sx={{ height: '100%', cursor: 'pointer', display: 'flex', flexDirection: 'column', borderRadius: '4px', boxShadow: 'none', border: '1px solid #f0f0f0' }}
                      onClick={() => router.push(`/products/${prod.id}`)}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2, height: '180px', alignItems: 'center' }}>
                        <img
                          src={primaryImg}
                          alt={prod.title}
                          style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                        />
                      </Box>
                      <CardContent sx={{ flexGrow: 1, pt: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', height: '40px', mb: 1 }}>
                          {prod.title}
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 700, color: '#212121' }}>
                          ₹{Number(prod.price).toLocaleString()}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'green', fontWeight: 600 }}>
                          Free delivery
                        </Typography>
                      </CardContent>
                    </Card>
                  </Box>
                );
              })
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default function Home() {
  return (
    <Box>
      <PrimarySearchAppBar />
      <React.Suspense fallback={
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      }>
        <HomeContent />
      </React.Suspense>
    </Box>
  );
}
