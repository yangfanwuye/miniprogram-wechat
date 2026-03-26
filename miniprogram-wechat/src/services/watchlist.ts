// 自选股服务
import { request } from './api';

export interface WatchlistItem {
  id: number;
  user_id: string;
  stock_code: string;
  stock_name: string | null;
  market: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface WatchlistResponse {
  items: WatchlistItem[];
  total: number;
}

// 获取自选列表
export const getWatchlist = async (market?: string): Promise<WatchlistResponse> => {
  const params = market ? `?market=${market}` : '';
  return request<WatchlistResponse>(`/api/v1/watchlist${params}`, 'GET');
};

// 添加自选股
export const addToWatchlist = async (stockCode: string, stockName?: string, market = 'cn'): Promise<WatchlistItem> => {
  return request<WatchlistItem>('/api/v1/watchlist', 'POST', {
    stock_code: stockCode,
    stock_name: stockName,
    market
  });
};

// 删除自选股
export const removeFromWatchlist = async (stockCode: string): Promise<{ deleted: number }> => {
  return request(`/api/v1/watchlist/${stockCode}`, 'DELETE');
};

// 更新自选股
export const updateWatchlistItem = async (
  stockCode: string,
  stockName?: string,
  sortOrder?: number
): Promise<WatchlistItem> => {
  return request<WatchlistItem>(`/api/v1/watchlist/${stockCode}`, 'PUT', {
    stock_name: stockName,
    sort_order: sortOrder
  });
};
