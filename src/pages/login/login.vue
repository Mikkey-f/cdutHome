<template>
  <view class="container">
    <!-- Logo区域 -->
    <view class="logo-section">
      <image class="logo" src="/static/images/logo.png" mode="aspectFit"></image>
      <text class="title">二手交易平台</text>
      <text class="subtitle">让闲置物品流转起来</text>
    </view>

    <!-- 表单区域 -->
    <view class="form-container">
      <!-- 登录/注册切换 -->
      <view class="tab-container">
        <view 
          class="tab-item" 
          :class="{ active: activeTab === 'login' }"
          @tap="switchTab('login')"
        >
          <text>登录</text>
        </view>
        <view 
          class="tab-item" 
          :class="{ active: activeTab === 'register' }"
          @tap="switchTab('register')"
        >
          <text>注册</text>
        </view>
      </view>

      <!-- 登录表单 -->
      <view v-if="activeTab === 'login'" class="form">
        <view class="input-box">
          <text class="icon">👤</text>
          <input 
            class="input" 
            type="text" 
            v-model="loginForm.username"
            placeholder="用户名/手机号"
            placeholder-class="placeholder"
          />
        </view>

        <view class="input-box">
          <text class="icon">🔒</text>
          <input 
            class="input" 
            type="password" 
            v-model="loginForm.password"
            placeholder="密码"
            placeholder-class="placeholder"
          />
        </view>

        <view class="options">
          <label class="remember-me">
            <checkbox 
              :checked="rememberMe" 
              @tap="toggleRememberMe"
              color="#007AFF"
            />
            <text>记住我</text>
          </label>
          <text class="forgot-password" @tap="handleForgotPassword">忘记密码?</text>
        </view>

        <button class="submit-btn" @tap="handleLogin">登录</button>

        <!-- 其他登录方式 -->
        <view class="other-login">
          <text class="divider">其他登录方式</text>
          <view class="social-icons">
            <view class="social-icon wechat">
              <text class="icon">💚</text>
              <text>微信</text>
            </view>
            <view class="social-icon qq">
              <text class="icon">💙</text>
              <text>QQ</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 注册表单 -->
      <view v-else class="form">
        <view class="input-box">
          <text class="icon">👤</text>
          <input 
            class="input" 
            type="text" 
            v-model="registerForm.username"
            placeholder="请输入用户名（3-20个字符）"
            placeholder-class="placeholder"
          />
        </view>

        <view class="input-box">
          <text class="icon">🔒</text>
          <input 
            class="input" 
            type="password" 
            v-model="registerForm.password"
            placeholder="请输入密码（6-20个字符）"
            placeholder-class="placeholder"
          />
        </view>

        <view class="input-box">
          <text class="icon">🔒</text>
          <input 
            class="input" 
            type="password" 
            v-model="registerForm.confirmPassword"
            placeholder="请确认密码"
            placeholder-class="placeholder"
          />
        </view>

        <button class="submit-btn" @tap="handleRegister">注册</button>
      </view>
    </view>

    <!-- 用户协议 -->
    <view class="agreement">
      <text>登录/注册即表示同意</text>
      <text class="link" @tap="openUserAgreement">用户协议</text>
      <text>和</text>
      <text class="link" @tap="openPrivacyPolicy">隐私政策</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const activeTab = ref('login')
const rememberMe = ref(false)

const loginForm = ref({
  username: '',
  password: ''
})

const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: ''
})

// 切换标签
const switchTab = (tab) => {
  activeTab.value = tab
}

// 切换记住我
const toggleRememberMe = () => {
  rememberMe.value = !rememberMe.value
}

