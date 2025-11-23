export interface UserInfo {
  id: number;
  username: string;
  avatar: string;
  email: string;
  mobile: string;
  role: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  code: number;
  message: string;
  data: {
    token: string;
    role: string;
    id: number;
    username: string;
    avatar: string;
    email: string;
    mobile: string;
  };
}