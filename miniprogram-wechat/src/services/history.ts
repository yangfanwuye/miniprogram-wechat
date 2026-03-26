// 分析历史服务
import { request } from './api';

export interface HistoryItem {
  id: number;
  query_id: string;
  stock_code: string;
  stock_name: string | null;
  report_type: string | null;
  sentiment_score: number | null;
  operation_advice: string | null;
  created_at: string;
}

export interface HistoryListResponse {
  total: number;
  page: number;
  limit: number;
  items: HistoryItem[];
}

export interface AnalysisReport {
  stock_code: string;
  stock_name: string;
  query_id: string;
  report_type: string;
  sentiment_score: number;
  operation_advice: string;
  trend_prediction: string;
  analysis_summary: string;
  ideal_buy: number | null;
  secondary_buy: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  news_content: string;
  context_snapshot: any;
  created_at: string;
}

// 获取分析历史列表
export const getHistoryList = async (
  stockCode?: string,
  startDate?: string,
  endDate?: string,
  page = 1,
  limit = 20
): Promise<HistoryListResponse> => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit)
  });

  if (stockCode) params.append('stock_code', stockCode);
  if (startDate) params.append('start_date', startDate);
  if (endDate) params.append('end_date', endDate);

  return request<HistoryListResponse>(`/api/v1/history?${params.toString()}`, 'GET');
};

// 获取分析报告详情
export const getAnalysisReport = async (queryId: string): Promise<AnalysisReport> => {
  return request<AnalysisReport>(`/api/v1/history/${queryId}`, 'GET');
};

// 删除历史记录
export const deleteHistory = async (recordIds: number[]): Promise<{ deleted: number }> => {
  return request('/api/v1/history', 'DELETE', { record_ids: recordIds });
};
