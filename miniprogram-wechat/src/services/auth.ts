// 认证服务
import { request } from './api';

export const authService = {
  async wechatLogin(code: string) {
    return request('/api/v1/auth/login', 'POST', {
      login_type: 'wechat',
      code: code
    });
  },
  logout() {
    Taro.removeStorageSync('session_token');
    Taro.removeStorageSync('user_info');
  }
};
