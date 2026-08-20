---
name: winget
description: "Use when the user wants to install, upgrade, uninstall, search or manage Windows software via the Windows Package Manager (winget): 'install X', 'what versions of X', 'update my apps', 'list installed packages', 'uninstall X', 'export/import my package list'. Drives the winget CLI through the winget_* tools."
---

# winget：Windows 软件包管理

通过 Windows Package Manager (winget) 在 Windows 上安装/升级/卸载/搜索软件。
本技能通过 dsh-winget 插件暴露的 9 个 `winget_*` 工具驱动。

## 什么时候用

- 用户要求安装/升级/卸载 Windows 软件（"帮我装 VS Code"、"更新所有软件"）
- 查询软件信息、可用版本、已安装列表
- 导出/导入软件清单（换机迁移）
- 固定（pin）某个软件的版本

## 工具速查

| 工具 | 行为 |
|---|---|
| `winget_search` | 搜索软件（用 query 或 id；精确 ID 用 `exact`） |
| `winget_show` | 查看单个软件详情（版本/来源/安装器类型） |
| `winget_install` | 安装软件（**会改变系统，先确认**） |
| `winget_upgrade` | 升级指定软件；不带 ID 则列出可用升级，`all=true` 升级全部 |
| `winget_list` | 列出已安装软件，可筛选/导出 |
| `winget_uninstall` | 卸载软件（**会删除软件，必须确认**） |
| `winget_export` / `winget_import` | 导出/导入软件清单 JSON |
| `winget_pin` | 管理版本固定（add/list/remove） |

## 常用流程

```text
# 1. 搜索（不确定 ID 时）
winget_search query=<名称或关键字>

# 2. 确认详情
winget_show id=<PackageId>          # 例如 Microsoft.VisualStudioCode

# 3. 安装（先向用户确认）
winget_install id=<PackageId> silent=true

# 4. 升级全部
winget_upgrade all=true

# 5. 卸载（必须确认）
winget_uninstall id=<PackageId>
```

## 安全规则（重要）

- **install / uninstall / upgrade --all 会改变系统**——执行前先向用户确认，特别是 uninstall。
- 优先用**精确 Package ID**（`Microsoft.VisualStudioCode`）而不是模糊名字；搜到多个结果时先 `show` 确认。
- **msstore 来源**（Microsoft Store 应用）与 **winget 来源**（社区仓库）不同：商店应用安装用 `source=msstore`，其余用 `source=winget`。
- winget 无结构化输出（本版本），工具返回表格文本；解析时注意表头行和分隔线。
- 安装可能需要管理员权限或 UAC 弹窗；非交互模式（已默认开启）在无权限时会返回错误，如实告知用户。
- 导出的 JSON 含已安装软件清单（可能含敏感软件名），导入前确认来源可信。

## 验证

```powershell
winget --version
winget search --query vscode
```

## 配置（cordis.yml）

```yaml
- insert:
    - id: winget
      name: './src/index.js'
      config:
        wingetPath: winget
        alwaysAcceptAgreements: true
        timeoutMs: 600000
```
