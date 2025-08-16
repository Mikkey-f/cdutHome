<template>
  <view class="container">
    <view class="header-section">
      <view class="header-title">加入我们</view>
      <view class="header-subtitle">成为二手交易平台的一员</view>
      <view class="header-description">
        我们致力于为用户提供安全、便捷的二手商品交易平台，期待您的加入！
      </view>
    </view>
    
    <view class="jobs-section">
      <view class="section-title">招聘职位</view>
      
      <view class="job-item" v-for="job in jobList" :key="job.id" @click="showJobDetail(job)">
        <view class="job-header">
          <view class="job-title">{{ job.title }}</view>
          <view class="job-salary">{{ job.salary }}</view>
        </view>
        <view class="job-company">{{ job.company }}</view>
        <view class="job-tags">
          <view class="tag" v-for="tag in job.tags" :key="tag">{{ tag }}</view>
        </view>
        <view class="job-description">{{ job.description }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const jobList = ref([
  {
    id: 1,
    title: "前端开发工程师",
    salary: "15k-25k",
    company: "成都理工大学二手交易平台",
    tags: ["Vue3", "UniApp", "微信小程序"],
    description: "负责平台前端开发，包括微信小程序、H5页面等，要求熟悉Vue3、UniApp等技术栈。"
  },
  {
    id: 2,
    title: "后端开发工程师",
    salary: "18k-30k",
    company: "成都理工大学二手交易平台",
    tags: ["Java", "Spring Boot", "MySQL"],
    description: "负责平台后端API开发，数据库设计，要求熟悉Java、Spring Boot、MySQL等技术。"
  }
])

// 显示职位详情
const showJobDetail = (job) => {
  uni.showModal({
    title: job.title,
    content: `薪资：${job.salary}\n\n${job.description}\n\n要求技能：${job.tags.join('、')}`,
    confirmText: '投递简历',
    success: (res) => {
      if (res.confirm) {
        uni.showToast({
          title: '简历投递成功',
          icon: 'success'
        })
      }
    }
  })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #000000;
  color: white;
  padding: 20px;
}

.header-section {
  text-align: center;
  margin-bottom: 40px;
  padding: 40px 0;
}

.header-title {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #007bff;
}

.header-subtitle {
  font-size: 18px;
  margin-bottom: 20px;
  color: #cccccc;
}

.header-description {
  font-size: 16px;
  line-height: 1.6;
  color: #999999;
  max-width: 600px;
  margin: 0 auto;
}

.section-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 25px;
  color: #007bff;
}

.jobs-section {
  margin-bottom: 40px;
}

.job-item {
  background: rgba(255, 255, 255, 0.1);
  padding: 25px;
  border-radius: 15px;
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.job-item:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.job-title {
  font-size: 20px;
  font-weight: bold;
  color: white;
}

.job-salary {
  font-size: 18px;
  font-weight: bold;
  color: #e74c3c;
}

.job-company {
  font-size: 16px;
  color: #007bff;
  margin-bottom: 15px;
}

.job-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}

.tag {
  background: rgba(0, 123, 255, 0.2);
  color: #007bff;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 14px;
  border: 1px solid rgba(0, 123, 255, 0.3);
}

.job-description {
  font-size: 16px;
  line-height: 1.6;
  color: #cccccc;
}

@media (max-width: 768px) {
  .container {
    padding: 15px;
  }
  
  .header-title {
    font-size: 28px;
  }
  
  .header-subtitle {
    font-size: 16px;
  }
  
  .section-title {
    font-size: 20px;
  }
  
  .job-item {
    padding: 20px;
  }
  
  .job-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
