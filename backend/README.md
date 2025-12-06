# RemoteWork Backend API

Node.js + Express + MongoDB 后端服务

## 快速开始

### 1. 安装依赖

```powershell
cd backend
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`:
```powershell
copy .env.example .env
```

编辑 `.env` 文件，填入你的配置：
- `MONGODB_URI`: MongoDB连接字符串
- `JWT_SECRET`: JWT密钥（随机字符串）
- `ADMIN_PASSWORD`: 管理员密码
- `FRONTEND_URL`: 前端URL（开发环境：http://localhost:8000）

### 3. 获取MongoDB连接字符串

1. 访问 https://www.mongodb.com/cloud/atlas
2. 注册/登录账号
3. 创建免费集群（M0 Sandbox - 免费500MB）
4. 创建数据库用户
5. 获取连接字符串，格式如：
   ```
   mongodb+srv://username:password@cluster.mongodb.net/remotework?retryWrites=true&w=majority
   ```

### 4. 启动服务器

开发模式（自动重启）：
```powershell
npm run dev
```

生产模式：
```powershell
npm start
```

服务器将运行在: `http://localhost:3000`

## API 端点

### 用户相关

#### 注册新用户
```http
POST /api/users/register
Content-Type: application/json

{
  "fullName": "Erik Andersson",
  "email": "erik@example.com",
  "phone": "+46701234567",
  "city": "Stockholm",
  "workType": "part-time",
  "acceptedTerms": true
}
```

#### 检查邮箱是否存在
```http
POST /api/users/check-email
Content-Type: application/json

{
  "email": "erik@example.com"
}
```

### 管理员相关（需要认证）

#### 管理员登录
```http
POST /api/admin/login
Content-Type: application/json

{
  "password": "your_admin_password"
}

响应:
{
  "success": true,
  "token": "jwt_token_here",
  "expiresIn": 86400
}
```

#### 获取所有用户
```http
GET /api/admin/users
Authorization: Bearer {token}

查询参数:
- page: 页码（默认1）
- limit: 每页数量（默认50）
- status: 过滤状态（pending/contacted/active/rejected）
- workType: 过滤工作类型（part-time/full-time）
- search: 搜索关键词
```

#### 获取统计信息
```http
GET /api/admin/stats
Authorization: Bearer {token}
```

#### 更新用户状态
```http
PATCH /api/admin/users/{id}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "contacted"
}
```

#### 添加用户备注
```http
PATCH /api/admin/users/{id}/notes
Authorization: Bearer {token}
Content-Type: application/json

{
  "notes": "已联系，等待回复"
}
```

#### 删除用户
```http
DELETE /api/admin/users/{id}
Authorization: Bearer {token}
```

#### 导出用户CSV
```http
GET /api/admin/export
Authorization: Bearer {token}
```

## 安全特性

- ✅ Helmet安全头
- ✅ CORS跨域保护
- ✅ 速率限制（防止滥用）
- ✅ JWT认证
- ✅ 数据验证
- ✅ MongoDB注入防护
- ✅ 重复注册检测

## 项目结构

```
backend/
├── models/
│   └── User.js          # 用户数据模型
├── routes/
│   ├── users.js         # 用户路由
│   └── admin.js         # 管理员路由
├── .env.example         # 环境变量示例
├── package.json         # 依赖配置
└── server.js            # 主服务器文件
```

## 部署

### Railway（推荐）

1. 访问 https://railway.app
2. 使用GitHub登录
3. 点击 "New Project" → "Deploy from GitHub repo"
4. 选择你的仓库
5. 添加环境变量（从.env复制）
6. 自动部署完成

### Heroku

1. 安装Heroku CLI
2. 在backend目录运行：
```powershell
heroku create your-app-name
heroku config:set MONGODB_URI=your_connection_string
heroku config:set JWT_SECRET=your_secret
heroku config:set ADMIN_PASSWORD=your_password
git push heroku main
```

## 开发

### 运行测试（可选）
```powershell
npm test
```

### 查看日志
```powershell
# 本地
npm run dev

# Heroku
heroku logs --tail

# Railway
railway logs
```

## 故障排除

**问题**: MongoDB连接失败
- 检查网络连接
- 确认MongoDB IP白名单（允许所有：0.0.0.0/0）
- 检查用户名密码是否正确

**问题**: 端口已被占用
- 修改.env中的PORT
- 或关闭占用端口的进程

**问题**: JWT验证失败
- 确认JWT_SECRET在前后端一致
- 检查token是否过期

## 支持

如需帮助，请查看：
- MongoDB文档: https://docs.mongodb.com/
- Express文档: https://expressjs.com/
- Railway文档: https://docs.railway.app/
