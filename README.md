# 阴阳师 OAS · DSH 左侧入口插件

把 OnmyojiAutoScript 的本地控制台接进 DeepSeek Harness：左侧栏新增「阴阳师 OAS」鸟居入口，
主区域提供 **值守 / 账号 / 定时 / 执行记录 / 设备 / 诊断**。在值守页点账号可查看进度与守护设置，点下次定时可查看该账号的计划。
任务库支持拖到账号队列，也可以点任务、选账号和次数后提交。支持组队的任务可直接指定队长和队员设备，两边都排到队首后才一起提交。
组队派发需要后端报告 `team_queue` 能力。游戏内邀请使用 OAS 的邀请设置；魂土·仅战斗需要先在游戏内组好队。
OAS 检查、更新与回滚在「诊断」。

插件本身是纯前端 + Host 路由的 DSH bundle，**不包含 Python/FastAPI/OAS 源码**，
也不硬编码任何本机目录；控制台地址可配置，因此可以从 GitHub 安装到任意机器。

## 环境要求

- DeepSeek Harness（Web profile）。
- 在「诊断」安装并启动服务，默认地址为 `http://127.0.0.1:8787`。
- 开发时可配置控制台仓库目录，用于同步 OAS、检查镜像与创建基线。

## 从 GitHub 安装

先把本目录作为独立仓库推到 GitHub（见下方「发布到 GitHub」），然后：

```text
plugin_manager install_bundle target="github:githubdadada/dsh-onmyoji-oas#main"
```

或使用完整 URL：

```text
plugin_manager install_bundle target="https://github.com/githubdadada/dsh-onmyoji-oas.git"
```

安装后刷新 DSH 页面，左侧栏出现「阴阳师 OAS」入口。

> 仓库根目录必须就是本包根目录（`package.json` 在仓库根），不要上传整个父项目。

## 更新插件（加载上游更新）

DSH 的 `plugin_manager` 没有单独的 update 动作；更新 = 移除旧包 + 安装新版本：

```text
plugin_manager remove_bundle target="@local/dsh-onmyoji-console"
plugin_manager install_bundle target="github:githubdadada/dsh-onmyoji-oas#main"
```

建议用 tag 固定版本，升级时换 tag：

```text
plugin_manager remove_bundle target="@local/dsh-onmyoji-console"
plugin_manager install_bundle target="github:githubdadada/dsh-onmyoji-oas#v1.5.1"
```

若结果返回 `restart-required`（替换已运行的包且未启用 HMR），重启 DSH 后生效。
新装、启用和替换后的页面通常刷新一次即可加载新的 Client bundle。

## 配置控制台

插件按以下优先级读取配置（前者覆盖后者）：

1. `~/.dsh/onmyoji-oas.json`
2. 环境变量 `ONMYOJI_CONSOLE_URL` / `ONMYOJI_ROOT` / `ONMYOJI_OAS_ROOT` / `ONMYOJI_OAS_MIRROR` / `ONMYOJI_OAS_BRANCH` / `ONMYOJI_BASELINE_DIR` / `ONMYOJI_BACKEND_DIR` / `ONMYOJI_CONSOLE_BUNDLE` / `ONMYOJI_LOCAL_LLM_URL`
3. 插件行的 `config.consoleUrl` / `config.root` / `config.oasRoot` / `config.oasMirrorUrl` / `config.oasBranch` / `config.baselineDir` / `config.backendDir` / `config.consoleBundleUrl` / `config.localLlmUrl`（在 profile patch 里覆盖）

```json
{
  "consoleUrl": "http://127.0.0.1:8787",
  "root": "/absolute/path/to/OAS-console",
  "oasRoot": "/absolute/path/to/OAS-console/OAS",
  "oasMirrorUrl": "https://github.com/githubdadada/OnmyojiAutoScript.git",
  "oasBranch": "dev",
  "baselineDir": "/Users/you/.dsh/onmyoji-oas/baselines",
  "backendDir": "/Users/you/.dsh/onmyoji-oas/backend",
  "consoleBundleUrl": "https://github.com/githubdadada/onmyoji-backend/releases/latest/download/console-backend-{platform}.tar.gz",
  "localLlmUrl": "https://github.com/githubdadada/onmyoji-backend/releases/download/local-llm-v1.0.0/local-llm-{platform}.tar.gz"
}
```

