// 部署配置示例 —— 复制为本目录下的 deploy.config.local.mjs 并填写真实服务器信息
// 注意：deploy.config.local.mjs 已被 .gitignore 忽略，不会提交到仓库
// 认证方式：系统 OpenSSH 免密（ssh key），无需配置密码
export default {
  host: 'your.server.ip',
  port: 22,
  user: 'root',
  remotePath: '/www/wwwroot/www.example.com',
  localDir: 'dist',
}
