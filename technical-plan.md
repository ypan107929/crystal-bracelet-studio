# Technical Plan: Crystal Bracelet DIY Web App

## 1. 推荐技术栈

### 前端
- **框架**：React
- **样式**：Tailwind CSS
- **拖拽**：@dnd-kit
- **表单与状态**：React Hooks + Context
- **部署**：Vercel / Netlify

### 后端
- **后端服务**：Supabase（数据库 + 存储 + 简化后端能力）
- **数据库**：Supabase PostgreSQL
- **邮件通知**：SendGrid / Resend / Supabase Edge Functions + SMTP
- **短信通知**：暂不做，后期扩展

### 方案确认
- 前端使用 **React + Tailwind**。
- 数据库使用 **Supabase**。
- 设计方案保存使用 **分享链接 + 设计 ID** 的方式。
- 目前只做 **邮件通知**，短信暂不实现。

## 2. 系统架构

### 2.1 主要模块

1. **公开网站**
   - 主页
   - 珠子库与编辑器
   - 模板页面
   - 设计保存/购物车
   - 订单提交
   - 分享链接页面

2. **后台管理**
   - 登录入口（单人使用）
   - 珠子管理
   - 模板管理
   - 订单管理

3. **通知服务**
   - 订单提交触发邮件发送
   - 后期可扩展短信通知

### 2.2 数据结构

#### 珠子（Bead）
- id
- name
- imageUrl
- size (mm)
- price
- description
- stock (可选)
- category / tag

#### 模板（Template）
- id
- name
- description
- beadSequence: [beadId]
- recommended

#### 设计方案（Design）
- id
- title
- beadSequence: [{ beadId, customLabel? }]
- totalPrice
- beadCount
- estimatedLength
- createdAt
- shareToken / shareUrl

#### 订单（Order）
- id
- orderNumber
- designId
- customerName
- customerEmail
- wristSize
- status
- createdAt
- note
- notifyByEmail
- notifyBySms

## 3. 页面结构与功能流

### 3.1 首页
- 品牌定位、功能亮点
- 直接进入“开始设计”
- 显示标准建议与推荐模板

### 3.2 设计编辑器页
- 珠子库列表
- 设计预览区
- 珠子属性面板
- 实时价格/数量/长度显示
- 保存到购物车按钮
- 标准建议提示（13mm 17 颗 / 14mm 16 颗）

### 3.3 购物车 / 我的设计
- 列出保存的设计方案
- 可继续编辑或直接下单
- 显示方案缩略图和总价

### 3.4 订单提交页
- 订单表单：姓名、邮箱、手围、备注
- 订单预览与确认
- 生成订单编号
- 调用邮件通知

### 3.5 分享页
- 通过唯一链接打开设计
- 允许浏览与继续编辑

### 3.6 后台管理页
- 珠子管理：新增/编辑/删除珠子
- 模板管理：新增/编辑/删除模板
- 订单管理：查看订单详情、变更状态

## 4. MVP 实现路线

### 4.1 优先完成
- 设计编辑器基础交互
- 实时预览与价格计算
- 设计保存与购物车
- 订单提交与邮件通知
- 后台基础管理

### 4.2 次要补充
- 分享链接功能
- 手机/Instagram 浏览器兼容性优化
- 简单订单状态管理

### 4.3 未来扩展
- 短信通知
- 在线支付入口（PayPal / 银行转账说明页）
- AI 推荐组合
- 图片自动抠图与美化

## 5. 部署建议

- 优选托管：Netlify / Vercel / Cloudflare Pages
- 后端 API 可部署在：Vercel Serverless、Railway、Render 或轻量 VPS
- 邮件服务：SendGrid / Mailgun / SMTP
- 若使用 SQLite，可搭配 Railway 或 Render 部署后端

## 6. 预算与方案对齐

- 现阶段预算偏紧，建议先实现轻量 MVP
- 优先保证“核心体验”与“移动端可用”
- 后期再追加支付、短信、AI 推荐等增强功能

## 7. 推荐技术组合（最适合当前需求）

- 前端：React + Tailwind
- 后端：Node.js + Express + SQLite
- 邮件：Nodemailer + SMTP
- 部署：Vercel + Railway

## 8. 下一个行动点

1. 已确认使用 React + Tailwind 作为前端框架
2. 已确认使用 Supabase 作为数据库
3. 已确认先做邮件通知，短信留到后期
4. 已确认使用“分享链接 + 设计 ID”作为保存方案的实现方式
