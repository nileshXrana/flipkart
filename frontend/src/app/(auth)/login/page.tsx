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
  Typography,
  OutlinedInput,
  InputAdornment,
  IconButton,
  TextField,
  List,
  ListItem
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import styles from './login.module.css';

import { useAppDispatch } from '@/store';
import { loginThunk } from '@/features/users/user.action';

// types
import { loginFormData } from '@/features/users/user.type';
import Image from 'next/image';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});


export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<loginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    }
  });

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async (data: loginFormData) => {
    setApiError('');
    try {
      const loggedInUser = await dispatch(loginThunk(data)).unwrap();
      if (loggedInUser.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setApiError(err);
    }
  };

  return (
    <Box className={styles.container}>

      <Box className={styles.formContainer}>

        <Box className={styles.leftSection}>
          <Box>
            <Box sx={{ fontSize: '28px', fontWeight: '500' }}>
              Login
            </Box>
            <Box sx={{
              mt: '22px', lineHeight: '1.5', fontSize: '18px', fontWeight: '400', color: 'rgb(219, 219, 219)'
            }}>
              Get access to your Orders, Wishlist and Recommendations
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
            <TextField sx={{ width: '100%' }} id="standard-basic" label="Enter Email/Mobile number" variant="standard" />
            <Typography sx={{ mt: '32px', fontSize: '12px', fontWeight: '400', color: 'rgba(46, 42, 42, 0.51)' }}>
              By continuing, you agree to Flipkart's Terms of Use and Privacy Policy.
            </Typography>
            <Button type="submit" variant="contained" className={styles.submitButton} sx={{
              mt: '16px', width: '100%', textTransform: 'none', fontSize: '16px', fontWeight: '600', backgroundColor: '#fb641b', height: '48px',
              '&:hover': {
                backgroundColor: '#fb641b',
              },
            }}>
              Request OTP
            </Button>
          </Box>
          <Box>
            <Link href="/register" className={styles.link}>
              New to Flipkart? Create an account
            </Link>
          </Box>
        </Box>
      </Box>

      {/* <Box className={styles.footer} sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 2fr 2fr', gap: '160px' }}>
        <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column', gap: '8px' }}>
          <Typography className={styles.footerHead}>ABOUT</Typography>
          <List sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Contact Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                About Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Careers
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Flipkart Stories
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Press
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Corporate Information
              </Link>
            </ListItem>
          </List>
        </Box>
        <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column', gap: '8px' }}>
          <Typography className={styles.footerHead}>GROUP COMPANIES</Typography>
          <List sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Contact Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                About Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Careers
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Flipkart Stories
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Press
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Corporate Information
              </Link>
            </ListItem>
          </List>

        </Box>
        <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column', gap: '8px' }}>
          <Typography className={styles.footerHead}>HELP</Typography>
          <List sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Contact Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                About Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Careers
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Flipkart Stories
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Press
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Corporate Information
              </Link>
            </ListItem>
          </List>

        </Box>
        <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column', gap: '8px' }}>
          <Typography className={styles.footerHead}>CONSUMER POLICY</Typography>
          <List sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Contact Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                About Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Careers
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Flipkart Stories
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Press
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Corporate Information
              </Link>
            </ListItem>
          </List>
        </Box>
        <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column', gap: '8px', paddingLeft: '24px', borderLeft: '1px solid rgba(255, 255, 255, 0.2)' }}>
          <Typography className={styles.footerHead}>Mail Us:</Typography>
          <List sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Contact Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                About Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Careers
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Flipkart Stories
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Press
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Corporate Information
              </Link>
            </ListItem>
          </List>
        </Box>
        <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column', gap: '8px' }}>
          <Typography className={styles.footerHead}>Registered Office Address:</Typography>
          <List sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Contact Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                About Us
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Careers
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Flipkart Stories
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Press
              </Link>
            </ListItem>
            <ListItem sx={{ padding: 0 }}>
              <Link href="" className={styles.footerLink}>
                Corporate Information
              </Link>
            </ListItem>
          </List>
        </Box>

      </Box> */}


      {/* <main className={styles.main}>
        <Box className={styles.card}>
          <Typography component="h1" className={styles.title}>
            Sign in
          </Typography>
          <Typography className={styles.subtitle}>
            New to App?{' '}
            <Link href="/register" className={styles.link}>
              Register now
            </Link>
          </Typography>



          <Box className={styles.divider}>or</Box>

          <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            {apiError && (
              <Typography className={styles.errorMessage} style={{ marginBottom: '16px', fontWeight: 600 }}>
                {apiError}
              </Typography>
            )}

            <Box className={styles.inputGroup}>
              <label htmlFor="email" className={styles.label}>
                Email or username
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
                    <IconButton onClick={handleTogglePassword} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                }
              />
              {errors.password && (
                <Typography className={styles.errorMessage}>
                  {errors.password.message}
                </Typography>
              )}
            </Box>


            <Button type="submit" variant="contained" className={styles.submitButton}>
              Sign in
            </Button>
          </form>
        </Box>
      </main> */}


    </Box>
  );
}
