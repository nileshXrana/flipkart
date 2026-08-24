'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Button, Typography, TextField, MenuItem, Stepper, Step, StepLabel, Card, CardContent } from '@mui/material';
import axios from 'axios';

const step1Schema = z.object({
  mobileNumber: z.string().min(10, 'Mobile number must be 10 digits'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const step2Schema = z.object({
  businessName: z.string().min(2, 'Business name is required'),
  gstin: z.string().min(15, 'GSTIN must be 15 characters').max(15),
  pancard: z.string().min(10, 'PAN Card must be 10 characters').max(10),
  businessType: z.enum(['Sole_Proprietorships', 'Partnerships', 'Limited_Liability_Companies', 'Corporations']),
  businessDescription: z.string().optional(),
  businessLogoUrl: z.string().optional(),
});

export default function SellerSignupPage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = React.useState(0);
  const [formData, setFormData] = React.useState<any>({});
  const [apiError, setApiError] = React.useState('');

  const { register: register1, handleSubmit: handleSubmit1, formState: { errors: errors1 } } = useForm({
    resolver: zodResolver(step1Schema),
  });

  const { register: register2, handleSubmit: handleSubmit2, formState: { errors: errors2 } } = useForm({
    resolver: zodResolver(step2Schema),
  });

  const onStep1Submit = (data: any) => {
    setFormData({ ...formData, ...data });
    setActiveStep(1);
  };

  const onStep2Submit = async (data: any) => {
    const finalData = { ...formData, ...data, role: 'vendor' };
    setApiError('');
    try {
      await axios.post('http://localhost:8000/auth/register', finalData);
      router.push('/seller/login');
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f1f3f6', p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Box sx={{ mb: 4, textAlign: 'center', cursor: 'pointer' }} onClick={() => router.push('/')}>
        <Typography variant="h4" sx={{ fontWeight: 700, fontStyle: 'italic', color: '#2874f0' }}>
          Flipkart <span style={{ color: '#ffe500', fontSize: '20px' }}>Seller Hub</span>
        </Typography>
      </Box>

      <Card sx={{ width: '100%', maxWidth: '600px', borderRadius: '4px', boxShadow: '0 2px 4px 0 rgba(0,0,0,0.08)' }}>
        <Box sx={{ p: 3, borderBottom: '1px solid #f0f0f0' }}>
          <Stepper activeStep={activeStep}>
            <Step><StepLabel>Create Account</StepLabel></Step>
            <Step><StepLabel>Business Details</StepLabel></Step>
          </Stepper>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {activeStep === 0 ? (
            <form onSubmit={handleSubmit1(onStep1Submit)}>
              <TextField
                label="Mobile Number"
                fullWidth
                required
                sx={{ mb: 2.5 }}
                {...register1('mobileNumber')}
                error={!!errors1.mobileNumber}
                helperText={errors1.mobileNumber?.message as string}
              />
              <TextField
                label="Email Address"
                fullWidth
                required
                sx={{ mb: 2.5 }}
                {...register1('email')}
                error={!!errors1.email}
                helperText={errors1.email?.message as string}
              />
              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                sx={{ mb: 2.5 }}
                {...register1('password')}
                error={!!errors1.password}
                helperText={errors1.password?.message as string}
              />
              <TextField
                label="Confirm Password"
                type="password"
                fullWidth
                required
                sx={{ mb: 2.5 }}
                {...register1('confirmPassword')}
                error={!!errors1.confirmPassword}
                helperText={errors1.confirmPassword?.message as string}
              />
              <Button type="submit" variant="contained" fullWidth sx={{ backgroundColor: '#2874f0', height: '48px', fontWeight: 600 }}>
                CONTINUE TO STEP 2
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit2(onStep2Submit)}>
              <TextField
                label="Business Name"
                fullWidth
                required
                sx={{ mb: 2.5 }}
                {...register2('businessName')}
                error={!!errors2.businessName}
                helperText={errors2.businessName?.message as string}
              />
              <TextField
                label="GSTIN"
                fullWidth
                required
                placeholder="15-character GSTIN"
                sx={{ mb: 2.5 }}
                {...register2('gstin')}
                error={!!errors2.gstin}
                helperText={errors2.gstin?.message as string}
              />
              <TextField
                label="PAN Card"
                fullWidth
                required
                placeholder="10-character PAN Card"
                sx={{ mb: 2.5 }}
                {...register2('pancard')}
                error={!!errors2.pancard}
                helperText={errors2.pancard?.message as string}
              />
              <TextField
                select
                label="Business Type"
                fullWidth
                required
                defaultValue="Sole_Proprietorships"
                sx={{ mb: 2.5 }}
                {...register2('businessType')}
                error={!!errors2.businessType}
                helperText={errors2.businessType?.message as string}
              >
                <MenuItem value="Sole_Proprietorships">Sole Proprietorships</MenuItem>
                <MenuItem value="Partnerships">Partnerships</MenuItem>
                <MenuItem value="Limited_Liability_Companies">Limited Liability Companies</MenuItem>
                <MenuItem value="Corporations">Corporations</MenuItem>
              </TextField>
              <TextField
                label="Business Description"
                fullWidth
                multiline
                rows={3}
                sx={{ mb: 2.5 }}
                {...register2('businessDescription')}
              />
              <TextField
                label="Business Logo URL (Optional)"
                fullWidth
                sx={{ mb: 2.5 }}
                {...register2('businessLogoUrl')}
              />

              {apiError && (
                <Typography sx={{ color: 'red', mb: 2, fontSize: '14px' }}>{apiError}</Typography>
              )}

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button variant="outlined" fullWidth onClick={() => setActiveStep(0)}>
                  BACK
                </Button>
                <Button type="submit" variant="contained" fullWidth sx={{ backgroundColor: '#fb641b', fontWeight: 600 }}>
                  REGISTER
                </Button>
              </Box>
            </form>
          )}
        </CardContent>
      </Card>
      <Box sx={{ mt: 3 }}>
        <Button onClick={() => router.push('/seller/login')}>Existing Seller? Log in</Button>
      </Box>
    </Box>
  );
}
