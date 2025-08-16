import request from '@/utils/request'

// 用户认证相关接口
export const auth = {
  // 登录
  login: (data) => request.post('/auth/login', data),
  // 注册
  register: (data) => request.post('/auth/register', data)
}

// 用户信息相关接口
export const user = {
  // 获取用户信息
  getProfile: () => request.get('/user/profile'),
  // 更新用户信息
  updateProfile: (data) => request.put('/user/profile', data),
  // 修改密码
  changePassword: (data) => request.put('/user/password', data),
  // 上传头像
  uploadAvatar: (filePath) => request.uploadFile(filePath, '/user/avatar')
}

// 商品相关接口
export const products = {
  // 获取商品列表
  getList: (params) => request.get('/products', params),
  // 获取商品详情
  getDetail: (id) => request.get(`/products/${id}`),
  // 发布商品
  create: (data) => request.post('/products', data),
  // 上传商品图片
  uploadImage: (filePath) => request.uploadFile(filePath),
  // 获取我的商品列表
  getMyList: (params) => request.get('/products/my', params)
}

// 收藏相关接口
export const favorites = {
  // 收藏商品
  add: (productId) => request.post(`/favorites/${productId}`),
  // 取消收藏
  remove: (productId) => request.delete(`/favorites/${productId}`),
  // 获取收藏列表
  getList: (params) => request.get('/favorites', params)
}