// 处理登录
const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  try {
    uni.showLoading({
      title: '登录中...'
    })

    const res = await request.post('/auth/login', {
      username: loginForm.value.username,
      password: loginForm.value.password
    })

    if (res.code === 200) {
      uni.setStorageSync('token', res.data.token)
      uni.setStorageSync('userInfo', res.data.user)

      if (rememberMe.value) {
        uni.setStorageSync('rememberedUsername', loginForm.value.username)
      } else {
        uni.removeStorageSync('rememberedUsername')
      }

      uni.showToast({
        title: '登录成功',
        icon: 'success'
      })

      setTimeout(() => {
        uni.reLaunch({
          url: '/pages/index/index'
        })
      }, 1500)
    }
  } catch (error) {
    console.error('登录失败:', error)
    uni.showToast({
      title: error.message || '用户名或密码错误',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 处理注册
const handleRegister = async () => {
  if (!registerForm.value.username || !registerForm.value.password || !registerForm.value.confirmPassword) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  if (registerForm.value.username.length < 3 || registerForm.value.username.length > 20) {
    uni.showToast({
      title: '用户名长度应为3-20个字符',
      icon: 'none'
    })
    return
  }

  if (registerForm.value.password.length < 6 || registerForm.value.password.length > 20) {
    uni.showToast({
      title: '密码长度应为6-20个字符',
      icon: 'none'
    })
    return
  }

  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    uni.showToast({
      title: '两次密码输入不一致',
      icon: 'none'
    })
    return
  }

  try {
    uni.showLoading({
      title: '注册中...'
    })

    const res = await request.post('/auth/register', {
      username: registerForm.value.username,
      password: registerForm.value.password
    })

    if (res.code === 200) {
      uni.showToast({
        title: '注册成功',
        icon: 'success'
      })

      activeTab.value = 'login'
      loginForm.value.username = registerForm.value.username
      registerForm.value = {
        username: '',
        password: '',
        confirmPassword: ''
      }
    }
  } catch (error) {
    console.error('注册失败:', error)
    uni.showToast({
      title: error.message || '用户名已存在',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}

// 处理忘记密码
const handleForgotPassword = () => {
  uni.showToast({
    title: '请联系管理员重置密码',
    icon: 'none'
  })
}

// 打开用户协议
const openUserAgreement = () => {
  // TODO: 跳转到用户协议页面
}

// 打开隐私政策
const openPrivacyPolicy = () => {
  // TODO: 跳转到隐私政策页面
}

// 页面加载时检查是否有记住的用户名
onMounted(() => {
  const rememberedUsername = uni.getStorageSync('rememberedUsername')
  if (rememberedUsername) {
    loginForm.value.username = rememberedUsername
    rememberMe.value = true
  }
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #000000;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px 20px;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40px;
}

.logo {
  width: 80px;
  height: 80px;
  margin-bottom: 15px;
}

.title {
  font-size: 24px;
  color: #FFFFFF;
  font-weight: bold;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.form-container {
  width: 90%;
  max-width: 320px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
}

.tab-container {
  display: flex;
  margin-bottom: 25px;
}

.tab-item {
  flex: 1;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 16px;
  padding-bottom: 10px;
  position: relative;
}

.tab-item.active {
  color: #007AFF;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #007AFF;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-box {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 0 15px;
  height: 45px;
}

.icon {
  font-size: 20px;
  margin-right: 10px;
}

.input {
  flex: 1;
  height: 100%;
  color: #FFFFFF;
  font-size: 14px;
}

.placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -10px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 5px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.forgot-password {
  color: #007AFF;
  font-size: 12px;
}

.submit-btn {
  height: 45px;
  background: linear-gradient(to right, #0066FF, #00CCFF);
  border-radius: 12px;
  color: #FFFFFF;
  font-size: 16px;
  font-weight: 500;
  border: none;
  margin-top: 10px;
}

.submit-btn:active {
  opacity: 0.8;
}

.other-login {
  margin-top: 30px;
  text-align: center;
}

.divider {
  color: rgba(255, 255, 255, 0.3);
  font-size: 12px;
  margin-bottom: 20px;
}

.social-icons {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.social-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.social-icon text {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.agreement {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  display: flex;
  gap: 4px;
}

.link {
  color: #007AFF;
}
</style>