- `consoleUrl`：控制台后端地址；支持 `http` / `https`，也可带路径前缀。
- `root`：控制台仓库目录，必须包含 `start.sh` 与 `web/server.py`，供 OAS 同步和开发工具使用。
- `oasRoot`：OAS 的 git 仓库；默认取 `<root>/OAS`。下载/更新与基线都基于它。
- `oasMirrorUrl`：你的 GitHub OAS 镜像地址；下载/更新只从这个镜像拉取，不依赖上游是否存活。
  默认 `https://github.com/githubdadada/OnmyojiAutoScript.git`；如果你用别的仓库，
  改 `index.js` 的 `DEFAULT_OAS_MIRROR`，或在配置里覆盖。本机测试可先指向
  `file:///…/data/oas_mirror.git`。
- `oasBranch`：镜像分支，默认 `dev`。
- `baselineDir`：基线存放目录；默认 `~/.dsh/onmyoji-oas/baselines`。
- `backendDir`：便携后端安装目录；默认 `~/.dsh/onmyoji-oas/backend`。
- `consoleBundleUrl`：便携后端包地址；`{platform}` 会替换为 `darwin-arm64` / `win32-x64` 等。
- `consoleBundleSha256`（环境变量 `ONMYOJI_CONSOLE_SHA256`）：可信的核心包 SHA256。当前 darwin-arm64 内置下文校验值；其他平台或更换包内容时须明确配置。只更换 CDN 地址、文件内容不变时沿用同一 SHA；发布新内容须同步更新校验值，不能使用下载响应自身提供的 hash 当信任来源。
- `localLlmUrl`：可选本地 LLM 运行时模块地址；不装不影响核心 OAS 功能。
- 修改配置文件后需要重新加载插件（或重启 DSH）才会生效。

## OAS 镜像下载/更新

诊断页的「OAS 运行时」卡片：

- **下载 OAS**：从 `oasMirrorUrl` 克隆到 `oasRoot`（默认 `<root>/OAS`）。
  目标目录非空时不会覆盖；已存在 `.git` 时不会重复下载。
- **检查更新**：`git fetch <mirror> <branch>` 后比较落后/领先提交，不改工作区。
- **更新到最新**：只做 `--ff-only` 合并；有未提交的**跟踪文件**改动时拒绝更新，
  未跟踪文件（例如自定义任务目录）不会阻止更新。
- 仓库更新完成后，运行 `./product/sync_oas.sh` 应用到服务。

这条链路只认你配置的 GitHub 镜像：即使 gitcode 原仓库删除，用户仍可从你的镜像下载和更新。

## 建立你的 GitHub OAS 镜像

先在 GitHub 建一个空仓库（例如 `githubdadada/OnmyojiAutoScript`），然后用本地完整镜像推送：

```bash
cd /Users/psd/Documents/mimo-onmyoji-OAS/data/oas_mirror.git

git remote add github git@github.com:githubdadada/OnmyojiAutoScript.git
git push github 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*'
```

镜像包含完整提交历史（当前约 87MB）。之后定期从 gitcode 同步并推回 GitHub：
上游还存活时，这样能保证 GitHub 上始终有一份“删除前最新”的完整历史。项目里已带同步脚本：

```bash
scripts/oas_mirror_sync.sh
```

脚本等价于：

```bash
git -C /Users/psd/Documents/mimo-onmyoji-OAS/data/oas_mirror.git \
  fetch https://gitcode.com/OnmyojiAutoScript/OnmyojiAutoScript.git \
  '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*'
git -C /Users/psd/Documents/mimo-onmyoji-OAS/data/oas_mirror.git \
  push github 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*'
```

更稳妥的做法是在镜像仓库里加一个定时 GitHub Action，在上游还存活时定期把 gitcode 同步过来；
上游删除后，仓库里仍保留最后一次同步的完整历史。插件基线作为第二层保险。

## 安装服务

