#!/usr/bin/env node

import { spawn } from 'child_process'
import { join, resolve } from 'path'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  rmSync
} from 'fs'
import { createReadStream, createWriteStream } from 'fs'
import { readdir } from 'fs/promises'
import archiver from 'archiver'
import yauzl from 'yauzl'
import inquirer from 'inquirer'

/**
 * 基础命令类
 */
class BaseCommand {
  constructor(name, description) {
    this.name = name
    this.description = description
  }

  /**
   * 验证应用是否存在
   */
  validateApp(appName) {
    const appPath = resolve(process.cwd(), 'apps', appName)

    if (!existsSync(appPath)) {
      console.error(`错误: 应用 "${appName}" 不存在于 apps/ 目录中`)
      return false
    }

    const packageJsonPath = join(appPath, 'package.json')
    if (!existsSync(packageJsonPath)) {
      console.error(`错误: 应用 "${appName}" 中没有找到 package.json 文件`)
      return false
    }

    return appPath
  }

  /**
   * 在指定目录执行命令
   */
  async executeCommand(command, args, cwd) {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd,
        stdio: 'inherit',
        shell: true
      })

      child.on('error', error => {
        console.error(`执行错误: ${error.message}`)
        reject(error)
      })

      child.on('close', code => {
        resolve(code)
      })
    })
  }

  /**
   * 执行命令 - 子类需要实现
   */
  async execute(_args) {
    throw new Error('子类必须实现 execute 方法')
  }
}

/**
 * Dev 命令
 */
class DevCommand extends BaseCommand {
  constructor() {
    super('dev', '启动开发服务器')
  }

  async execute(args) {
    const appName = args[0]

    if (!appName) {
      console.log('用法: pnpm dev <app-name>')
      console.log('例如: pnpm dev example')
      return 1
    }

    const appPath = this.validateApp(appName)
    if (!appPath) {
      return 1
    }

    console.log(`正在启动应用: ${appName}`)
    console.log(`工作目录: ${appPath}`)

    try {
      const code = await this.executeCommand('pnpm', ['dev'], appPath)
      return code
    } catch (error) {
      return 1
    }
  }
}

/**
 * Build 命令
 */
class BuildCommand extends BaseCommand {
  constructor() {
    super('build', '构建应用')
  }

  async execute(args) {
    const appName = args[0]

    if (!appName) {
      console.log('用法: pnpm build <app-name>')
      console.log('例如: pnpm build example')
      return 1
    }

    const appPath = this.validateApp(appName)
    if (!appPath) {
      return 1
    }

    console.log(`正在构建应用: ${appName}`)
    console.log(`工作目录: ${appPath}`)

    try {
      const code = await this.executeCommand('pnpm', ['build'], appPath)
      return code
    } catch (error) {
      return 1
    }
  }
}

/**
 * Preview 命令
 */
class PreviewCommand extends BaseCommand {
  constructor() {
    super('preview', '预览构建后的应用')
  }

  async execute(args) {
    const appName = args[0]

    if (!appName) {
      console.log('用法: pnpm preview <app-name>')
      console.log('例如: pnpm preview example')
      return 1
    }

    const appPath = this.validateApp(appName)
    if (!appPath) {
      return 1
    }

    console.log(`正在预览应用: ${appName}`)
    console.log(`工作目录: ${appPath}`)

    try {
      const code = await this.executeCommand('pnpm', ['preview'], appPath)
      return code
    } catch (error) {
      return 1
    }
  }
}

/**
 * Lint 命令
 */
class LintCommand extends BaseCommand {
  constructor() {
    super('lint', '运行 ESLint 检查代码质量')
  }

  async execute(args) {
    const fixFlag = args.includes('--fix')

    console.log('正在检查整个项目的代码质量...')
    console.log(`工作目录: ${process.cwd()}`)

    try {
      const lintArgs = [
        'eslint',
        '--no-error-on-unmatched-pattern',
        'apps/**/*.{ts,vue}',
        'scripts/**/*.js',
        '*.vue'
      ]
      if (fixFlag) {
        lintArgs.push('--fix')
      }

      const code = await this.executeCommand('npx', lintArgs, process.cwd())
      return code
    } catch (error) {
      return 1
    }
  }
}

/**
 * Format 命令
 */
