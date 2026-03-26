// API 客户端
import Taro from '@tarojs/taro';

const BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const request = async <T = any>(url: string, method: 'GET' | 'POST' = 'GET', data?: any): Promise<T> => {
  const sessionToken = Taro.getStorageSync('session_token') || '';
  const response = await Taro.request({
    url: `${BASE_URL}${url}`, method, data,
    header: { 'Content-Type': 'application/json', 'X-Session-Token': sessionToken }
  });
  if (response.statusCode >= 400) throw new Error(response.data?.message || '请求失败');
  return response.data as T;
};
