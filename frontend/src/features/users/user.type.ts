export interface loginFormData {
  email: string;
  password?: string;
  otp?: string;
}

export interface signupFormData {
  email: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
  mobileNumber?: string;
}

export interface user {
  id: string;
  email: string;
  role: string;
  customerProfile?: any;
  sellerProfile?: any;
}

export interface userState {
  user: user | null;
  loading: boolean;
  error: any | null;
}