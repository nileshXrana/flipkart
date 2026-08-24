'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Typography, TextField, Card, CardContent } from '@mui/material';
import { useAppDispatch } from '@/store';
import { loginThunk } from '@/features/users/user.action';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function SellerLoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: any) => {
    setApiError('');
    try {
      const result = await dispatch(loginThunk({ email: data.email, password: data.password })).unwrap();
      const actualUser = result?.user || result;
      if (actualUser) {
        router.push('/seller/dashboard');
      }
    } catch (err: any) {
      setApiError(err || 'Invalid credentials');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f1f3f6', p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Box sx={{ mb: 4, textAlign: 'center', cursor: 'pointer' }} onClick={() => router.push('/')}>
        <Typography variant="h4" sx={{ fontWeight: 700, fontStyle: 'italic', color: '#2874f0' }}>
          Flipkart <span style={{ color: '#ffe500', fontSize: '20px' }}>Seller Hub</span>
        </Typography>
      </Box>

      <Card sx={{ width: '100%', maxWidth: '450px', borderRadius: '4px', boxShadow: '0 2px 4px 0 rgba(0,0,0,0.08)' }}>
        <Box sx={{ p: 3, borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Seller Login</Typography>
        </Box>
        <CardContent sx={{ p: 4 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              label="Email Address"
              fullWidth
              required
              sx={{ mb: 2.5 }}
              {...register('email')}
              error={!!errors.email}
              helperText={errors.email?.message as string}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              sx={{ mb: 2.5 }}
              {...register('password')}
              error={!!errors.password}
              helperText={errors.password?.message as string}
            />

            {apiError && (
              <Typography sx={{ color: 'red', mb: 2, fontSize: '14px' }}>{apiError}</Typography>
            )}

            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              fullWidth
              sx={{ backgroundColor: '#2874f0', height: '48px', fontWeight: 600 }}
            >
              LOGIN
            </Button>
          </form>
        </CardContent>
      </Card>
      <Box sx={{ mt: 3 }}>
        <Button onClick={() => router.push('/seller/signup')}>New Seller? Create an account</Button>
      </Box>
    </Box>
  );
}
