// 分析报告详情页面
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { getAnalysisReport, AnalysisReport } from '../../services/history';

import './index.scss';

export default function Report() {
  const router = useRouter();
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [loading, setLoading] = useState(true);

  const queryId = router.params.query_id || '';
  const stockCode = router.params.stock_code || '';

  useEffect(() => {
    if (queryId) {
      loadReport();
    } else {
      Taro.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => Taro.navigateBack(), 1500);
    }
  }, [queryId]);

  const loadReport = async () => {
    try {
      setLoading(true);
      Taro.showLoading({ title: '加载中...' });
      const data = await getAnalysisReport(queryId);
      setReport(data);
      Taro.hideLoading();
    } catch (error: any) {
      Taro.hideLoading();
      Taro.showToast({ title: error.message || '加载失败', icon: 'none' });
      setTimeout(() => Taro.navigateBack(), 1500);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (score: number) => {
    if (score >= 70) return '#52c41a';
    if (score >= 40) return '#faad14';
    return '#ff4d4f';
  };

  const getSentimentText = (score: number) => {
    if (score >= 70) return '积极';
    if (score >= 40) return '中性';
    return '消极';
  };

  if (loading || !report) {
    return (
      <View className='report-page loading'>
        <Text>加载中...</Text>
      </View>
    );
  }

  return (
    <View className='report-page'>
      <ScrollView className='content' scrollY>
        {/* 股票信息头部 */}
        <View className='stock-header'>
          <Text className='stock-code'>{report.stock_code}</Text>
          <Text className='stock-name'>{report.stock_name}</Text>
          <View
            className='sentiment-badge'
            style={{ backgroundColor: getSentimentColor(report.sentiment_score) }}
          >
            <Text>{getSentimentText(report.sentiment_score)}</Text>
            <Text className='score'>{report.sentiment_score}分</Text>
          </View>
        </View>

        {/* 操作建议 */}
        {report.operation_advice && (
          <View className='section'>
            <View className='section-title'>
              <Text>操作建议</Text>
            </View>
            <View className='section-content advice'>
              <Text>{report.operation_advice}</Text>
            </View>
          </View>
        )}

        {/* 趋势预测 */}
        {report.trend_prediction && (
          <View className='section'>
            <View className='section-title'>
              <Text>趋势预测</Text>
            </View>
            <View className='section-content'>
              <Text>{report.trend_prediction}</Text>
            </View>
          </View>
        )}

        {/* 分析摘要 */}
        {report.analysis_summary && (
          <View className='section'>
            <View className='section-title'>
              <Text>分析摘要</Text>
            </View>
            <View className='section-content summary'>
              <Text>{report.analysis_summary}</Text>
            </View>
          </View>
        )}

        {/* 价格参考 */}
        {(report.ideal_buy || report.secondary_buy || report.stop_loss || report.take_profit) && (
          <View className='section'>
            <View className='section-title'>
              <Text>价格参考</Text>
            </View>
            <View className='price-grid'>
              {report.ideal_buy && (
                <View className='price-item'>
                  <Text className='label'>理想买点</Text>
                  <Text className='value buy'>¥{report.ideal_buy}</Text>
                </View>
              )}
              {report.secondary_buy && (
                <View className='price-item'>
                  <Text className='label'>次要买点</Text>
                  <Text className='value buy'>¥{report.secondary_buy}</Text>
                </View>
              )}
              {report.take_profit && (
                <View className='price-item'>
                  <Text className='label'>止盈点</Text>
                  <Text className='value profit'>¥{report.take_profit}</Text>
                </View>
              )}
              {report.stop_loss && (
                <View className='price-item'>
                  <Text className='label'>止损点</Text>
                  <Text className='value loss'>¥{report.stop_loss}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 新闻内容 */}
        {report.news_content && (
          <View className='section'>
            <View className='section-title'>
              <Text>相关新闻</Text>
            </View>
            <View className='section-content news'>
              <Text>{report.news_content}</Text>
            </View>
          </View>
        )}

        {/* 报告元信息 */}
        <View className='report-meta'>
          <Text className='meta-item'>报告类型：{report.report_type}</Text>
          <Text className='meta-item'>分析时间：{report.created_at}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
