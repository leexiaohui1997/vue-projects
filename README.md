# Vue Projects Monorepo

一个基于 Vue 3 + TypeScript + Vite 的现代化 monorepo 项目模板，提供完整的开发工具链和共享代码机制。

## ✨ 项目特色

### 🏗️ **Monorepo 架构**

- 支持多个 Vue 应用统一管理
- 共享代码和依赖，避免重复开发
- 统一的构建、测试和部署流程

### 🚀 **现代化技术栈**

- **Vue 3** - 最新的 Vue 框架
- **TypeScript** - 完整的类型安全
- **Vite** - 极速的开发体验
- **ESLint 8** - 代码质量检查
- **Prettier** - 代码格式化
- **Husky** - Git 钩子管理
- **Commitlint** - 提交信息规范

### 🛠️ **强大的命令行工具**

内置丰富的命令行工具，简化开发流程：

```bash
# 开发相关
pnpm dev <app-name>        # 启动开发服务器
pnpm build <app-name>      # 构建应用
pnpm preview <app-name>    # 预览构建结果

# 代码质量
pnpm lint                  # 检查代码质量
pnpm lint:fix             # 自动修复代码问题
pnpm format               # 格式化代码
pnpm format:check         # 检查代码格式

# 项目管理
pnpm create:app <name>     # 从模板创建新应用
pnpm archive <app-name>    # 打包应用为模板

# 提交规范
pnpm commit               # 交互式提交
```

### 📁 **智能路径别名**

- `@/` - 指向应用内的 `src` 目录
- `@shared/` - 指向共享代码目录

```typescript
// 应用内导入
import HelloWorld from '@/components/HelloWorld.vue'

// 共享代码导入
import { formatDate } from '@shared/utils'
import SharedButton from '@shared/components/Button.vue'
```

### 🔄 **模板系统**

- 支持应用模板化创建
- 交互式模板选择
- 自动更新应用配置

### 📦 **共享代码机制**

```
shared/            # 共享代码目录（已配置，可扩展）
├── components/    # 共享 Vue 组件
├── utils/         # 共享工具函数
├── types/         # 共享类型定义
├── constants/     # 共享常量
└── styles/        # 共享样式
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8

### 安装依赖

```bash
pnpm install
```

### 开发应用

```bash
# 启动 example 应用
pnpm dev example

# 创建新应用
pnpm create:app my-app

# 启动新应用
pnpm dev my-app
```

### 构建应用

```bash
# 构建单个应用
pnpm build example

# 构建所有应用
pnpm build
```

## 📁 项目结构

```
vue-projects/
├── apps/                    # 应用目录
│   └── example/            # 示例应用
│       ├── src/            # 源代码
│       ├── public/         # 静态资源
│       ├── package.json    # 应用配置
│       └── vite.config.ts  # Vite 配置
├── shared/                 # 共享代码
│   ├── components/         # 共享组件
│   ├── utils/             # 共享工具
│   ├── types/             # 共享类型
│   ├── constants/         # 共享常量
│   └── styles/            # 共享样式
├── templates/             # 应用模板
├── scripts/               # 构建脚本
├── .husky/               # Git 钩子
├── .vscode/              # VSCode 配置
└── package.json          # 根配置
```

## 🛠️ 开发工具

### 代码质量

- **ESLint 8** - 使用最新的 flat config
- **Prettier** - 统一的代码格式
- **TypeScript** - 严格的类型检查
- **Vue 3** - 官方推荐的 Vue 配置

### Git 工作流

- **Husky** - 自动运行 pre-commit 检查
- **Commitlint** - 强制使用 conventional commits
- **Commitizen** - 交互式提交工具

### IDE 支持

- **VSCode** - 完整的开发环境配置
- **Vue Language Features** - Vue 3 语法支持
- **TypeScript** - 完整的类型提示
- **ESLint** - 实时错误检查

## 📋 可用命令

### 应用管理

| 命令                     | 描述           | 示例                     |
| ------------------------ | -------------- | ------------------------ |
| `pnpm dev <app>`         | 启动开发服务器 | `pnpm dev example`       |
| `pnpm build <app>`       | 构建应用       | `pnpm build example`     |
| `pnpm preview <app>`     | 预览构建结果   | `pnpm preview example`   |
| `pnpm create:app <name>` | 创建新应用     | `pnpm create:app my-app` |
| `pnpm archive <app>`     | 打包应用       | `pnpm archive example`   |

### 代码质量

| 命令                | 描述             |
| ------------------- | ---------------- |
| `pnpm lint`         | 检查代码质量     |
| `pnpm lint:fix`     | 自动修复代码问题 |
| `pnpm format`       | 格式化代码       |
| `pnpm format:check` | 检查代码格式     |

### 提交管理

| 命令              | 描述         |
| ----------------- | ------------ |
| `pnpm commit`     | 交互式提交   |
| `pnpm commitlint` | 验证提交信息 |

## 🔧 配置说明

### TypeScript 配置

- 根目录配置：`tsconfig.app.json`、`tsconfig.node.json`
- 应用级配置：继承根配置，添加应用特定设置
- 路径别名：支持 `@/` 和 `@shared/` 别名

### ESLint 配置

- 使用 `.eslintrc` 格式，兼容 Vue 3
- 支持 TypeScript 和 Vue 文件
- 集成 Prettier 规则

### Vite 配置

- 每个应用独立的 Vite 配置
- 支持路径别名和共享代码
- 优化的构建配置

## 📚 最佳实践

### 应用开发

1. 使用 `@/` 引用应用内文件
2. 使用 `@shared/` 引用共享代码
3. 遵循 TypeScript 严格模式
4. 使用 ESLint 和 Prettier 保持代码质量

### 共享代码

1. 将通用组件放在 `shared/components/`
2. 将工具函数放在 `shared/utils/`
3. 将类型定义放在 `shared/types/`
4. 将常量放在 `shared/constants/`

### 提交规范

使用 conventional commits 格式：

```
feat: 添加新功能
fix: 修复问题
docs: 更新文档
style: 代码格式调整
refactor: 代码重构
test: 添加测试
chore: 构建过程或辅助工具的变动
```

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`pnpm commit`
4. 推送分支：`git push origin feature/amazing-feature`
5. 提交 Pull Request

## 📄 许可证

MIT License

## 🙏 致谢

感谢以下开源项目：

- [Vue.js](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)

---

**Happy Coding! 🎉**
