<template>
  <view class="container">
    <!-- 商品展示区域 -->
    <view class="content-area" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
      <view 
        v-if="productList && productList.length > 0"
        v-for="(product, index) in productList" 
        :key="product.id"
        class="product-card"
        :style="{ transform: `translateY(${(index - currentIndex) * 100}%)` }"
        @click="showProductDetail(product.id)"
      >
        <view class="product-image" :style="{ backgroundImage: `url(${product.image})` }">
          <view class="product-overlay">
            <view class="product-title">{{ product.title }}</view>
            <view class="product-price">¥{{ product.price }}</view>
          </view>
        </view>
      </view>
      
      <!-- 加载提示 -->
      <view v-if="loading" class="loading-state">
        <text>加载中...</text>
      </view>
      
      <!-- 空状态 -->
      <view v-if="!loading && (!productList || productList.length === 0)" class="empty-state">
        <text>暂无商品</text>
      </view>
    </view>
    
    <!-- 自定义底部导航 -->
    <view class="bottom-nav">
      <view class="nav-item active" @click="switchTab('index')">
        <view class="nav-icon">🛍️</view>
        <view class="nav-text">看二手</view>
      </view>
      <view class="nav-item" @click="switchTab('publish')">
        <view class="plus-btn">+</view>
      </view>
      <view class="nav-item" @click="switchTab('my')">
        <view class="nav-icon">👤</view>
        <view class="nav-text">我</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { products } from '@/api'
import { processImageUrl } from '@/utils/request'

const currentIndex = ref(0)
const isAnimating = ref(false)
const startY = ref(0)
const currentY = ref(0)
const loading = ref(false)

// 商品数据
const productList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)

// 加载商品数据
const loadProducts = async () => {
  if (loading.value || !hasMore.value) return
  
  try {
    loading.value = true
    
    const res = await products.getList({
      page: currentPage.value,
      pageSize: pageSize.value
    })
    
    if (currentPage.value === 1) {
      productList.value = res.data?.content || []
    } else {
      productList.value.push(...(res.data?.content || []))
    }
    
    // 处理图片URL，拼接完整的访问地址
    productList.value.forEach(product => {
      if (product.image) {
        product.image = processImageUrl(product.image)
      }
    })
    
    hasMore.value = productList.value.length < (res.data?.totalElements || 0)
    if (hasMore.value) {
      currentPage.value++
    }
    
  } catch (error) {
    console.error('加载商品列表失败:', error)
    // 确保出错时也设置为空数组
    if (currentPage.value === 1) {
      productList.value = []
    }
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

// 触摸开始
const onTouchStart = (e) => {
  if (isAnimating.value) return
  startY.value = e.touches[0].clientY
  currentY.value = startY.value
}

// 触摸移动
const onTouchMove = (e) => {
  if (isAnimating.value) return
  
  currentY.value = e.touches[0].clientY
  const diff = currentY.value - startY.value
  
  // 实时跟随手指移动效果
  const productCards = document.querySelectorAll('.product-card')
  productCards.forEach((card, index) => {
    const offset = (index - currentIndex.value) * 100 + (diff / window.innerHeight) * 100
    card.style.transform = `translateY(${offset}%)`
  })
}

// 触摸结束
const onTouchEnd = (e) => {
  const endY = e.changedTouches[0].clientY
  const diff = startY.value - endY
  
  // 添加安全检查
  if (!productList.value || productList.value.length === 0) {
    return
  }
  
  if (Math.abs(diff) > 50) {
    if (diff > 0 && currentIndex.value < productList.value.length - 1) {
      currentIndex.value++
    } else if (diff < 0 && currentIndex.value > 0) {
      currentIndex.value--
    }
    
    // 如果滑到最后一个商品，加载更多
    if (currentIndex.value === productList.value.length - 1) {
      loadProducts()
    }
  }
  
  animateCards()
}

// 动画切换卡片
const animateCards = () => {
  isAnimating.value = true
  
  setTimeout(() => {
    isAnimating.value = false
  }, 300)
}

// 显示商品详情
const showProductDetail = (id) => {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${id}`
  })
}

// 切换标签页
const switchTab = (tab) => {
  switch (tab) {
    case 'publish':
      uni.navigateTo({
        url: '/pages/publish/publish'
      })
      break
    case 'my':
      uni.navigateTo({
        url: '/pages/my/my'
      })
      break
    default:
      // 已经在首页
      break
  }
}

// 页面加载时初始化
onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.container {
  width: 100%;
  height: 100vh;
  background: #000000;
  position: relative;
  overflow: hidden;
}

.content-area {
  width: 100%;
  height: calc(100% - 50px); /* 调整为导航栏的实际高度 */
  position: relative;
  overflow: hidden;
}

.product-card {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.product-image {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.product-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
}

.product-title {
  font-size: 28px;
  font-weight: bold;
  color: white;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.product-price {
  font-size: 36px;
  font-weight: bold;
  color: #e74c3c;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.loading-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #8E8E93;
  font-size: 14px;
}

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #8E8E93;
  font-size: 14px;
  text-align: center;
}

/* 底部导航 */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50px;
  background: #000000;
  display: flex;
  align-items: center;
  justify-content: space-around;
  border-top: 1px solid #333333;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.nav-icon {
  font-size: 20px;
  color: #ffffff;
}

.nav-text {
  font-size: 12px;
  color: #ffffff;
  margin-top: 2px;
}

.nav-item.active .nav-icon,
.nav-item.active .nav-text {
  color: #007bff;
}

.plus-btn {
  width: 36px;
  height: 36px;
  background: #007bff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  margin-top: -10px;
}
</style>