class FormatCommand extends BaseCommand {
  constructor() {
    super('format', '使用 Prettier 格式化代码')
  }

  async execute(args) {
    const checkFlag = args.includes('--check')

    console.log('正在格式化整个项目的代码...')
    console.log(`工作目录: ${process.cwd()}`)

    try {
      const formatArgs = [
        'prettier',
        '--no-error-on-unmatched-pattern',
        'apps/**/*.{ts,vue,css}',
        'scripts/**/*.js',
        '*.json',
        'tsconfig*.json'
      ]
      if (checkFlag) {
        formatArgs.push('--check')
      } else {
        formatArgs.push('--write')
      }

      const code = await this.executeCommand('npx', formatArgs, process.cwd())
      return code
    } catch (error) {
      return 1
    }
  }
}

/**
 * Create 命令
 */
class CreateCommand extends BaseCommand {
  constructor() {
    super('create:app', '从模板创建新应用')
  }

  /**
   * 获取可用的模板列表
   */
  getAvailableTemplates() {
    const templatesDir = resolve(process.cwd(), 'templates')
    if (!existsSync(templatesDir)) {
      return []
    }

    try {
      const files = readdirSync(templatesDir)
      return files
        .filter(file => file.endsWith('.zip'))
        .map(file => file.replace('.zip', ''))
    } catch (error) {
      console.warn('警告: 无法读取模板目录:', error.message)
      return []
    }
  }

  /**
   * 交互式选择模板
   */
  async selectTemplate(templates) {
    if (templates.length === 1) {
      console.log(`使用唯一可用模板: ${templates[0]}`)
      return templates[0]
    }

    const { selectedTemplate } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedTemplate',
        message: '请选择要使用的模板:',
        choices: templates.map(template => ({
          name: template,
          value: template
        })),
        default: templates[0]
      }
    ])

    return selectedTemplate
  }

  /**
   * 解压 ZIP 文件到指定目录
   */
  extractZip(zipPath, extractPath) {
    return new Promise((resolve, reject) => {
      yauzl.open(zipPath, { lazyEntries: true }, (err, zipfile) => {
        if (err) {
          reject(err)
          return
        }

        zipfile.readEntry()
        zipfile.on('entry', entry => {
          if (/\/$/.test(entry.fileName)) {
            // 目录条目
            const dirPath = join(extractPath, entry.fileName)
            if (!existsSync(dirPath)) {
              mkdirSync(dirPath, { recursive: true })
            }
            zipfile.readEntry()
          } else {
            // 文件条目
            zipfile.openReadStream(entry, (err, readStream) => {
              if (err) {
                reject(err)
                return
              }

              const filePath = join(extractPath, entry.fileName)
              const dirPath = join(filePath, '..')

              // 确保目录存在
              if (!existsSync(dirPath)) {
                mkdirSync(dirPath, { recursive: true })
              }

              const writeStream = createWriteStream(filePath)
              readStream.pipe(writeStream)

              writeStream.on('close', () => {
                zipfile.readEntry()
              })

              writeStream.on('error', reject)
            })
          }
        })

        zipfile.on('end', () => {
          resolve()
        })

        zipfile.on('error', reject)
      })
    })
  }

  /**
   * 更新 package.json 中的 name 字段
   */
  updatePackageJson(packageJsonPath, newName) {
    try {
      const content = readFileSync(packageJsonPath, 'utf-8')
      const packageJson = JSON.parse(content)
      packageJson.name = newName
      writeFileSync(
        packageJsonPath,
        `${JSON.stringify(packageJson, null, 2)}\n`
      )
    } catch (error) {
      throw new Error(`更新 package.json 失败: ${error.message}`)
    }
  }

  async execute(args) {
    const appName = args[0]

    if (!appName) {
      console.log('用法: pnpm create:app <app-name>')
      console.log('例如: pnpm create:app my-app')
      return 1
    }

    // 检查应用是否已存在
    const appPath = resolve(process.cwd(), 'apps', appName)
    if (existsSync(appPath)) {
      console.error(`错误: 应用 "${appName}" 已存在于 apps/ 目录中`)
      return 1
    }

    // 获取可用模板
    const templates = this.getAvailableTemplates()
    if (templates.length === 0) {
      console.error('错误: 没有找到可用的模板')
      console.log('请先使用 pnpm archive <template-name> 创建模板')
      return 1
    }

    console.log(`找到 ${templates.length} 个可用模板:`)
    templates.forEach((template, index) => {
      console.log(`  ${index + 1}. ${template}`)
    })

    // 交互式选择模板
    const selectedTemplate = await this.selectTemplate(templates)
    console.log(`\n✅ 已选择模板: ${selectedTemplate}`)

    try {
      // 创建应用目录
      mkdirSync(appPath, { recursive: true })

      // 解压模板
      const templatePath = resolve(
        process.cwd(),
        'templates',
        `${selectedTemplate}.zip`
      )
      console.log('正在解压模板...')
      await this.extractZip(templatePath, appPath)

      // 更新 package.json
      const packageJsonPath = join(appPath, 'package.json')
      if (existsSync(packageJsonPath)) {
        console.log('正在更新 package.json...')
        this.updatePackageJson(packageJsonPath, appName)
      }

      console.log(`✅ 应用 "${appName}" 创建成功!`)
      console.log(`📁 应用路径: ${appPath}`)
      console.log('\n下一步:')
      console.log(`  cd apps/${appName}`)
      console.log('  pnpm install')
      console.log('  pnpm dev')

      return 0
    } catch (error) {
      console.error('❌ 创建应用时发生错误:', error.message)

      // 清理已创建的目录
      if (existsSync(appPath)) {
        rmSync(appPath, { recursive: true, force: true })
      }

      return 1
    }
  }
}

