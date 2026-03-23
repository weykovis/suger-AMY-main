const BASE_URL = 'http://localhost:8000'

const buildQueryString = (params) => {
  if (!params) return ''
  const parts = []
  for (const key in params) {
    if (params[key] !== undefined && params[key] !== null) {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    }
  }
  return parts.length > 0 ? '?' + parts.join('&') : ''
}

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    
    let url = BASE_URL + options.url
    if (options.params) {
      url += buildQueryString(options.params)
    }
    
    uni.request({
      url: url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          uni.removeStorageSync('token')
          uni.removeStorageSync('userInfo')
          uni.reLaunch({ url: '/pages/login/index' })
          reject(new Error('登录已过期，请重新登录'))
        } else {
          reject(new Error(res.data?.detail || '请求失败'))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络错误'))
      }
    })
  })
}

export const api = {
  get(url, params, header) {
    return request({ url, method: 'GET', params, header })
  },
  
  post(url, data, header) {
    return request({ url, method: 'POST', data, header })
  },
  
  put(url, data, header) {
    return request({ url, method: 'PUT', data, header })
  },
  
  delete(url, data, header) {
    return request({ url, method: 'DELETE', data, header })
  }
}

export default request
