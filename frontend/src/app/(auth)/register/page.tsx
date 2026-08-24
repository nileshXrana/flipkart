'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Button,
  Typography,
  TextField,
} from '@mui/material';
import styles from './signup.module.css';
import { useAppDispatch } from '@/store';
import { registerThunk } from '@/features/users/user.action';
import Image from 'next/image';

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function SignupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: any) => {
    setApiError('');
    try {
      await dispatch(registerThunk({
        email: data.email,
        password: data.password,
        role: 'customer',
      })).unwrap();
      router.push('/login');
    } catch (err: any) {
      setApiError(err || 'Registration failed');
    }
  };

  return (
    <Box className={styles.container}>
      <Box className={styles.formContainer}>
        <Box className={styles.leftSection}>
          <Box>
            <Box sx={{ fontSize: '28px', fontWeight: '500', lineHeight: '38px' }}>
              Looks like you're new here!
            </Box>
            <Box sx={{
              mt: '16px', fontSize: '18px', fontWeight: '400', color: 'rgb(219, 219, 219)', lineHeight: '26px'
            }}>
              Sign up with your email to get started
            </Box>
          </Box>
          <Image
            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
            width={222}
            height={140}
            alt="Flipkart register"
            className={styles.leftImage}
          />
        </Box>
        <Box className={styles.rightSection}>
          <Box sx={{ width: '100%' }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                sx={{ width: '100%', mb: '16px' }}
                label="Enter Email"
                variant="standard"
                {...register('email')}
                error={!!errors.email}
                helperText={errors.email?.message as string}
              />

              <TextField
                sx={{ width: '100%', mb: '16px' }}
                label="Enter Password"
                type="password"
                variant="standard"
                {...register('password')}
                error={!!errors.password}
                helperText={errors.password?.message as string}
              />

              <TextField
                sx={{ width: '100%', mb: '16px' }}
                label="Confirm Password"
                type="password"
                variant="standard"
                {...register('confirmPassword')}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message as string}
              />

              {apiError && (
                <Typography sx={{ color: 'red', fontSize: '14px', mt: '8px', mb: '8px' }}>
                  {apiError}
                </Typography>
              )}

              <Typography sx={{ mt: '16px', fontSize: '12px', fontWeight: '400', color: 'rgba(46, 42, 42, 0.51)' }}>
                By continuing, you agree to Flipkart's Terms of Use and Privacy Policy.
              </Typography>

              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                className={styles.submitButton}
                sx={{
                  mt: '16px', width: '100%', textTransform: 'none', fontSize: '16px', fontWeight: '500', backgroundColor: '#fb641b', height: '48px',
                  '&:hover': {
                    backgroundColor: '#fb641b',
                  },
                }}
              >
                CONTINUE
              </Button>
              <Button
                type="button"
                variant="contained"
                className={styles.submitButton}
                sx={{
                  mt: '16px', width: '100%', textTransform: 'none', fontSize: '16px', fontWeight: '500', backgroundColor: '#FFFFFF', color: '#2874F0',
                  '&:hover': {
                    backgroundColor: '#FFFFFF',
                  },
                }}
                onClick={() => router.push('/login')}
              >
                Existing User? Log in
              </Button>
            </form>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
