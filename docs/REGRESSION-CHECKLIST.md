# PMA 回归清单

## Phase 4 基础回归

### Web 端关键页面
- `/`
- `/archive`
- `/archive/[id]`
- `/works`
- `/works/[id]`
- `/community`
- `/submit`
- `/login`
- `/register`
- `/user/[id]`

### Admin 端关键页面
- `/admin/login`
- `/admin`
- `/admin/models`
- `/admin/reviews`
- `/admin/works`
- `/admin/community`
- `/admin/encyclopedia`

### 核心业务链路
1. 用户注册并登录后，`/api/auth/me` 返回当前用户
2. 用户上传图片后，可在投稿、社区、作品上传流程中提交内容
3. 后台审核通过后，内容能在前台对应页面可见
4. 用户本人能在个人中心看到待审核 / 已拒绝内容与审核备注
5. 后台审核页能看到待审核与最近已处理记录
6. 模型后台编辑的字段，前台详情页能看到对应展示

### 数据质量检查
- 首页不出现 `Test Model` 或测试档案号
- 社区帖子不再引用 `/images/post*.jpg`
- 已通过作品必须有封面图和至少一张作品图
- 档案详情页的发售、再版、价格、规格、扩展资料字段不出现乱码

### 工程检查
- `cmd /c npm run lint`
- `cmd /c npm run build`
- 如改动了 Prisma 数据流，补跑一次相关数据链路

### 本地清理脚本
- `npx tsx scripts/cleanup-content.ts`
  - 清理历史社区坏图片引用
  - 回收缺图但已通过的作品记录为待审核
