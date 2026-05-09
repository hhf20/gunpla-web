# PMA / 金屋藏胶

PMA 是一个以模型档案、作品展示、投稿内容和社区共建为核心的 Next.js 项目。

当前阶段目标不是大改视觉，而是先把前后台分离、核心业务链路、基础工程质量和内容审核流程稳定下来，方便后续持续迭代。

## 当前技术栈

- Next.js 16 App Router
- TypeScript
- Prisma
- Tailwind CSS
- shadcn/ui + Base UI

## 主要模块

- Web 前台
  - `/`
  - `/archive`
  - `/works`
  - `/community`
  - `/submit`
  - `/contribute`
- Admin 后台
  - `/admin/login`
  - `/admin`
  - `/admin/models`
  - `/admin/reviews`

## 本地开发

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

默认开发地址：

- Web: `http://127.0.0.1:3000`
- 当前本地调试也可能运行在其他端口，例如 `3001`

## 常用命令

```bash
npm run dev
npm run lint
npm run build
```

如果当前 PowerShell 执行策略限制了 `npm`，可使用：

```bash
cmd /c npm run lint
cmd /c npm run build
```

## 数据库

常用 Prisma 命令：

```bash
npx prisma generate
npx prisma db push
```

## 当前迭代重点

1. 清理乱码文案与工程噪音
2. 保持 `lint` 无 error、`build` 持续通过
3. 打通作品、投稿、社区、模型档案的审核与展示闭环
4. 在不大改 Web 端 UI 的前提下，逐步收束组件体系

## 说明

- 当前目录未带 `.git` 元数据，提交与回滚需要额外注意
- 后续建议补一份 repo 专用 skill 和固定回归清单