/**
 * Archive 命令
 */
class ArchiveCommand extends BaseCommand {
  constructor() {
    super('archive', '将应用打包为压缩包')
  }

  /**
   * 读取 .gitignore 文件并解析忽略规则
   */
  parseGitignore(gitignorePath) {
    if (!existsSync(gitignorePath)) {
      return []
    }

    const content = readFileSync(gitignorePath, 'utf-8')
    return content
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#'))
      .map(line => {
        // 处理 glob 模式
        if (line.startsWith('/')) {
          return line.substring(1) // 移除开头的 /
        }
        if (line.endsWith('/')) {
          return `${line}**` // 目录匹配所有子文件
        }
        return line
      })
  }

  /**
   * 检查文件是否应该被忽略
   */
  shouldIgnore(filePath, ignorePatterns) {
    const relativePath = filePath.replace(`${process.cwd()}/`, '')

    return ignorePatterns.some(pattern => {
      // 处理不同的忽略模式
      if (pattern.includes('*')) {
        // 将 glob 模式转换为正则表达式
        const regexPattern = pattern
          .replace(/\*\*/g, '.*') // ** 匹配任意路径
          .replace(/\*/g, '[^/]*') // * 匹配除 / 外的任意字符
          .replace(/\./g, '\\.') // 转义点号
        const regex = new RegExp(`^${regexPattern}$`)
        return regex.test(relativePath)
      }

      // 精确匹配或路径包含匹配
      if (pattern.startsWith('/')) {
        return relativePath === pattern.substring(1)
      }

      if (pattern.endsWith('/')) {
        return relativePath.startsWith(pattern)
      }

      return relativePath.includes(pattern)
    })
  }

