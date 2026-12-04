# 发布与版本操作指南

本项目使用 [changesets](https://github.com/changesets/changesets) 管理版本号与 CHANGELOG，并通过 GitHub Actions 在 `main` 分支自动完成发布。

## 快速开始

日常发布新版本只需要：**修改包代码 → 规范提交 → 推送到 `main`**。

```bash
git checkout main
git pull

git add <相关文件>
git commit -m "fix(procomponent): 修复 xxx"
git push origin main
```

推送后 Release workflow 会自动构建、测试、生成 changeset、更新版本号与 CHANGELOG、发布 npm、推送 tag 并创建 GitHub Release。

发布完成后同步机器人产生的版本提交：

```bash
git pull
```

> 不要手动修改 `package.json` 中的版本号，也不要在日常流程中手动执行 `changeset version`。

## 参与发布的包

| 包 | npm 包名 | 默认发布 |
| --- | --- | --- |
| `packages/procomponent` | `@banmao/procomponent` | 是 |
| `packages/hooks` | `@banmao/hooks` | 是 |
| `packages/blocks` | `@banmao/blocks` | 是 |
| `packages/datav` | `@banmao/datav` | 是 |
| `packages/draw` | `@banmao/draw` | 是 |

只有 `packages/<包名>/` 目录下的改动会触发对应包的版本计算。仅修改 `apps/playground`、文档、根目录配置或 CI 文件，不会发布 npm 包。

## 自动版本推断

Release workflow 会读取 Conventional Commits，并按包汇总自上次版本提交以来的变更。

| 提交类型 | 示例 | 版本变化 |
| --- | --- | --- |
| `feat` | `feat(Tour): 新增 placement 属性` | minor |
| `fix`、`perf`、`refactor`、`build` | `fix(Tour): 修复定位偏移` | patch |
| 破坏性变更 | `feat!: 重构 API`，或正文包含 `BREAKING CHANGE:` | major |
| `chore`、`ci`、`docs`、`style`、`test` | `ci: 调整发布流程` | 不触发发布 |
| 非约定式提交 | `修复已知问题` | 默认按 patch 处理 |

补充规则：

- 同一批次包含多个提交时，采用最高级别：major > minor > patch；
- 只统计对应包目录内的提交；
- 以该包最近一次修改 `package.json` 顶层 `version` 字段的提交为基线，避免重复汇总历史变更；
- 如果某个包已经存在手写 changeset，自动生成脚本会跳过该包，以手写声明为准；
- 如果未来新增 `private: true` 的包，默认跳过，可在本地通过 `--include-private` 纳入。

### 本地预览自动推断结果

只预览，不写入文件：

```bash
pnpm changeset:auto:dry
```

实际生成自动 changeset：

```bash
pnpm changeset:auto
```

## 手动指定版本级别

如果自动推断不符合预期，例如需要明确指定 major，或希望自定义 CHANGELOG 文案，可以在推送前执行：

```bash
pnpm changeset
```

交互步骤：

1. 选择受影响的包；
2. 选择 `patch`、`minor` 或 `major`；
3. 输入会进入 CHANGELOG 的变更说明。

生成文件位于 `.changeset/`，格式如下：

```md
---
"@banmao/procomponent": patch
---

修复 ProTable 列固定后宽度计算错误
```

将文件随代码一起提交并推送：

```bash
git add .changeset packages
git commit -m "fix(ProTable): 修复列固定宽度计算"
git push origin main
```

> 对于 0.x 版本，如果希望把破坏性变更按 minor 发布，请在推送前通过手写 changeset 指定；自动脚本遇到 `!` 或 `BREAKING CHANGE:` 时会按 major 处理。

## CI 自动发布流程

配置文件：`.github/workflows/release.yml`

```text
push main 或手动触发
  → 安装依赖
  → 全量构建
  → Typecheck
  → 运行测试
  → 根据提交生成缺失的 changeset
  → changeset version
      - 更新 package.json 版本号
      - 更新 CHANGELOG.md
      - 删除已消费的 changeset
  → 提交 chore(release): version packages 并推送 main
  → changeset publish
  → 推送 git tag
  → 创建 GitHub Release
```

说明：

- 该流程不会创建 Version Packages PR，也不需要人工合并版本 PR；
- 版本提交只包含 `.changeset/*.md`、`package.json` 和 `CHANGELOG.md`，不会混入构建生成的 `.d.ts` 等文件；
- 机器人使用 `GITHUB_TOKEN` 推送版本提交，不会再次触发工作流，因此不会循环发布；当前任务会继续完成 npm 发布；
- 发布任务通过 concurrency 串行执行，避免并发推送导致重复发布或 npm E409；
- `workflow_dispatch` 已开启，可在 GitHub Actions 页面选择 **Release → Run workflow** 手动补跑；
- 手动触发时工作流仍会检出并发布 `main` 的最新代码。

## 手动本地发布

仅在 CI 不可用或需要紧急发版时使用。日常迭代优先使用 CI。

前置条件：

- 当前位于 `main`，工作区干净；
- 存在待发布 changeset；可先执行 `pnpm changeset` 或 `pnpm changeset:auto`；
- 已登录 npm：`npm login --registry=https://registry.npmjs.org/`；
- 拥有 `@banmao` scope 的发布权限。

执行：

```bash
pnpm release:one
```

脚本会依次执行：检查环境 → `changeset version` → 构建版本变化的包 → 提交版本号与 CHANGELOG → 交互确认 → `changeset publish` → 推送 commit 和 tag。

发布中断后恢复：

```bash
pnpm exec changeset publish --registry=https://registry.npmjs.org/
git push --follow-tags
```

> 不要同时进行本地发布和 CI 发布，否则可能因版本已存在而失败。

## 发布后核对

建议检查：

```bash
# 同步自动版本提交与 tag
git pull

# 查看最近的版本提交
git log --oneline -5
```

并在以下页面确认：

- npm：对应包的最新版本是否已更新；
- GitHub Tags：是否生成 `包名@版本号` 标签；
- GitHub Releases：是否生成对应 Release 与更新说明；
- 包内 `CHANGELOG.md`：是否包含本次变更。

## 常见问题

### 推送后没有产生新版本？

依次检查：

1. 改动是否位于 `packages/<包名>/`；
2. 提交是否属于 `docs`、`ci`、`chore`、`style`、`test` 等不触发发布的类型；
3. 对应包版本是否已经发布到 npm；
4. Release workflow 是否在构建、类型检查或测试阶段失败。

只修改 playground、文档或 workflow 文件不会发布 npm 包。

### 忘记手写 changeset 怎么办？

通常不需要补。工作流会根据提交自动生成。若自动级别不符合预期，可在下一次发布前手写 changeset，但已经完成的版本不会被撤回。

### 发布失败后如何重试？

直接在 Actions 页面重新运行失败任务，或手动触发 Release workflow。

- 如果版本提交已推送但 npm 发布失败，重跑时会跳过自动生成，并发布尚未上线的版本；
- `changeset publish` 会跳过 npm 上已存在的版本；
- 如果错误为 `E409 Cannot publish over previously staged version`，先通过 `npm view <包名> versions` 确认版本是否已经存在，不要尝试重复发布同一版本。

### 出现 401 Unauthorized 或 EOTP？

检查 GitHub Actions Secret `NPM_TOKEN`：

- 使用具备 `@banmao` scope 读写权限的 npm Granular Access Token；
- 如账号启用了 2FA，token 需要允许发布时绕过 OTP（Bypass 2FA）；
- token 过期或权限不足时，在 **GitHub → Settings → Secrets and variables → Actions** 更新。

### 机器人推送版本提交失败？

如果 `main` 配置了分支保护，默认 `GITHUB_TOKEN` 可能无法直接推送版本提交。需要选择以下一种方式：

1. 在分支保护中允许 GitHub Actions 机器人绕过；
2. 使用具有 `contents: write` 权限的 PAT 或 GitHub App Token，并替换 workflow 中的 `GITHUB_TOKEN`。

### 新包首次发布注意什么？

确保 npm 包名未被占用且归属 `@banmao` scope。首次发布必须使用 npm token；OIDC Trusted Publishing 只能用于已经存在的包。