插件不依赖 `.app`。它下载一个**便携后端包** `console-backend-<platform>.tar.gz`，
解压到 `backendDir` 并启动；包内是 Python runtime + 控制台 + OAS + adb，
用户不需要装 Python、也不需要 macOS 应用。

- 打开「诊断」或离线首页安装；macOS arm64 核心约 534MiB。
- 安装与启动分开；完整校验、暂存解压并切换成功后，再点「启动后端」。当前已连接其他服务时不启动第二个便携后端。
- 当前安装器拒绝覆盖完整安装；不提供一键升级/降级承诺。修复不完整安装时原程序文件保留在 `backups/`，数据与模块目录不参与切换；不能把备份存在等同于自动恢复完成。
- 包内布局：`runtime/`、`console/`、`platform-tools/`、`run.sh`、`manifest.json`。
  Windows 包用 `runtime/python.exe`，同样布局。

当前已构建 macOS 精简包（**534MB，已移除本地 LLM**：无 torch/transformers，控制台自动回退本地规则引擎）：

```bash
dist/console-backend-darwin-arm64.tar.gz
```

> v1.4.0 是全量包（含本地 LLM，736MB）；v1.5.0 起默认包不再包含本地 LLM。
> 需要本地 LLM 时使用下文可选组件，无需回退旧全量包。

把它作为 GitHub Release 资产上传到默认仓库：

```bash
gh release create v1.5.0 dist/console-backend-darwin-arm64.tar.gz \
  --repo githubdadada/onmyoji-backend \
  --title "console backend v1.5.0 (no local LLM)"
```

默认下载地址是：

```text
https://github.com/githubdadada/onmyoji-backend/releases/latest/download/console-backend-{platform}.tar.gz
```

`{platform}` 会按机器替换为 `darwin-arm64`、`win32-x64` 等；也可以用
`consoleBundleUrl` 覆盖。Windows 包按同一布局构建（Windows Python runtime +
console + OAS + `platform-tools/adb.exe`）。

国内 COS 镜像（实测约 48MB/s；1.6.1 精简包 464MiB）：

```text
https://1020732200-1253141165.cos.ap-guangzhou.myqcloud.com/oas/1.6.1/console-backend-darwin-arm64-local-20261106-182303.tar.gz
SHA256: 1c6472043a20e0d895c92320485a3deb2560f5b2ea419e893f6f5ba4581b8129
```

把它填到 `consoleBundleUrl`，或更新 core-index 的 `url` 即可；本版本以 COS 为主源。

### 可选组件（按需下载）

核心包**不包含**本地 LLM。需要时在插件「诊断 → 可选组件」安装 `local-llm`：

- 大小约 **157MB**：torch / transformers / accelerate 等运行时依赖。
- **模型文件不在组件内**：可放到 `<backendDir>/console/Qwen_Qwen2.5-1.5B-Instruct`，
  并确保模型文件完整。
- 安装只表示文件到位；便携后端启动时挂载依赖，UI 区分安装状态与当前进程的挂载状态。模块仍不包含模型，也不代表模型已加载。
- 先停止便携后端再移除组件；核心、模块安装及进程维护互斥。源码后端不会通过便携模块目录自动获得依赖。
- 组件安装在 `<backendDir>/modules/local-llm/1.0.0`，后端启动时自动加入 `PYTHONPATH`；
  不安装不影响 OAS 日常任务。

```text
腾讯云: http://124.221.0.251/oas/local-llm-darwin-arm64.tar.gz
GitHub: https://github.com/githubdadada/onmyoji-backend/releases/download/local-llm-v1.0.0/local-llm-darwin-arm64.tar.gz
SHA256: 9c61384bd903a00caafb9f9e9ee2005e2c56bc6a041969d4544d8d41f9cfc21b
```

### 从仓库更新 OAS

将 `~/.dsh/onmyoji-oas.json` 的 `root` 指向控制台仓库。拉取或切换 `OAS/` 分支后，
在控制台仓库执行 `./product/sync_oas.sh`。服务空闲时更新并重启，启动失败时恢复原版。
`./start.sh` 调用同一套服务启停接口。需要调试时，可在源码目录执行
`./start.sh --debug 8877`，使用独立端口和临时数据目录。

