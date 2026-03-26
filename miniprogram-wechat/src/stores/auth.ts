// 认证状态管理
import { create } from 'zustand';

interface AuthState {
  sessionToken: string | null;
  user: any | null;
  login: (token: string, user: any) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  sessionToken: null,
  user: null,
  login: (token, user) => {
    Taro.setStorageSync('session_token', token);
    Taro.setStorageSync('user_info', user);
    set({ sessionToken: token, user, isAuthenticated: true });
  },
  logout: () => {
    Taro.removeStorageSync('session_token');
    Taro.removeStorageSync('user_info');
    set({ sessionToken: null, user: null, isAuthenticated: false });
  }
}));
