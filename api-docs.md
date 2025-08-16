# 二手交易平台接口文档

## 基础信息
- API根地址: `https://aroqzfogbjbe.sealosgzg.site`
- 基础URL: `/api/v1`
- 完整接口地址: `https://aroqzfogbjbe.sealosgzg.site/api/v1`
- 所有请求和响应均使用 JSON 格式
- 认证方式：Bearer Token（在请求头中添加 `Authorization: Bearer {token}`）
- 所有需要认证的接口都需要在请求头中携带 token
- 所有涉及文件上传的接口都需要使用 multipart/form-data 格式

## 统一响应格式
```json
// 成功响应
{
    "code": 200,
    "data": {}, // 具体数据
    "message": null
}

// 失败响应
{
    "code": 400/401/403/404/500, // 具体错误码
    "message": "错误信息",
    "data": null
}
```

## 错误码说明
- 400: 请求参数错误
- 401: 未认证或认证失败
- 403: 权限不足
- 404: 资源不存在
- 500: 服务器内部错误

## 接口详情

### 1. 用户认证

#### 1.1 用户登录
- 请求方式：POST
- 接口路径：/auth/login
- 是否需要认证：否
- 请求参数：
```json
{
    "username": "string", // 用户名
    "password": "string"  // 密码
}
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "token": "string",
        "user": {
            "id": 1,
            "username": "string",
            "avatar": "string"
        }
    }
}
```
- 失败响应：
```json
{
    "code": 400,
    "message": "用户名或密码错误"
}
```

#### 1.2 用户注册
- 请求方式：POST
- 接口路径：/auth/register
- 是否需要认证：否
- 请求参数：
```json
{
    "username": "string", // 用户名（3-20字符）
    "password": "string"  // 密码（6-20字符）
}
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "id": 1,
        "username": "string"
    }
}
```
- 失败响应：
```json
{
    "code": 400,
    "message": "用户名已存在"
}
```

### 2. 用户信息

#### 2.1 获取用户信息
- 请求方式：GET
- 接口路径：/user/profile
- 是否需要认证：是
- 请求参数：无
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "id": 1,
        "username": "string",
        "avatar": "string"
    }
}
```

#### 2.2 更新用户信息
- 请求方式：PUT
- 接口路径：/user/profile
- 是否需要认证：是
- 请求参数：
```json
{
    "username": "string", // 可选
    "avatar": "string"    // 可选
}
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "id": 1,
        "username": "string",
        "avatar": "string"
    }
}
```
- 失败响应：
```json
{
    "code": 400,
    "message": "用户名已存在"
}
```

#### 2.3 修改密码
- 请求方式：PUT
- 接口路径：/user/password
- 是否需要认证：是
- 请求参数：
```json
{
    "oldPassword": "string",
    "newPassword": "string" // 6-20字符
}
```
- 成功响应：
```json
{
    "code": 200,
    "message": "密码修改成功"
}
```
- 失败响应：
```json
{
    "code": 400,
    "message": "旧密码错误"
}
```

#### 2.4 上传头像
- 请求方式：POST
- 接口路径：/user/avatar
- 是否需要认证：是
- 请求参数：
```
Content-Type: multipart/form-data
file: (图片文件，支持jpg/jpeg/png/gif，最大5MB)
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "url": "string" // 头像访问地址
    }
}
```
- 失败响应：
```json
{
    "code": 400,
    "message": "文件格式不支持"
}
```

### 3. 商品管理

#### 3.1 获取商品列表
- 请求方式：GET
- 接口路径：/products
- 是否需要认证：是
- 请求参数：
```
page: number (默认: 1)
pageSize: number (默认: 10，最大: 50)
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "total": 100,
        "items": [
            {
                "id": 1,
                "title": "string",
                "price": 99.99,
                "description": "string",
                "image": "string",
                "seller": {
                    "id": 1,
                    "username": "string",
                    "avatar": "string"
                },
                "createdAt": "2024-01-01T12:00:00"
            }
        ]
    }
}
```

#### 3.2 获取商品详情
- 请求方式：GET
- 接口路径：/products/{id}
- 是否需要认证：是
- 请求参数：无
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "id": 1,
        "title": "string",
        "price": 99.99,
        "description": "string",
        "image": "string",
        "seller": {
            "id": 1,
            "username": "string",
            "avatar": "string",
            "wechat": "string",
            "qq": "string"
        },
        "createdAt": "2024-01-01T12:00:00"
    }
}
```
- 失败响应：
```json
{
    "code": 404,
    "message": "商品不存在"
}
```

#### 3.3 发布商品
- 请求方式：POST
- 接口路径：/products
- 是否需要认证：是
- 请求参数：
```json
{
    "title": "string",
    "price": 99.99,
    "description": "string",
    "image": "string",
    "wechat": "string", // 可选
    "qq": "string"      // 可选
}
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "id": 1,
        "title": "string",
        "price": 99.99,
        "description": "string",
        "image": "string",
        "createdAt": "2024-01-01T12:00:00"
    }
}
```

#### 3.4 上传商品图片
- 请求方式：POST
- 接口路径：/products/image
- 是否需要认证：是
- 请求参数：
```
Content-Type: multipart/form-data
file: (图片文件，支持jpg/jpeg/png/gif，最大5MB)
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "url": "string" // 图片访问地址
    }
}
```

#### 3.5 获取我的商品列表
- 请求方式：GET
- 接口路径：/products/my
- 是否需要认证：是
- 请求参数：
```
page: number (默认: 1)
pageSize: number (默认: 10，最大: 50)
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "total": 100,
        "items": [
            {
                "id": 1,
                "title": "string",
                "price": 99.99,
                "image": "string",
                "createdAt": "2024-01-01T12:00:00"
            }
        ]
    }
}
```

### 4. 收藏管理

#### 4.1 收藏商品
- 请求方式：POST
- 接口路径：/favorites/{productId}
- 是否需要认证：是
- 请求参数：无
- 成功响应：
```json
{
    "code": 200,
    "message": "收藏成功"
}
```
- 失败响应：
```json
{
    "code": 400,
    "message": "已经收藏过该商品"
}
```

#### 4.2 取消收藏
- 请求方式：DELETE
- 接口路径：/favorites/{productId}
- 是否需要认证：是
- 请求参数：无
- 成功响应：
```json
{
    "code": 200,
    "message": "取消收藏成功"
}
```

#### 4.3 获取收藏列表
- 请求方式：GET
- 接口路径：/favorites
- 是否需要认证：是
- 请求参数：
```
page: number (默认: 1)
pageSize: number (默认: 10，最大: 50)
```
- 成功响应：
```json
{
    "code": 200,
    "data": {
        "total": 100,
        "items": [
            {
                "id": 1,
                "title": "string",
                "price": 99.99,
                "image": "string",
                "createdAt": "2024-01-01T12:00:00"
            }
        ]
    }
}
```

## 注意事项
1. 所有涉及文件上传的接口都需要使用 multipart/form-data 格式
2. 图片上传支持的格式：jpg, jpeg, png, gif
3. 图片大小限制：5MB
4. 所有需要认证的接口都需要在请求头中携带 token
5. 分页接口的 pageSize 最大值为 50
6. 时间格式统一使用 ISO 8601 格式：YYYY-MM-DDTHH:mm:ss
7. 价格字段使用 BigDecimal 类型，保留两位小数