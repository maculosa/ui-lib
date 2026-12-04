#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const CHANGESET_DIR = join(root, '.changeset')
const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const includePrivate = args.includes('--include-private')
const sinceOverride = readOption('--since')

/**
 * @typedef {Object} PackageInfo
 * @property {string} name 包名，例如 @banmao/procomponent
 * @property {string} dir 相对仓库根目录的包路径，例如 packages/procomponent
 * @property {string} version 当前 package.json 中的版本
 * @property {boolean} isPrivate 是否为 private 包
 */

/**
 * 读取命令行选项值。
 * @param {string} name 选项名，例如 --since
 * @returns {string | undefined} 选项值；未提供时返回 undefined
 */
function readOption(name) {
  const index = args.indexOf(name)
  if (index < 0) return undefined
  return args[index + 1]
}

/**
 * 执行 git 命令并返回去除首尾空白的标准输出。
 * @param {string[]} gitArgs git 参数列表
 * @returns {string} 命令输出
 * @throws {Error} git 命令不存在或执行失败时抛出异常
 */
function git(gitArgs) {
  return execFileSync('git', gitArgs, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  }).trim()
}

/**
 * 扫描 packages/* 下的所有包。
 * @returns {PackageInfo[]} 包信息列表
 * @throws {Error} package.json 无法解析时抛出异常
 */
function readPackages() {
  return readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const dir = join('packages', entry.name)
      const manifest = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'))
      return {
        name: manifest.name,
        dir,
        version: manifest.version,
        isPrivate: manifest.private === true,
      }
    })
    .filter((pkg) => Boolean(pkg.name))
}

/**
 * 查找包最近一次修改 package.json 中 version 字段的提交，作为自动汇总基线。
 * 相比全局 tag，它能覆盖“已升版本但未打 tag”和“发布失败后补跑”的场景。
 * @param {string} packageDir 相对仓库根目录的包路径
 * @returns {string | null} 基线提交哈希；找不到时返回 null
 */
function findVersionBaseline(packageDir) {
  const hash = git([
    'log',
    '-1',
    '--format=%H',
    '-G^  "version":',
    '--',
    join(packageDir, 'package.json'),
  ])
  return hash || null
}

/**
 * 获取基线之后只改动指定包目录的非合并提交。
 * @param {string | null} baseline 基线提交哈希；为 null 时使用仓库首个提交
 * @param {string} packageDir 相对仓库根目录的包路径
 * @returns {Array<{ hash: string, message: string }>} 提交列表，新提交在前
 */
function readCommitsSince(baseline, packageDir) {
  const range = baseline ? `${baseline}..HEAD` : 'HEAD'
  const output = git([
    'log',
    '--no-merges',
    range,
    '--format=%H%x1f%B%x1e',
    '--',
    packageDir,
  ])
  if (!output) return []

  return output
    .split('\x1e')
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const separator = record.indexOf('\x1f')
      return {
        hash: record.slice(0, separator),
        message: record.slice(separator + 1).trim(),
      }
    })
}

/**
 * 判断单条提交对应的版本级别。
 * @param {string} message 完整提交信息
 * @returns {'major' | 'minor' | 'patch' | null} 版本级别；null 表示不触发发布
 */
function classifyCommit(message) {
  const subject = message.split('\n')[0] ?? ''
  const match = /^([a-zA-Z]+)(?:\([^)]*\))?(!)?:\s*.+$/.exec(subject.trim())
  const type = match?.[1]?.toLowerCase()
  const breaking = match?.[2] === '!' || /^BREAKING[ -]CHANGE:/m.test(message)

  if (breaking) return 'major'
  if (type && ['chore', 'ci', 'docs', 'style', 'test'].includes(type)) return null
  if (type === 'feat') return 'minor'

  // 非约定式提交和 fix/perf/refactor/build/revert 等均按 patch 处理，避免漏发。
  return 'patch'
}