## OAS 基线（离线保底）

新基线包含 HEAD 到当前工作树的 binary patch（含暂存与未暂存内容），恢复后这些内容统一作为工作树修改，不重建原暂存区分组。bundle、patch、未跟踪归档各自记录 SHA，并在克隆前校验；旧基线缺少的补丁校验值无法补推验证。有恢复警告时返回部分失败，新恢复目录保留供检查，现有 OAS 不被覆盖。

诊断页的「OAS 基线」卡片把当前 OAS 做成一份可离线恢复的快照：

- **创建基线**：`git bundle --all` 保存完整提交历史；同时保存
  `工作树 patch` 与 `未跟踪文件 tar.gz`，并写一份 manifest（commit、分支、时间、大小、SHA256）。
- **存放位置**：`~/.dsh/onmyoji-oas/baselines/`，位于插件包之外，插件升级不会丢。
- **恢复**：把基线克隆到 `OAS-restored-<时间戳>` 新目录，**不覆盖现有 OAS**；
  确认后再替换或把 `oasRoot` 指过去。
- 当前 OAS 约 2872 个提交，一份基线约 87MB；不要把 bundle 放进 npm 包，
  需要异地备份时作为 GitHub Release 资产上传即可。
- 基线是静态快照：上游仓库被删后能恢复代码和历史、继续开发；若要继续接收上游提交，
  请把 OAS 镜像/ fork 到你自己的 GitHub，并把 remote 指过去。

## 上游 OAS 更新

总览页的 OnmyojiAutoScript 卡片提供：

1. **检查更新**：只读 `git fetch` + 对比落后/领先提交，不改工作区。
2. **预览变更**：只读预览将要应用的提交、文件清单、本地脏文件与计划步骤，并生成 `confirm_token`。
3. **确认更新**：调用控制台的更新接口；更新前自动备份、stash 本地改动、ff-only 合并。
4. **回滚上一版**：恢复到更新前备份。

这些操作由控制台后端执行，要求控制台已配置 OAS 仓库；更新完成后建议重启控制台服务，
使新代码完全生效。

## 发布到 GitHub

```bash
cd dsh-plugin/onmyoji-console

git init
git add .
git commit -m "feat: standalone DSH Onmyoji OAS console plugin"
git branch -M main

# 在 GitHub 上新建一个空仓库（不要勾选 README），然后：
git remote add origin git@github.com:githubdadada/dsh-onmyoji-oas.git
git push -u origin main
```

有 `gh` 且已登录时可直接：

```bash
gh repo create dsh-onmyoji-oas --public --source=. --remote=origin --push
```

发版本：

```bash
git tag v1.5.1
git push origin v1.5.1
```

然后即可用 `#v1.1.0` 安装。

> 包名目前是 `@local/dsh-onmyoji-console`。从 GitHub 安装不需要改；
> 如果以后要发 npm，把 `package.json` 的 `name` 改成你自己的 scope，并同步修改
> `client.js` 里的模块 id 与 `cordis.patch.yml` 的 `name`。

## 目录

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 半侧：同源代理 `<consoleUrl>/api/*`，管理面板服务的启停与 OAS 同步。 |
| `client.js` | Client 半侧：`sidebar.panellist` 入口 + `main` 面板；值守、账号、定时、执行记录、设备、诊断。 |
| `cordis.patch.yml` | 插件行 `onmyoji-console`。 |
| `locale/{zh,en}.json` | 插件管理页显示名称与说明。 |
| `icon.svg` | 鸟居图标。 |

## 本地校验

```bash
npm run check          # node --check index.js client.js
npm test               # 离线函数/临时归档、仓库、进程与本机端口回归，无模拟器
npm pack --dry-run     # 查看会随包发布的文件
```

## 边界

- 不嵌入 iframe；页面通过 Host 同源代理调用控制台 REST API，样式只使用 `--dsw-alias-*` 主题变量。
- 代理只暴露控制台的 `/api/*`；默认指向 `127.0.0.1`，不要把它指向不可信主机。
- OAS 同步将所选仓库的工作树应用到部署目录，启动失败时恢复上一版。
