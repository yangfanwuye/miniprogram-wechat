// 登录页面
import React from 'react';
import { View, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAuthStore } from '../../stores/auth';

export default function Login() {
  const login = useAuthStore(state => state.login);

  const handleWechatLogin = async () => {
    try {
      Taro.showLoading({ title: '登录中...' });
      const { code } = await Taro.login();
      const response: any = await Taro.request({
        url: 'http://localhost:8000/api/v1/auth/login',
        method: 'POST',
        data: { login_type: 'wechat', code }
      });
      if (response.data.ok) {
        login(response.data.session_token, response.data.user_info);
        Taro.hideLoading();
        Taro.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(() => Taro.switchTab({ url: '/pages/index/index' }), 1000);
      }
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '登录失败', icon: 'none' });
    }
  };

  return (
    <View className='login-page'>
      <Button onClick={handleWechatLogin}>微信登录</Button>
    </View>
  );
}
