<template>
  <view class="container">
    <view class="form-container">
      <!-- 头像编辑 -->
      <view class="avatar-section">
        <image 
          class="avatar" 
          :src="userInfo.avatar || '/static/images/default-avatar.png'" 
          mode="aspectFill"
          @click="chooseImage"
        ></image>
        <button class="edit-avatar-btn" @click="chooseImage">更换头像</button>
      </view>

      <!-- 用户信息表单 -->
      <view class="form-group">
        <text class="label">用户名</text>
        <input 
          class="input" 
          type="text" 
          v-model="userInfo.username"
          placeholder="请输入用户名"
          placeholder-class="placeholder"
        />
      </view>

      <view class="form-group">
        <text class="label">原密码</text>
        <input 
          class="input" 
          type="password" 
          v-model="passwordForm.oldPassword"
          placeholder="请输入原密码"
          placeholder-class="placeholder"
        />
      </view>

      <view class="form-group">
        <text class="label">新密码</text>
        <input 
          class="input" 
          type="password" 
          v-model="passwordForm.newPassword"
          placeholder="请输入新密码"
          placeholder-class="placeholder"
        />
      </view>

      <view class="form-group">
        <text class="label">确认密码</text>
        <input 
          class="input" 
          type="password" 
          v-model="passwordForm.confirmPassword"
          placeholder="请再次输入新密码"
          placeholder-class="placeholder"
        />
      </view>

      <!-- 保存按钮 -->
      <button class="submit-btn" @click="handleSubmit">保存修改</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { user } from '@/api'
import { processImageUrl } from '@/utils/request'

const userInfo = ref({
  username: '',
  avatar: ''
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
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
        
        // 上传头像
        const uploadRes = await user.uploadAvatar(tempFilePath)
        
        // 更新用户信息
        const updateRes = await user.updateProfile({
          avatar: uploadRes.data.url
        })
        
        // 更新本地显示
        userInfo.value.avatar = processImageUrl(uploadRes.data.url)
        // 更新本地存储的用户信息
        const storedUserInfo = uni.getStorageSync('userInfo')
        uni.setStorageSync('userInfo', {
          ...storedUserInfo,
          avatar: uploadRes.data.url  // 存储原始URL，显示时再处理
        })
        
        uni.showToast({
          title: '头像更新成功',
          icon: 'success'
        })
      } catch (error) {
        console.error('头像上传失败:', error)
        uni.showToast({
          title: '头像上传失败',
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
  try {
    uni.showLoading({
      title: '保存中...'
    })
    
    // 更新用户信息
    if (userInfo.value.username) {
      await user.updateProfile({
        username: userInfo.value.username
      })
      
      // 更新本地存储的用户信息
      const storedUserInfo = uni.getStorageSync('userInfo')
      uni.setStorageSync('userInfo', {
        ...storedUserInfo,
        username: userInfo.value.username
      })
    }
    
    // 修改密码
    if (passwordForm.value.oldPassword && passwordForm.value.newPassword) {
      if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
        uni.showToast({
          title: '两次密码输入不一致',
          icon: 'none'
        })
        return
      }
      
      if (passwordForm.value.newPassword.length < 6 || passwordForm.value.newPassword.length > 20) {
        uni.showToast({
          title: '密码长度应为6-20个字符',
          icon: 'none'
        })
        return
      }
      
      await user.changePassword({
        oldPassword: passwordForm.value.oldPassword,
        newPassword: passwordForm.value.newPassword
      })
    }
    
    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
    
    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    uni.hideLoading()
  }
}

// 页面加载时获取用户信息
onMounted(async () => {
  try {
    const res = await user.getProfile()
    userInfo.value = res.data
    
    // 处理用户头像URL
    if (userInfo.value.avatar) {
      userInfo.value.avatar = processImageUrl(userInfo.value.avatar)
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
})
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

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50px;
  margin-bottom: 15px;
  background: #2C2C2E;
}

.edit-avatar-btn {
  background: #2C2C2E;
  color: #007AFF;
  font-size: 14px;
  padding: 8px 20px;
  border-radius: 20px;
  border: none;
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