<template>
  <view class="container">
    <view class="form-container">
      <!-- 商品图片上传 -->
      <view class="image-upload" @click="chooseImage">
        <image 
          v-if="form.image" 
          :src="displayImageUrl" 
          mode="aspectFill" 
          class="preview-image"
        ></image>
        <view v-else class="upload-placeholder">
          <text class="upload-icon">📷</text>
          <text class="upload-text">点击上传商品图片</text>
        </view>
      </view>

      <!-- 商品信息表单 -->
      <view class="form-group">
        <text class="label">商品名称</text>
        <input 
          class="input" 
          type="text" 
          v-model="form.title"
          placeholder="请输入商品名称"
          placeholder-class="placeholder"
        />
      </view>

      <view class="form-group">
        <text class="label">商品价格</text>
        <input 
          class="input" 
          type="digit" 
          v-model="form.price"
          placeholder="请输入商品价格"
          placeholder-class="placeholder"
        />
      </view>

      <view class="form-group">
        <text class="label">商品描述</text>
        <textarea 
          class="textarea" 
          v-model="form.description"
          placeholder="请详细描述商品的成色、配件等信息"
          placeholder-class="placeholder"
        ></textarea>
      </view>

      <view class="form-group">
        <text class="label">微信号（选填）</text>
        <input 
          class="input" 
          type="text" 
          v-model="form.wechat"
          placeholder="请输入微信号"
          placeholder-class="placeholder"
        />
      </view>

      <view class="form-group">
        <text class="label">QQ号（选填）</text>
        <input 
          class="input" 
          type="text" 
          v-model="form.qq"
          placeholder="请输入QQ号"
          placeholder-class="placeholder"
        />
      </view>

      <!-- 发布按钮 -->
      <button class="submit-btn" @click="handleSubmit">发布商品</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { products } from '@/api'
import { processImageUrl } from '@/utils/request'

const form = ref({
  title: '',
  price: '',
  description: '',
  image: '',
  wechat: '',
  qq: ''
})

// 计算属性：处理图片URL，确保在模板中使用
const displayImageUrl = computed(() => {
  return form.value.image ? processImageUrl(form.value.image) : ''
})

// 选择图片
const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempFilePath = res.tempFilePaths[0]
      
      try {
        uni.showLoading({
          title: '上传中...'
        })
        
        // 上传商品图片
        const uploadRes = await products.uploadImage(tempFilePath)
        
        // 存储原始URL（用于提交到后端）
        form.value.image = uploadRes.data.url
        
        uni.showToast({
          title: '图片上传成功',
          icon: 'success'
        })
      } catch (error) {
        console.error('图片上传失败:', error)
        uni.showToast({
          title: '图片上传失败',
          icon: 'none'
        })
      } finally {
        uni.hideLoading()
      }
    }
  })
}

// 提交表单
const handleSubmit = async () => {
  // 表单验证
  if (!form.value.title || !form.value.price || !form.value.description || !form.value.image) {
    uni.showToast({
      title: '请填写完整商品信息',
      icon: 'none'
    })
    return
  }
  
  // 价格验证
  const price = parseFloat(form.value.price)
  if (isNaN(price) || price <= 0) {
    uni.showToast({
      title: '请输入正确的价格',
      icon: 'none'
    })
    return
  }
  
  try {
    uni.showLoading({
      title: '发布中...'
    })
    
    await products.create({
      ...form.value,
      price: parseFloat(form.value.price).toFixed(2)
    })
    
    uni.showToast({
      title: '发布成功',
      icon: 'success'
    })
    
    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('发布失败:', error)
    uni.showToast({
      title: '发布失败',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #000000;
  padding: 20px;
}

.form-container {
  background: #1C1C1E;
  border-radius: 16px;
  padding: 20px;
}

.image-upload {
  width: 100%;
  height: 200px;
  background: #2C2C2E;
  border-radius: 10px;
  margin-bottom: 20px;
  overflow: hidden;
  cursor: pointer;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.upload-icon {
  font-size: 40px;
  margin-bottom: 10px;
}

.upload-text {
  color: #8E8E93;
  font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
}

.label {
  color: #8E8E93;
  font-size: 14px;
  margin-bottom: 8px;
  display: block;
}

.input {
  width: 100%;
  height: 44px;
  background: #2C2C2E;
  border-radius: 10px;
  padding: 0 15px;
  color: white;
  font-size: 16px;
}

.textarea {
  width: 100%;
  height: 120px;
  background: #2C2C2E;
  border-radius: 10px;
  padding: 15px;
  color: white;
  font-size: 16px;
}

.placeholder {
  color: #8E8E93;
}

.submit-btn {
  width: 100%;
  height: 44px;
  background: #007AFF;
  color: white;
  font-size: 16px;
  font-weight: 500;
  border-radius: 10px;
  margin-top: 30px;
  border: none;
}

.submit-btn:active {
  background: #0056b3;
}
</style>
