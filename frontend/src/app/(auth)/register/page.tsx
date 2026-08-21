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

// types 
import { signupFormData } from '@/features/users/user.type';
import Image from 'next/image';
import { verify } from 'crypto';
import { requestOtp, verifyOtp } from '@/services/auth.service';

const signupSchema = z.object({
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
  otp: z.optional(z.string().length(6, 'OTP must be 6 digits')),
});


export default function SignupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const [showOtpField, setShowOtpField] = useState(false);


  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(signupSchema),

  });

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async (user: signupFormData) => {
    setApiError('');
    try {
      if (user.email && user.otp) {
        const res = await verifyOtp(user.email, user.otp);
        if (res.success) {
          router.push('/');
        }
        setApiError(res.message);

      }
      else if (user.email) {
        const res = await requestOtp(user.email);
        setShowOtpField(true);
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

            <form onSubmit={handleSubmit(onSubmit)}>

              <TextField sx={{ width: '100%' }} id="standard-basic" label="Enter Email" variant="standard" {...register('email')} />
              {errors.email && <Typography sx={{ color: 'red', fontSize: '12px', mt: '4px' }}>{errors.email.message}</Typography>}

              <Typography sx={{ mt: '32px', fontSize: '12px', fontWeight: '400', color: 'rgba(46, 42, 42, 0.51)' }}>
                By continuing, you agree to Flipkart's Terms of Use and Privacy Policy.
              </Typography>

              {showOtpField && (
                <TextField sx={{ width: '100%', mt: '16px' }} id="standard-basic" label="Enter OTP" variant="standard" {...register('otp')} />
              )}
              {errors.otp && <Typography sx={{ color: 'red', fontSize: '12px', mt: '4px' }}>{errors.otp.message}</Typography>}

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


            </form>
          </Box>

        </Box>



      </Box>


    </Box >
  );
}
