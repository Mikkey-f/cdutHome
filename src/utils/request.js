const BASE_URL = '/api/v1'

// 处理图片URL，拼接完整的访问地址
export const processImageUrl = (imageUrl) => {
  if (!imageUrl) return imageUrl
  if (imageUrl.startsWith('http')) return imageUrl
  // 根据文档：https://aroqzfogbjbe.sealosgzg.site/api/v1{image_url}
  return `https://aroqzfogbjbe.sealosgzg.site/api/v1${imageUrl}`
}

// 处理响应数据
const handleResponse = (response) => {
  // 如果响应是字符串，尝试解析为 JSON
  if (typeof response === 'string') {
    try {
      return JSON.parse(response)
    } catch (e) {
      throw new Error('服务器响应格式错误')
    }
  }
  return response
}

// 统一的请求处理
const handleRequest = (options) => {
  const token = uni.getStorageSync('token')
  const header = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  }

  return new Promise((resolve, reject) => {
    const requestOptions = {
      url: BASE_URL + options.url,
      method: options.method,
      header: header
    }
    
    // 只有非 GET 请求才添加 data
    if (options.method !== 'GET' && options.data) {
      requestOptions.data = options.data
    }

    uni.request({
      ...requestOptions,
      success: (res) => {
        try {
          const data = handleResponse(res.data)
          if (res.statusCode === 200) {
            resolve(data)
          } else {
            reject({
              code: res.statusCode,
              message: data.message || '请求失败'
            })
          }
        } catch (error) {
          reject({
            code: 500,
            message: error.message
          })
        }
      },
      fail: (err) => {
        reject({
          code: 500,
          message: '网络请求失败'
        })
      }
    })
  })
}

const request = {
  post: (url, data) => {
    return handleRequest({
      url,
      data,
      method: 'POST'
    })
  },

  get: (url, params) => {
    // 将参数转换为查询字符串
    let fullUrl = url
    if (params && Object.keys(params).length > 0) {
      const queryString = Object.keys(params)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
        .join('&')
      fullUrl = `${url}?${queryString}`
    }
    
    return handleRequest({
      url: fullUrl,
      method: 'GET'
    })
  },

  put: (url, data) => {
    return handleRequest({
      url,
      data,
      method: 'PUT'
    })
  },

  delete: (url) => {
    return handleRequest({
      url,
      method: 'DELETE'
    })
  },

  // 文件上传单独处理
  uploadFile: (filePath, url = '/products/image') => {
    const token = uni.getStorageSync('token')
    const header = token ? { 'Authorization': `Bearer ${token}` } : {}

    return new Promise((resolve, reject) => {
      uni.showLoading({
        title: '上传中...',
        mask: true
      })

      uni.uploadFile({
        url: BASE_URL + url,
        filePath,
        name: 'file',
        header: header,
        success: (res) => {
          try {
            const data = handleResponse(res.data)
            if (res.statusCode === 200) {
              resolve(data)
            } else {
              reject({
                code: res.statusCode,
                message: data.message || '上传失败'
              })
            }
          } catch (error) {
            reject({
              code: 500,
              message: error.message
            })
          }
        },
        fail: (err) => {
          reject({
            code: 500,
            message: '文件上传失败'
          })
        },
        complete: () => {
          uni.hideLoading()
        }
      })
    })
  }
}

export default request