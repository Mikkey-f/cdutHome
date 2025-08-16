<template>
  <view class="container">
    <!-- 商品图片区域 -->
    <view class="product-image" :style="{ backgroundImage: `url(${product.image})` }">
      <view class="image-overlay"></view>
    </view>
    
    <!-- 商品信息区域 -->
    <view class="product-info">
      <view class="product-title">{{ product.title }}</view>
      <view class="product-price">¥{{ product.price }}</view>
      <view class="product-description">{{ product.description }}</view>
    </view>
    
    <!-- 联系方式区域 -->
    <view class="contact-section">
      <view class="section-title">联系方式</view>
      
      <!-- 微信联系方式 -->
      <view class="contact-item" v-if="product.seller?.wechat">
        <view class="contact-icon">💬</view>
        <view class="contact-content">
          <view class="contact-label">微信</view>
          <view class="contact-value">{{ product.seller.wechat }}</view>
        </view>
        <button class="copy-btn" @click="copyContact('wechat')">复制</button>
      </view>
      
      <!-- QQ联系方式 -->
      <view class="contact-item" v-if="product.seller?.qq">
        <view class="contact-icon">🐧</view>
        <view class="contact-content">
          <view class="contact-label">QQ</view>
          <view class="contact-value">{{ product.seller.qq }}</view>
        </view>
        <button class="copy-btn" @click="copyContact('qq')">复制</button>
      </view>
      
      <!-- 收藏按钮 -->
      <button 
        class="favorite-btn" 
        :class="{ active: isFavorite }"
        @click="toggleFavorite"
      >
        {{ isFavorite ? '取消收藏' : '收藏商品' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { products, favorites } from '@/api'
import { processImageUrl } from '@/utils/request'

const product = ref({})
const isFavorite = ref(false)

// 复制联系方式
const copyContact = (type) => {
  const text = type === 'wechat' ? product.value.seller.wechat : product.value.seller.qq
  
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.showToast({
        title: '已复制到剪贴板',
        icon: 'success',
        duration: 1500
      })
    }
  })
}

// 切换收藏状态
const toggleFavorite = async () => {
  try {
    if (isFavorite.value) {
      await favorites.remove(product.value.id)
      isFavorite.value = false
      uni.showToast({
        title: '已取消收藏',
        icon: 'success'
      })
    } else {
      await favorites.add(product.value.id)
      isFavorite.value = true
      uni.showToast({
        title: '收藏成功',
        icon: 'success'
      })
    }
  } catch (error) {
    console.error('操作失败:', error)
  }
}

// 页面加载时获取商品数据
onMounted(async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.options
  if (options.id) {
    uni.showLoading({ title: '加载中' })
    try {
      const res = await products.getDetail(options.id)
      product.value = res.data
      
      // 处理图片URL
      if (product.value.image) {
        product.value.image = processImageUrl(product.value.image)
      }
      
      // 处理卖家头像URL
      if (product.value.seller?.avatar) {
        product.value.seller.avatar = processImageUrl(product.value.seller.avatar)
      }
      
      // TODO: Implement checkFavoriteStatus if backend provides /favorites/{productId}/check
    } catch (error) {
      uni.showToast({ title: error.message || '加载失败', icon: 'none' })
    } finally {
      uni.hideLoading()
    }
  }
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #000000;
  color: white;
}

.product-image {
  width: 100%;
  height: 50vh;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.3));
}

.product-info {
  padding: 30px 20px;
}

.product-title {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 15px;
  color: white;
}

.product-price {
  font-size: 36px;
  font-weight: bold;
  color: #e74c3c;
  margin-bottom: 20px;
}

.product-description {
  font-size: 16px;
  line-height: 1.6;
  color: #cccccc;
  margin-bottom: 30px;
}

.contact-section {
  padding: 0 20px 30px 20px;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #007bff;
}

.contact-item {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 15px;
}

.contact-icon {
  font-size: 24px;
  margin-right: 15px;
  width: 40px;
  text-align: center;
}

.contact-content {
  flex: 1;
}

.contact-label {
  font-size: 14px;
  color: #999999;
  margin-bottom: 5px;
}

.contact-value {
  font-size: 18px;
  font-weight: bold;
  color: white;
}

.copy-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
}

.copy-btn:active {
  background: #0056b3;
}

.favorite-btn {
  width: 100%;
  height: 44px;
  background: #2C2C2E;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  margin-top: 20px;
}

.favorite-btn.active {
  background: #e74c3c;
}

@media (max-width: 768px) {
  .product-image {
    height: 40vh;
  }
  
  .product-info {
    padding: 20px 15px;
  }
  
  .product-title {
    font-size: 24px;
  }
  
  .product-price {
    font-size: 32px;
  }
  
  .contact-section {
    padding: 0 15px 20px 15px;
  }
}
</style>