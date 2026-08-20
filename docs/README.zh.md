# dsh-winget 文档

## 快速上手

1. 确认 winget 可用：`winget --version`
2. 在 profile 的 `cordis.patch.yml` 插入插件（见根 README）
3. 启动 dsh 后向 agent 提问："用 winget_search 搜索 git，然后 winget_show 看详情"

## 工具与命令对照

| dsh 工具 | winget 命令 | 说明 |
|---|---|---|
| `winget_search` | `search` | 搜索（query/id/name/moniker/tag） |
| `winget_show` | `show` | 详情 |
| `winget_install` | `install` | 安装（需确认） |
| `winget_upgrade` | `upgrade` | 升级单个或全部 |
| `winget_list` | `list` | 已安装列表 |
| `winget_uninstall` | `uninstall` | 卸载（需确认） |
| `winget_export` | `export` | 导出清单 JSON |
| `winget_import` | `import` | 从清单安装 |
| `winget_pin` | `pin` | 版本固定 |

## 常见场景

### 搜索并安装

```text
winget_search query=vscode
winget_show id=Microsoft.VisualStudioCode
winget_install id=Microsoft.VisualStudioCode silent=true
```

### 批量升级

```text
winget_upgrade            # 先列出可用升级
winget_upgrade all=true   # 确认后全部升级
```

### 换机迁移

```text
winget_export output=C:\packages.json includeVersions=true
# 新机器上：
winget_import importFile=C:\packages.json
```

### 固定版本（防止被 upgrade 覆盖）

```text
winget_pin action=add id=7zip.7zip
winget_pin action=list
winget_pin action=remove id=7zip.7zip
```

## 常见问题

- **需要管理员权限**：非交互模式无法弹 UAC，安装会失败并返回错误——建议用户以管理员身份运行 dsh，或手动安装。
- **msstore 包**：`source=msstore` 的包部分需要登录微软账号。
- **输出是表格**：winget 无 JSON 输出，解析时跳过表头与分隔线。