  /**
   * 递归读取目录并收集文件
   */
  async collectFiles(dirPath, ignorePatterns, basePath = '') {
    const files = []

    try {
      const entries = await readdir(dirPath, { withFileTypes: true })

      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name)
        const relativePath = join(basePath, entry.name)

        // 检查是否应该忽略
        if (this.shouldIgnore(fullPath, ignorePatterns)) {
          continue
        }

        if (entry.isDirectory()) {
          // 递归处理子目录
          const subFiles = await this.collectFiles(
            fullPath,
            ignorePatterns,
            relativePath
          )
          files.push(...subFiles)
        } else {
          // 添加文件
          files.push({
            path: fullPath,
            relativePath
          })
        }
      }
    } catch (error) {
      console.warn(`警告: 无法读取目录 ${dirPath}: ${error.message}`)
    }

    return files
  }

  async execute(args) {
    const appName = args[0]

    if (!appName) {
      console.log('用法: pnpm archive <app-name>')
      console.log('例如: pnpm archive example')
      return 1
    }

    const appPath = this.validateApp(appName)
    if (!appPath) {
      return 1
    }

    console.log(`正在打包应用: ${appName}`)
    console.log(`应用路径: ${appPath}`)

    try {
      // 创建 templates 目录
      const templatesDir = resolve(process.cwd(), 'templates')
      if (!existsSync(templatesDir)) {
        mkdirSync(templatesDir, { recursive: true })
      }

      // 读取 .gitignore 规则
      const gitignorePath = join(appPath, '.gitignore')
      const ignorePatterns = this.parseGitignore(gitignorePath)

      // 如果没有 .gitignore，使用根目录的
      if (ignorePatterns.length === 0) {
        const rootGitignore = join(process.cwd(), '.gitignore')
        const rootIgnorePatterns = this.parseGitignore(rootGitignore)
        ignorePatterns.push(...rootIgnorePatterns)
      }

      console.log(`忽略规则: ${ignorePatterns.length} 条`)

      // 收集要打包的文件
      console.log('正在收集文件...')
      const files = await this.collectFiles(appPath, ignorePatterns)
      console.log(`找到 ${files.length} 个文件`)

      // 创建压缩包
      const zipPath = join(templatesDir, `${appName}.zip`)
      const output = createWriteStream(zipPath)
      const archive = archiver('zip', {
        zlib: { level: 9 } // 最高压缩级别
      })

      return new Promise((resolve, reject) => {
        output.on('close', () => {
          console.log(`✅ 打包完成: ${zipPath}`)
          console.log(
            `📦 压缩包大小: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`
          )
          resolve(0)
        })

        archive.on('error', err => {
          console.error('❌ 打包失败:', err.message)
          reject(err)
        })

        archive.pipe(output)

        // 添加文件到压缩包
        files.forEach(file => {
          const fileStream = createReadStream(file.path)
          archive.append(fileStream, { name: file.relativePath })
        })

        archive.finalize()
      })
    } catch (error) {
      console.error('❌ 打包过程中发生错误:', error.message)
      return 1
    }
  }
}

/**
 * 命令注册表
 */
class CommandRegistry {
  constructor() {
    this.commands = new Map()
    this.registerDefaultCommands()
  }

  /**
   * 注册默认命令
   */
  registerDefaultCommands() {
    this.register(new DevCommand())
    this.register(new BuildCommand())
    this.register(new PreviewCommand())
    this.register(new CreateCommand())
    this.register(new ArchiveCommand())
    this.register(new LintCommand())
    this.register(new FormatCommand())
  }

  /**
   * 注册命令
   */
  register(command) {
    this.commands.set(command.name, command)
  }

  /**
   * 获取命令
   */
  get(name) {
    return this.commands.get(name)
  }

  /**
   * 获取所有命令
   */
  getAll() {
    return Array.from(this.commands.values())
  }

  /**
   * 显示帮助信息
   */
  showHelp() {
    console.log('可用的命令:')
    this.getAll().forEach(command => {
      console.log(`  ${command.name.padEnd(10)} - ${command.description}`)
    })
    console.log('\n用法:')
    console.log('  pnpm dev <app-name>     - 启动开发服务器')
    console.log('  pnpm build <app-name>   - 构建应用')
    console.log('  pnpm preview <app-name> - 预览构建后的应用')
    console.log('  pnpm create:app <app-name> - 从模板创建新应用')
    console.log('  pnpm archive <app-name> - 将应用打包为压缩包')
    console.log('  pnpm lint [--fix]       - 检查整个项目的代码质量')
    console.log('  pnpm format [--check]   - 格式化整个项目的代码')
    console.log('\n例如: pnpm dev example')
    console.log('例如: pnpm create:app my-app')
    console.log('例如: pnpm archive example')
    console.log('例如: pnpm lint --fix')
  }
}

/**
 * 主程序
 */
async function main() {
  const args = process.argv.slice(2)
  const commandName = args[0]
  const commandArgs = args.slice(1)

  const registry = new CommandRegistry()

  if (!commandName) {
    registry.showHelp()
    process.exit(1)
  }

  const command = registry.get(commandName)
  if (!command) {
    console.error(`错误: 未知命令 "${commandName}"`)
    console.log('')
    registry.showHelp()
    process.exit(1)
  }

  try {
    const exitCode = await command.execute(commandArgs)
    process.exit(exitCode)
  } catch (error) {
    console.error('执行命令时发生错误:', error.message)
    process.exit(1)
  }
}

// 运行主程序
main()
