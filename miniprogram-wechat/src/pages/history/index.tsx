// 分析历史列表页面
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { getHistoryList, deleteHistory, HistoryItem } from '../../services/history';

import './index.scss';

export default function History() {
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    loadHistory(true);
  }, []);

  const loadHistory = async (reset = false) => {
    if (loading) return;

    try {
      setLoading(true);
      const currentPage = reset ? 1 : page;
      const response = await getHistoryList(undefined, undefined, undefined, currentPage, 20);

      if (reset) {
        setHistoryList(response.items);
      } else {
        setHistoryList(prev => [...prev, ...response.items]);
      }

      setHasMore(response.items.length === 20);
      if (!reset) setPage(currentPage + 1);
    } catch (error: any) {
      Taro.showToast({ title: error.message || '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      loadHistory();
    }
  };

  const handleSelectItem = (id: number) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) {
      Taro.showToast({ title: '请先选择要删除的记录', icon: 'none' });
      return;
    }

    Taro.showModal({
      title: '确认删除',
      content: `确定要删除选中的 ${selectedIds.length} 条记录吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteHistory(selectedIds);
            Taro.showToast({ title: '删除成功', icon: 'success' });
            setSelectedIds([]);
            setPage(1);
            loadHistory(true);
          } catch (error: any) {
            Taro.showToast({ title: error.message || '删除失败', icon: 'none' });
          }
        }
      }
    });
  };

  const goToDetail = (queryId: string, stockCode: string) => {
    Taro.navigateTo({
      url: `/pages/report/index?query_id=${queryId}&stock_code=${stockCode}`
    });
  };

  const getSentimentColor = (score: number | null) => {
    if (score === null) return '#999';
    if (score >= 70) return '#52c41a';
    if (score >= 40) return '#faad14';
    return '#ff4d4f';
  };

  const getSentimentText = (score: number | null) => {
    if (score === null) return '未知';
    if (score >= 70) return '积极';
    if (score >= 40) return '中性';
    return '消极';
  };

  return (
    <View className='history-page'>
      <View className='header'>
        <Text className='title'>分析历史</Text>
        {selectedIds.length > 0 && (
          <Button className='delete-btn' onClick={handleDeleteSelected}>
            删除 ({selectedIds.length})
          </Button>
        )}
      </View>

      <ScrollView
        className='history-list'
        scrollY
        onScrollToLower={handleLoadMore}
      >
        {historyList.length === 0 ? (
          <View className='empty'>
            <Text className='empty-text'>暂无分析记录</Text>
          </View>
        ) : (
          historyList.map((item) => (
            <View
              key={item.id}
              className={`history-card ${selectedIds.includes(item.id || 0) ? 'selected' : ''}`}
            >
              <View
                className='card-main'
                onClick={() => goToDetail(item.query_id, item.stock_code)}
              >
                <View className='card-header'>
                  <View className='stock-info'>
                    <Text className='stock-code'>{item.stock_code}</Text>
                    <Text className='stock-name'>{item.stock_name || '未知'}</Text>
                  </View>
                  <View
                    className='sentiment-badge'
                    style={{ backgroundColor: getSentimentColor(item.sentiment_score) }}
                  >
                    <Text>{getSentimentText(item.sentiment_score)}</Text>
                  </View>
                </View>

                {item.operation_advice && (
                  <View className='advice'>
                    <Text className='advice-label'>建议：</Text>
                    <Text className='advice-text'>{item.operation_advice}</Text>
                  </View>
                )}

                <View className='card-footer'>
                  <Text className='time'>{item.created_at}</Text>
                  <Text className='type'>{item.report_type || '综合分析'}</Text>
                </View>
              </View>

              <View
                className='select-area'
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectItem(item.id || 0);
                }}
              >
                <View className={`checkbox ${selectedIds.includes(item.id || 0) ? 'checked' : ''}`}>
                  {selectedIds.includes(item.id || 0) && <Text>✓</Text>}
                </View>
              </View>
            </View>
          ))
        )}

        {hasMore && historyList.length > 0 && (
          <View className='load-more'>
            <Text>{loading ? '加载中...' : '上拉加载更多'}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
