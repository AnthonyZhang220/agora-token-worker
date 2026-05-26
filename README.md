# Agora Token Service - JavaScript Worker

简单的 Agora Token 生成服务，在 Cloudflare Workers 上运行。

## 快速开始

### 1. 下载文件

把这些文件复制到你的项目文件夹：
- `src/index.js`
- `wrangler.toml`
- `package.json`

### 2. 安装依赖

```bash
npm install
```

### 3. 本地测试

```bash
npm run dev
```

访问 `http://localhost:8787/ping` 测试

### 4. 部署

```bash
npm run login      # 第一次需要认证
npm run deploy
```

### 5. 配置环境变量

在 Cloudflare Dashboard：
1. 进入你的 Worker
2. 点击 "Settings" → "Variables"
3. 添加 `AGORA_APP_ID` 和 `AGORA_APP_CERTIFICATE`

## API 使用

### 生成 Token

```bash
curl -X POST https://your-worker.workers.dev/token \
  -H "Content-Type: application/json" \
  -d '{
    "channelName": "my-channel",
    "uid": 12345,
    "expiry": 3600,
    "role": "publisher"
  }'
```

**响应：**
```json
{
  "token": "007..."
}
```

### 健康检查

```bash
curl https://your-worker.workers.dev/ping
```

## 参数说明

| 参数 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| channelName | string | ✅ | - | Agora 频道名称 |
| uid | number | ❌ | 0 | 用户 ID |
| expiry | number | ❌ | 86400 | Token 过期时间（秒） |
| role | string | ❌ | "publisher" | "publisher" 或 "subscriber" |

## 完成！🚀
