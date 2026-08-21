export interface loginFormData {
    email: string;
    otp?: string;
}

export interface signupFormData {
    email: string;
    otp?: string;
}

export interface user {
    uuid: string;
    email: string;
    username: string;
    password: string;
    role: string;
}

export interface userState {
    user: user | null;
    loading: boolean;
    error: any | null;
}