# 胶之道 - 积分等级系统

这是项目中的用户成长体系说明文档，用来约束积分、等级、称号和后台维护方式。

## 系统概述

### 12 级等级体系

| 等级 | 名称 | 称号 | 徽章 | 所需积分 | 特效 |
| ---- | ---- | ---- | ---- | -------- | ---- |
| Lv.1 | 胶小白 | 初入胶界 | 🥚 | 0 | - |
| Lv.2 | 胶粒 | 入门胶佬 | 🔧 | 100 | - |
| Lv.3 | 胶友 | 素组熟手 | 🛠️ | 300 | glow |
| Lv.4 | 胶师 | 涂装学徒 | 🎨 | 700 | glow |
| Lv.5 | 胶匠 | 高阶涂装师 | ⚔️ | 1,500 | glow |
| Lv.6 | 胶宗 | 改造大师 | 🧰 | 3,000 | flame |
| Lv.7 | 胶帝 | 旧化宗师 | 💀 | 5,000 | flame |
| Lv.8 | 胶尊 | 旧化魔王 | 🔥 | 8,000 | flame |
| Lv.9 | 胶王 | 场景帝王 | 👑 | 12,000 | rainbow |
| Lv.10 | 胶皇 | 艺术大师 | 💎 | 18,000 | rainbow |
| Lv.11 | 胶神 | 传奇胶佬 | ⭐ | 25,000 | legendary |
| Lv.12 | 胶仙 | 胶道飞升 | ☁️ | 35,000+ | legendary |

### 称号稀有度

- 普通 `common`
- 稀有 `rare`
- 史诗 `epic`
- 传说 `legendary`

## 积分规则建议

### 内容贡献

- 新增模型档案：`+50`
- 编辑模型信息：`+20`
- 上传图片：`+10`
- 发布作品：`+30`
- 发布投稿/百科内容：`+30`

### 社区互动

- 发布帖子：`+10`
- 发表评论：`+5`
- 内容被点赞：`+2`
- 内容被分享：`+5`

### 个人行为

- 每日登录：`+5`
- 签到：`+10`
- 完成作品：`+100`

## 数据初始化

### 运行数据库结构同步

```bash
npx prisma db push
npx prisma generate
```

### 初始化等级和称号

```bash
npx tsx scripts/seed-levels.ts
```

## 使用方式

### 在业务里添加积分

```ts
import { addScore } from '@/lib/score'

await addScore({
  userId: 'user_123',
  score: 50,
  type: 'contribution',
  description: '新增模型档案 RX-78-2',
  relatedId: 'model_456',
  relatedType: 'model',
})
```

### 获取等级进度

```ts
import { getLevelProgress } from '@/lib/score'

const progress = await getLevelProgress('user_123')
console.log(progress)
```

## UI 组件

### `UserLevelBadge`

用于展示当前等级徽章和特效。

### `LevelProgressBar`

用于展示升级进度。

### `UserLevelCard`

用于展示用户当前积分、等级、称号和升级状态。

## 后台维护建议

- 后台需要提供等级列表维护页
- 后台需要提供称号列表维护页
- 积分变动必须写入 `ScoreLog`
- 用户积分变动后应自动检查升级
- 等级和称号要支持启停，不建议直接删除

## 关联模型

详见 [C:\jlzxm\wj-web3\pma\prisma\schema.prisma](C:\jlzxm\wj-web3\pma\prisma\schema.prisma)

- `User`
- `UserLevel`
- `UserTitle`
- `UserUnlockedTitle`
- `ScoreLog`
