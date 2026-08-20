// dsh-winget — Windows Package Manager (winget) integration for DeepSeek Harness.
//
// Exposes winget to the dsh agent as native tools: search, show, install,
// upgrade, list, uninstall, export/import, pin and update-all. All commands
// run through the dsh shell executor with non-interactive flags so they work
// headlessly. Note: winget has no structured output in this build, so tools
// return the plain table text for the model to read.

import Schema from '@deepseek-ai/schemastery'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'winget'

export const inject = ['tools', 'shell']

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export const Config = Schema.object({
  wingetPath: Schema.string()
    .default('winget')
    .description('Path to winget.exe (default: winget on PATH)'),
  alwaysAcceptAgreements: Schema.boolean()
    .default(true)
    .description('Pass --accept-package-agreements --accept-source-agreements (required for headless installs)'),
  timeoutMs: Schema.number()
    .default(600_000)
    .description('Per-call timeout in ms (installs can be slow; default 10 min)'),
})

// ---------------------------------------------------------------------------
// Command builder
// ---------------------------------------------------------------------------

function buildCommand(config, args, extraFlags = []) {
  const winget = config.wingetPath || 'winget'
  const parts = [winget]
  // first positional = subcommand
  if (args.command) parts.push(args.command)
  // common flags
  if (config.alwaysAcceptAgreements) {
    parts.push('--accept-package-agreements', '--accept-source-agreements')
  }
  parts.push('--disable-interactivity')
  // per-command arguments
  if (args.id) parts.push('--id', args.id)
  if (args.query) parts.push('--query', args.query)
  if (args.name) parts.push('--name', args.name)
  if (args.moniker) parts.push('--moniker', args.moniker)
  if (args.tag) parts.push('--tag', args.tag)
  if (args.exact) parts.push('--exact')
  if (args.source) parts.push('--source', args.source)
  if (args.version) parts.push('--version', args.version)
  if (args.force) parts.push('--force')
  if (args.silent) parts.push('--silent')
  if (args.scope === 'user') parts.push('--scope', 'user')
  if (args.scope === 'machine') parts.push('--scope', 'machine')
  if (args.output) parts.push('--output', args.output)
  if (args.importFile) parts.push('--import-file', args.importFile)
  if (args.limitOutput) parts.push('--limit-output')
  parts.push(...extraFlags)
  return parts.join(' ')
}

function renderOutput(_args, value) {
  return [{ type: 'text', text: value }]
}

// ---------------------------------------------------------------------------
// Plugin entry
// ---------------------------------------------------------------------------

