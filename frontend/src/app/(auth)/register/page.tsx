'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Button,
  Checkbox,
  Typography,
  OutlinedInput,
  InputAdornment,
  TextField
} from '@mui/material';
import styles from './signup.module.css';

import { useAppDispatch } from '@/store';
import { registerThunk } from '@/features/users/user.action';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

// types 
import { signupFormData } from '@/features/users/user.type';
import Image from 'next/image';

const signupSchema = z.object({
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});


export default function SignupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<signupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: '',
      password: '',
      username: '',
    }
  });

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async (user: signupFormData) => {
    setApiError('');
    try {
      await dispatch(registerThunk(user)).unwrap();
      router.push('/login');
    } catch (err: any) {
      setApiError(err);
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
              Sign up with your mobile number to get started
            </Box>
          </Box>
          <Image
            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
            width={222}
            height={140}
            alt="Picture of the author"
            className={styles.leftImage}
          />
        </Box>
        <Box className={styles.rightSection}>
          <Box sx={{ width: '100%' }}>
            <TextField sx={{ width: '100%' }} id="standard-basic" label="Enter Mobile number" variant="standard" />
            <Typography sx={{ mt: '32px', fontSize: '12px', fontWeight: '400', color: 'rgba(46, 42, 42, 0.51)' }}>
              By continuing, you agree to Flipkart's Terms of Use and Privacy Policy.
            </Typography>
            <Button type="submit" variant="contained" className={styles.submitButton} sx={{
              mt: '16px', width: '100%', textTransform: 'none', fontSize: '16px', fontWeight: '500', backgroundColor: '#fb641b', height: '48px',
              '&:hover': {
                backgroundColor: '#fb641b',
              },
            }} >
              CONTINUE
            </Button>
            <Button type="submit" variant="contained" className={styles.submitButton} sx={{
              mt: '16px', width: '100%', textTransform: 'none', fontSize: '16px', fontWeight: '500', backgroundColor: '#FFFFFF', color: '#2874F0',
              '&:hover': {
                backgroundColor: '#FFFFFF',
              },
            }}
              onClick={() => router.push('/login')}
            >
              Existing User? Log in
            </Button>
          </Box>

        </Box>

            

      </Box>

      {/* <main className={styles.main}>

        <Box className={styles.card}>
          <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            {apiError && (
              <Typography className={styles.errorMessage} style={{ marginBottom: '16px', fontWeight: 600 }}>
                {apiError}
              </Typography>
            )}


            <Box>
              <Box className={styles.inputGroup}>
                <label htmlFor="email" className={styles.label}>
                  Email
                </label>
                <OutlinedInput
                  id="email"
                  type="text"
                  {...register('email')}
                  error={!!errors.email}
                  className={styles.input}
                />
                {errors.email && (
                  <Typography className={styles.errorMessage}>
                    {errors.email.message}
                  </Typography>
                )}
              </Box>

              <Box className={styles.inputGroup}>
                <label htmlFor="username" className={styles.label}>
                  Username
                </label>
                <OutlinedInput
                  id="username"
                  type="text"
                  {...register('username')}
                  error={!!errors.username}
                  className={styles.input}
                />
                {errors.username && (
                  <Typography className={styles.errorMessage}>
                    {errors.username.message}
                  </Typography>
                )}
              </Box>

              <Box className={styles.inputGroup}>
                <label htmlFor="password" className={styles.label}>
                  Password
                </label>
                <OutlinedInput
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  error={!!errors.password}
                  className={styles.input}
                  endAdornment={
                    <InputAdornment position="end">
                      <Button onClick={handleTogglePassword} className={styles.showHideBtn}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </Button>
                    </InputAdornment>
                  }
                />
                {errors.password && (
                  <Typography className={styles.errorMessage}>
                    {errors.password.message}
                  </Typography>
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                className={styles.submitButton}
              >
                Agree & Join
              </Button>

              <Box className={styles.divider}>or</Box>


              <Typography className={styles.signinText}>
                Already A User?{' '}
                <Link href="/login" className={styles.link}>
                  Log In
                </Link>
              </Typography>
            </Box>

          </form>
        </Box>

      </main> */}


    </Box >
  );
}
