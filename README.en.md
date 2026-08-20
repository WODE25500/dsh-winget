# dsh-winget

**Windows Package Manager (winget) integration for DeepSeek Harness (dsh)** —
let your dsh agent search, install, upgrade, uninstall, and import/export
Windows packages through native tools. All commands run non-interactively, so
they work headlessly.

> Independent community project, not official. Based on Microsoft's
> [winget-cli](https://github.com/microsoft/winget-cli) (MIT).

## Features

- 9 native dsh tools: `winget_search` / `winget_show` / `winget_install` /
  `winget_upgrade` / `winget_list` / `winget_uninstall` / `winget_export` /
  `winget_import` / `winget_pin`
- Bundled `SKILL.md` teaching the agent when and how to use them
- Schemastery config (`wingetPath` / `alwaysAcceptAgreements` / `timeoutMs`)
- Bundle patch layer (`cordis.patch.yml`) — drop into any profile
- Non-interactive + auto-accept agreements by default (required for headless)
- Safety-first: install/uninstall/upgrade-all descriptions tell the agent to confirm first

## Prerequisites

- DeepSeek Harness (dsh)
- Windows 10 1809+ / Windows 11 with winget (`winget --version`)

## Install

### As a bundle in a profile

```yaml
- insert:
    - id: winget
      name: './src/index.js'
      config:
        wingetPath: winget
        alwaysAcceptAgreements: true
```

### Local patch overlay

```bash
pnpm dsh web --patch ./dsh-winget/cordis.patch.yml
```

Then ask the agent: "Use winget_search to find VS Code and show its details."

## Tools

| Tool | Behavior |
|---|---|
| `winget_search` | search (query/id/name/moniker/tag) |
| `winget_show` | package details (versions/source/installer) |
| `winget_install` | install (changes the system — confirm first) |
| `winget_upgrade` | upgrade one or all (`all=true`) |
| `winget_list` | installed packages / filter / export |
| `winget_uninstall` | uninstall (confirm first) |
| `winget_export` / `winget_import` | manifest export/import |
| `winget_pin` | version pinning add/list/remove |

## Config

| Key | Default | Purpose |
|---|---|---|
| `wingetPath` | `winget` | path to winget.exe |
| `alwaysAcceptAgreements` | `true` | auto-accept package/source agreements |
| `timeoutMs` | `600000` | per-call timeout (installs can be slow) |

## Known limitations

- winget has no JSON output in this build; tools return the table text (model-readable)
- Installs requiring admin may fail (UAC cannot prompt in non-interactive mode) — the error is returned as-is
- Some msstore packages require a Microsoft account

## Layout

```
dsh-winget/
  src/index.js            # plugin entry: 9 tools + config
  skills/winget/SKILL.md  # agent skill
  docs/                   # docs
  cordis.patch.yml        # bundle patch layer
```

## License

MIT.