export function apply(ctx, config = {}) {
  const shell = ctx.shell

  const tools = [
    {
      name: 'winget_search',
      description:
        'Search the Windows Package Manager for packages. Returns a table of name/ID/version/source. Prefer --exact with a known ID.',
      parameters: {
        query: { type: 'string', description: 'Search query (name or partial ID)' },
        id: { type: 'string', description: 'Search by package ID (e.g. Microsoft.VisualStudioCode)' },
        name: { type: 'string', description: 'Search by package name' },
        moniker: { type: 'string', description: 'Search by moniker (e.g. vscode)' },
        tag: { type: 'string', description: 'Search by tag' },
        source: { type: 'string', description: 'Source to search: winget | msstore' },
        limitOutput: { type: 'boolean', description: 'Limit output to the first few matches' },
      },
      build: (a) => buildCommand(config, { command: 'search', ...a }),
    },
    {
      name: 'winget_show',
      description:
        'Show detailed information about a package (versions, source, installer type, etc).',
      parameters: {
        id: { type: 'string', description: 'Package ID (e.g. Microsoft.VisualStudioCode)', required: true },
        version: { type: 'string', description: 'Specific version to show' },
        source: { type: 'string', description: 'Source' },
        exact: { type: 'boolean', description: 'Use exact match' },
      },
      build: (a) => buildCommand(config, { command: 'show', ...a }),
    },
    {
      name: 'winget_install',
      description:
        'Install a package. For MS Store apps the source is usually msstore; for everything else winget. This changes the system — confirm with the user first when in doubt.',
      parameters: {
        id: { type: 'string', description: 'Package ID to install', required: true },
        version: { type: 'string', description: 'Specific version to install' },
        source: { type: 'string', description: 'Source: winget | msstore' },
        silent: { type: 'boolean', description: 'Silent install (no UI)' },
        scope: { type: 'string', enum: ['user', 'machine'], description: 'Install scope' },
        force: { type: 'boolean', description: 'Force reinstall/overwrite' },
        exact: { type: 'boolean', description: 'Exact ID match' },
      },
      build: (a) => buildCommand(config, { command: 'install', ...a }),
    },
    {
      name: 'winget_upgrade',
      description:
        'Upgrade a specific package to the latest version, or list all available upgrades with no ID.',
      parameters: {
        id: { type: 'string', description: 'Package ID to upgrade (omit to list available upgrades)' },
        all: { type: 'boolean', description: 'Upgrade all packages with available updates' },
        source: { type: 'string', description: 'Source' },
        exact: { type: 'boolean', description: 'Exact ID match' },
      },
      build: (a) => {
        const args = { command: 'upgrade', ...a }
        if (a.all) {
          return buildCommand(config, args, ['--all'])
        }
        return buildCommand(config, args)
      },
    },
    {
      name: 'winget_list',
      description:
        'List installed packages. Optionally filter by name/ID or export to a file.',
      parameters: {
        query: { type: 'string', description: 'Filter by name or ID substring' },
        id: { type: 'string', description: 'Filter by exact ID' },
        source: { type: 'string', description: 'Source filter' },
        output: { type: 'string', description: 'Export the list to this file path' },
      },
      build: (a) => buildCommand(config, { command: 'list', ...a }),
    },
    {
      name: 'winget_uninstall',
      description:
        'Uninstall a package. This removes software from the system — always confirm with the user first.',
      parameters: {
        id: { type: 'string', description: 'Package ID to uninstall', required: true },
        source: { type: 'string', description: 'Source' },
        exact: { type: 'boolean', description: 'Exact ID match' },
        silent: { type: 'boolean', description: 'Silent uninstall' },
      },
      build: (a) => buildCommand(config, { command: 'uninstall', ...a }),
    },
    {
      name: 'winget_export',
      description:
        'Export the installed package list to a JSON file (usable later with import).',
      parameters: {
        output: { type: 'string', description: 'Output file path (e.g. C:\\packages.json)', required: true },
        includeVersions: { type: 'boolean', description: 'Include installed versions in the export' },
      },
      build: (a) => {
        const args = { command: 'export', output: a.output }
        const extra = []
        if (a.includeVersions) extra.push('--include-versions')
        return buildCommand(config, args, extra)
      },
    },
    {
      name: 'winget_import',
      description:
        'Install all packages from a previously exported JSON file.',
      parameters: {
        importFile: { type: 'string', description: 'Path to the JSON file to import', required: true },
        ignoreUnavailable: { type: 'boolean', description: 'Skip packages not found in sources' },
        ignoreVersions: { type: 'boolean', description: 'Install latest versions instead of pinned ones' },
      },
      build: (a) => {
        const extra = []
        if (a.ignoreUnavailable) extra.push('--ignore-unavailable')
        if (a.ignoreVersions) extra.push('--ignore-versions')
        return buildCommand(config, { command: 'import', importFile: a.importFile }, extra)
      },
    },
    {
      name: 'winget_pin',
      description:
        'Pin a package so winget upgrade skips it (or list/unpin existing pins).',
      parameters: {
        action: { type: 'string', enum: ['add', 'list', 'remove'], description: 'Pin action', required: true },
        id: { type: 'string', description: 'Package ID (required for add/remove)' },
        version: { type: 'string', description: 'Version to pin (optional; defaults to current)' },
      },
      build: (a) => {
        const args = { command: 'pin', ...a }
        if (a.action === 'list') delete args.id
        // winget pin <action> [--id ...] — action is a positional, not a flag
        const parts = [config.wingetPath || 'winget', 'pin', a.action]
        if (config.alwaysAcceptAgreements) {
          parts.push('--accept-package-agreements', '--accept-source-agreements')
        }
        parts.push('--disable-interactivity')
        if (a.id) parts.push('--id', a.id)
        if (a.version) parts.push('--version', a.version)
        return parts.join(' ')
      },
    },
  ]

  for (const t of tools) {
    ctx.tools.register(
      defineTool({
        name: t.name,
        description: t.description,
        parameters: t.parameters,
        output: { schema: { type: 'string' }, render: renderOutput },
        async execute(args, exec) {
          const command = t.build(args || {})
          try {
            const result = await shell.run({
              command,
              timeoutMs: config.timeoutMs,
              signal: exec?.signal,
            })
            const status = result?.exitCode ?? 'signal'
            const stdout = typeof result?.stdout === 'string' ? result.stdout : ''
            const stderr = typeof result?.stderr === 'string' ? result.stderr : ''
            const tail = [stdout, stderr].filter(Boolean).join('\n').trim()
            return [
              `[winget ${t.name}] exit=${status}`,
              tail ? tail.slice(0, 60_000) : '(no output)',
            ].join('\n')
          } catch (err) {
            return `[winget ${t.name}] command failed: ${err?.message || String(err)}`
          }
        },
      }),
    )
  }

  ctx.logger?.info?.('[dsh-winget] registered 9 winget tools (search/show/install/upgrade/list/uninstall/export/import/pin)')
}