/**
 * 合并多个版本级别，取最高优先级。
 * @param {Array<'major' | 'minor' | 'patch'>} bumps 版本级别列表
 * @returns {'major' | 'minor' | 'patch' | null} 最高级别；空列表返回 null
 */
function highestBump(bumps) {
  if (bumps.includes('major')) return 'major'
  if (bumps.includes('minor')) return 'minor'
  return bumps.length > 0 ? 'patch' : null
}

/**
 * 解析已有 changeset，找出已经被人工声明覆盖的包。
 * @returns {Set<string>} 已有 changeset 中的包名集合
 */
function readPackagesWithPendingChangeset() {
  const files = readdirSync(CHANGESET_DIR)
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
  const packages = new Set()

  for (const file of files) {
    const content = readFileSync(join(CHANGESET_DIR, file), 'utf8')
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1] ?? ''
    for (const match of frontmatter.matchAll(
      /['"]?([^'":\s]+)['"]?\s*:\s*(?:major|minor|patch)/g,
    )) {
      packages.add(match[1])
    }
  }

  return packages
}

/**
 * 生成单个包的 changeset 文件内容。
 * @param {PackageInfo} pkg 包信息
 * @param {'major' | 'minor' | 'patch'} bump 版本级别
 * @param {Array<{ hash: string, message: string }>} commits 纳入汇总的提交
 * @returns {string} changeset Markdown 内容
 */
function renderChangeset(pkg, bump, commits) {
  const maxEntries = 20
  const entries = commits.slice(0, maxEntries)
  const lines = entries.map((commit) => {
    const subject = commit.message.split('\n')[0].trim()
    return `- ${subject}`
  })
  if (commits.length > maxEntries) {
    lines.push(`- 其余 ${commits.length - maxEntries} 条提交已省略`)
  }

  return `---\n"${pkg.name}": ${bump}\n---\n\n${lines.join('\n')}\n`
}

/**
 * 为缺少 changeset 的包生成待发布声明。
 * @returns {void}
 * @throws {Error} git 历史读取或文件写入失败时抛出异常
 */
function main() {
  const packages = readPackages()
  const covered = readPackagesWithPendingChangeset()
  const shortSha = git(['rev-parse', '--short=8', 'HEAD'])
  let generatedCount = 0

  for (const pkg of packages) {
    if (pkg.isPrivate && !includePrivate) {
      console.log(`跳过 ${pkg.name}：private 包不发布到 npm`)
      continue
    }
    if (covered.has(pkg.name)) {
      console.log(`跳过 ${pkg.name}：已有待发布 changeset`)
      continue
    }

    const baseline = sinceOverride ?? findVersionBaseline(pkg.dir)
    const commits = readCommitsSince(baseline, pkg.dir)
      .map((commit) => ({ ...commit, bump: classifyCommit(commit.message) }))
      .filter((commit) => commit.bump !== null)
    const bump = highestBump(commits.map((commit) => commit.bump))
    if (!bump) continue

    const content = renderChangeset(pkg, bump, commits)
    const filename = `auto-${basename(pkg.dir)}-${shortSha}.md`
    const filepath = join(CHANGESET_DIR, filename)

    if (dryRun) {
      console.log(`\n[dry-run] 将生成 .changeset/${filename}（${bump}，${commits.length} 条提交）`)
      console.log(content)
    } else {
      writeFileSync(filepath, content, 'utf8')
      console.log(`已生成 .changeset/${filename}：${pkg.name} ${bump}`)
    }
    generatedCount += 1
  }

  if (generatedCount === 0) console.log('没有需要自动生成的 changeset')
}

const isEntrypoint =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isEntrypoint) {
  try {
    main()
  } catch (error) {
    console.error(`自动生成 changeset 失败：${error.message}`)
    process.exit(1)
  }
}

export { classifyCommit, highestBump, readPackages, readCommitsSince }
