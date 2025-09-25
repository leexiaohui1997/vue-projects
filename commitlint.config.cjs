module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 类型枚举
    'type-enum': [
      2,
      'always',
      [
        'feat', // 新功能
        'fix', // 修复 bug
        'docs', // 文档变更
        'style', // 代码格式（不影响功能，例如空格、分号等）
        'refactor', // 代码重构（既不是新增功能，也不是修复 bug）
        'perf', // 性能优化
        'test', // 增加测试
        'chore', // 构建过程或辅助工具的变动
        'ci', // CI 配置文件和脚本的变动
        'build', // 构建系统或外部依赖的变动
        'revert' // 回滚之前的 commit
      ]
    ],
    // 类型不能为空
    'type-empty': [2, 'never'],
    // 类型必须小写
    'type-case': [2, 'always', 'lower-case'],
    // 主题不能为空
    'subject-empty': [2, 'never'],
    // 主题必须小写开头
    'subject-case': [
      2,
      'never',
      ['sentence-case', 'start-case', 'pascal-case', 'upper-case']
    ],
    // 主题结尾不能有句号
    'subject-full-stop': [2, 'never', '.'],
    // 主题最大长度
    'subject-max-length': [2, 'always', 100],
    // 主题最小长度
    'subject-min-length': [2, 'always', 5],
    // 正文每行最大长度
    'body-max-line-length': [2, 'always', 100],
    // 页脚每行最大长度
    'footer-max-line-length': [2, 'always', 100]
  }
}
