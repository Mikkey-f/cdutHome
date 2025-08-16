<template>
  <view class="container">
    <!-- 用户信息区域 -->
    <view class="user-section">
      <view class="user-info" @click="navigateToEdit">
        <image 
          class="avatar" 
          :src="userInfo.avatar || '/static/images/default-avatar.png'" 
          mode="aspectFill"
        ></image>
        <view class="username">
          <text class="name">{{ userInfo.username || '点击修改资料' }}</text>
        </view>
      </view>
    </view>

    <!-- Join Us 按钮 -->
    <view class="welcome-section" @tap="navigateToJoin">
      <text class="welcome-text">🤝 🌟 Join Us</text>
    </view>

    <!-- 内容标签页 -->
    <view class="tab-section">
      <view class="tab-header">
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'works' }"
          @click="switchTab('works')"
        >
          <text>我的二手商品</text>
        </view>
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'liked' }"
          @click="switchTab('liked')"
        >
          喜欢
        </view>
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'collected' }"
          @click="switchTab('collected')"
        >
          收藏
        </view>
      </view>

      <!-- 内容区域 -->
      <view class="content-area">
        <!-- 商品列表 -->
        <view v-if="currentTab === 'works'" class="product-list">
          <view v-if="loading" class="loading-state">
            <text>加载中...</text>
          </view>
          <view v-else-if="!myProducts || myProducts.length === 0" class="empty-state">
            <text>暂无发布的商品</text>
          </view>
          <view 
            v-else
            v-for="product in myProducts" 
            :key="product.id" 
            class="product-item"
            @click="showProductDetail(product.id)"
          >
            <image :src="product.image" mode="aspectFill" class="product-image"></image>
            <view class="product-info">
              <text class="product-title">{{ product.title }}</text>
              <text class="product-price">¥{{ product.price }}</text>
            </view>
          </view>
        </view>

        <!-- 收藏列表 -->
        <view v-if="currentTab === 'collected'" class="product-list">
          <view v-if="loading" class="loading-state">
            <text>加载中...</text>
          </view>
          <view v-else-if="!favoriteProducts || favoriteProducts.length === 0" class="empty-state">
            <text>暂无收藏的商品</text>
          </view>
          <view 
            v-else
            v-for="product in favoriteProducts" 
            :key="product.id" 
            class="product-item"
            @click="showProductDetail(product.id)"
          >
            <image :src="product.image" mode="aspectFill" class="product-image"></image>
            <view class="product-info">
              <text class="product-title">{{ product.title }}</text>
              <text class="product-price">¥{{ product.price }}</text>
            </view>
          </view>
        </view>

        <!-- 喜欢列表（暂未实现） -->
        <view v-if="currentTab === 'liked'" class="empty-state">
          <text>暂无喜欢的商品</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { user, products, favorites } from '@/api'
import { processImageUrl } from '@/utils/request'

const currentTab = ref('works')
const loading = ref(false)
const userInfo = ref({})
const myProducts = ref([])
const favoriteProducts = ref([])

// 切换标签
const switchTab = (tab) => {
  currentTab.value = tab
  loadData()
}

// 加载数据
const loadData = async () => {
  if (loading.value) return
  
  try {
    loading.value = true
    
    if (currentTab.value === 'works') {
      const res = await products.getMyList({
        page: 1,
        pageSize: 50
      })
      myProducts.value = res.data?.content || []
      
      // 处理图片URL
      myProducts.value.forEach(product => {
        if (product.image) {
          product.image = processImageUrl(product.image)
        }
      })
    } else if (currentTab.value === 'collected') {
      const res = await favorites.getList({
        page: 1,
        pageSize: 50
      })
      favoriteProducts.value = res.data?.content || []
      
      // 处理图片URL
      favoriteProducts.value.forEach(product => {
        if (product.image) {
          product.image = processImageUrl(product.image)
        }
      })
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    // 确保出错时也设置为空数组
    if (currentTab.value === 'works') {
      myProducts.value = []
    } else if (currentTab.value === 'collected') {
      favoriteProducts.value = []
    }
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

// 跳转到编辑页面
const navigateToEdit = () => {
  uni.navigateTo({
    url: '/pages/user-edit/user-edit'
  })
}

// 跳转到加入我们页面
const navigateToJoin = () => {
  uni.navigateTo({
    url: '/pages/join/join'
  })
}

// 显示商品详情
const showProductDetail = (id) => {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${id}`
  })
}

// 监听标签切换
watch(currentTab, () => {
  loadData()
})

// 页面加载
onMounted(async () => {
  try {
    // 获取用户信息
    const userRes = await user.getProfile()
    userInfo.value = userRes.data
    
    // 处理用户头像URL
    if (userInfo.value.avatar) {
      userInfo.value.avatar = processImageUrl(userInfo.value.avatar)
    }
    
    // 加载数据
    loadData()
  } catch (error) {
    console.error('初始化失败:', error)
  }
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #000000;
  padding: 20px;
}

.user-section {
  background: #1C1C1E;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 15px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background: #2C2C2E;
  margin-right: 15px;
}

.username {
  flex: 1;
}

.name {
  color: #8E8E93;
  font-size: 16px;
}

.welcome-section {
  background: #1C1C1E;
  border-radius: 16px;
  padding: 15px;
  margin-bottom: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.welcome-section:active {
  background: #2C2C2E;
  transform: scale(0.98);
}

.welcome-text {
  color: #007AFF;
  font-size: 16px;
  text-align: center;
  font-weight: 500;
}

.tab-section {
  background: #1C1C1E;
  border-radius: 16px;
  overflow: hidden;
}

.tab-header {
  display: flex;
  border-bottom: 1px solid #2C2C2E;
}

.tab-item {
  flex: 1;
  padding: 15px;
  text-align: center;
  color: #8E8E93;
  font-size: 15px;
  position: relative;
}

.tab-item.active {
  color: #007AFF;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background: #007AFF;
}

.content-area {
  min-height: 300px;
  padding: 15px;
  position: relative;
}

.loading-state,
.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #8E8E93;
  font-size: 14px;
  text-align: center;
  width: 100%;
}

.product-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  min-height: 300px;
  position: relative;
}

.product-item {
  background: #2C2C2E;
  border-radius: 12px;
  overflow: hidden;
}

.product-image {
  width: 100%;
  height: 150px;
  background: #3C3C3E;
}

.product-info {
  padding: 10px;
}

.product-title {
  color: white;
  font-size: 14px;
  margin-bottom: 5px;
}

.product-price {
  color: #e74c3c;
  font-size: 16px;
  font-weight: bold;
}

@media (max-width: 768px) {
  .container {
    padding: 15px;
  }
  
  .product-list {
    gap: 10px;
  }
  
  .product-image {
    height: 120px;
  }
}
</style>