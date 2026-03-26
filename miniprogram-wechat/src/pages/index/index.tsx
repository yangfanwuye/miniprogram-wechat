// 首页 - 自选股列表
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useAuthStore } from '../../stores/auth';
import { getWatchlist, addToWatchlist, removeFromWatchlist, WatchlistItem } from '../../services/watchlist';

import './index.scss';

export default function Index() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const sessionToken = useAuthStore(state => state.sessionToken);

  useEffect(() => {
    if (sessionToken) {
      loadWatchlist();
    } else {
      Taro.navigateTo({ url: '/pages/login/index' });
    }
  }, [sessionToken]);

  const loadWatchlist = async () => {
    try {
      setLoading(true);
      Taro.showLoading({ title: '加载中...' });
      const response = await getWatchlist();
      setWatchlist(response.items);
      Taro.hideLoading();
    } catch (error: any) {
      Taro.hideLoading();
      Taro.showToast({ title: error.message || '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStock = () => {
    Taro.showModal({
      title: '添加自选股',
      content: '请输入股票代码',
      editable: true,
      placeholderText: '如: 600519',
      success: async (res) => {
        if (res.confirm && res.content) {
          try {
            Taro.showLoading({ title: '添加中...' });
            await addToWatchlist(res.content.trim().toUpperCase());
            Taro.hideLoading();
            Taro.showToast({ title: '添加成功', icon: 'success' });
            loadWatchlist();
          } catch (error: any) {
            Taro.hideLoading();
            Taro.showToast({ title: error.message || '添加失败', icon: 'none' });
          }
        }
      }
    });
  };

  const handleRemoveStock = (stockCode: string, stockName: string) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除 ${stockName || stockCode} 吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await removeFromWatchlist(stockCode);
            Taro.showToast({ title: '删除成功', icon: 'success' });
            loadWatchlist();
          } catch (error: any) {
            Taro.showToast({ title: error.message || '删除失败', icon: 'none' });
          }
        }
      }
    });
  };

  const handleStockClick = (stockCode: string) => {
    // TODO: 跳转到股票详情页
    Taro.showToast({ title: `查看 ${stockCode} 详情`, icon: 'none' });
  };

  return (
    <View className='index-page'>
      <View className='header'>
        <Text className='title'>自选股</Text>
        <Text className='subtitle'>共 {watchlist.length} 只</Text>
      </View>

      <ScrollView
        className='watchlist'
        scrollY
        refresherEnabled
        refresherTriggered={loading}
        onRefresherRefresh={loadWatchlist}
      >
        {watchlist.length === 0 ? (
          <View className='empty'>
            <Text className='empty-text'>暂无自选股</Text>
            <Text className='empty-hint'>点击上方按钮添加</Text>
          </View>
        ) : (
          watchlist.map((item) => (
            <View
              key={item.id}
              className='stock-card'
              onClick={() => handleStockClick(item.stock_code)}
            >
              <View className='stock-info'>
                <Text className='stock-code'>{item.stock_code}</Text>
                <Text className='stock-name'>{item.stock_name || '未知'}</Text>
                <Text className='stock-market'>{item.market.toUpperCase()}</Text>
              </View>
              <View
                className='remove-btn'
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveStock(item.stock_code, item.stock_name || item.stock_code);
                }}
              >
                <Text>删除</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <View className='add-btn'>
        <Button onClick={handleAddStock}>添加自选股</Button>
      </View>
    </View>
  );
}
