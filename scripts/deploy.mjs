// 将本地 dist 目录部署到远程服务器（参考 bieyuan/scripts/deploy.mjs 的前端部署流程）
// 使用系统 OpenSSH 免密连接（ssh/scp），无需在配置中保存密码
// 使用方式：pnpm run deploy  （自动先构建）
//           pnpm run deploy:upload  （仅上传已有 dist）
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.join(__dirname, '..')

let config
try {
  config = (await import('./deploy.config.local.mjs')).default
} catch (e) {
  console.error('❌ 缺少部署配置文件 scripts/deploy.config.local.mjs')
  console.error('   请参考 docs/scripts/deploy.config.example.mjs 创建')
  process.exit(1)
}

const { host, port = 22, user = 'root', remotePath, localDir = 'dist' } = config
const scpTarget = `${user}@${host}`
const sshOpts = `-o StrictHostKeyChecking=no -p ${port}`
const scpOpts = `-o StrictHostKeyChecking=no -P ${port}`
const localAbs = path.join(projectRoot, localDir)
const shell = process.platform === 'win32' ? 'cmd.exe' : '/bin/bash'

const sh = (cmd) => execSync(cmd, { stdio: 'inherit', shell })

// ── 1. 确保 ssh key 存在（不存在则生成 ed25519）──
const keyPath = path.join(os.homedir(), '.ssh', 'id_ed25519')
if (!fs.existsSync(keyPath)) {
  fs.mkdirSync(path.dirname(keyPath), { recursive: true })
  sh(`ssh-keygen -t ed25519 -N "" -f "${keyPath}" -q`)
  console.log('ℹ 已生成 ssh key，请手动将公钥加入服务器 ~/.ssh/authorized_keys')
}

// ── 2. 测试免密连接 ──
try {
  execSync(`ssh ${sshOpts} -o BatchMode=yes -o ConnectTimeout=10 ${scpTarget} "echo connected"`, {
    stdio: 'pipe',
    shell,
  })
  console.log(`✅ SSH 免密已连接 ${user}@${host}`)
} catch {
  console.error('❌ SSH 免密连接失败')
  console.error('   请执行一次手动登录完成公钥注入：')
  console.error(`   ssh ${user}@${host}`)
  console.error('   登录后将本机公钥（~/.ssh/id_ed25519.pub）追加到服务器 ~/.ssh/authorized_keys')
  process.exit(1)
}

// ── 3. 检查本地产物 ──
if (!fs.existsSync(path.join(localAbs, 'index.html'))) {
  console.error(`❌ 未找到 ${localDir}/index.html，请先执行 pnpm run docs:build`)
  process.exit(1)
}

// ── 4. tar 打包 dist ──
console.log('📦 打包本地产物...')
const tgzTmp = path.join(projectRoot, '.deploy-dist.tgz')
if (fs.existsSync(tgzTmp)) fs.rmSync(tgzTmp)
sh(`tar -czf "${tgzTmp}" -C "${localAbs}" .`)
const sizeMB = (fs.statSync(tgzTmp).size / 1024 / 1024).toFixed(2)
console.log(`   打包完成：${sizeMB} MB`)

// ── 5. 远程清理 + 上传 tgz + 解压 ──
const remoteTgz = `${remotePath}/.deploy-dist.tgz`
console.log(`🌐 上传并部署到 ${remotePath} ...`)

// 清理远程目录（保留宝塔特殊文件 .user.ini / .well-known / nginx），然后上传 tgz 解压
const cleanup = `find ${remotePath} -mindepth 1 -maxdepth 1 ! -name .user.ini ! -name .well-known ! -name nginx -exec rm -rf {} +`
sh(`ssh ${sshOpts} ${scpTarget} "mkdir -p ${remotePath} && ${cleanup}"`)

// 上传
sh(`scp ${scpOpts} "${tgzTmp}" ${scpTarget}:${remoteTgz}`)

// 远程解压 + 清理 tgz
sh(`ssh ${sshOpts} ${scpTarget} "tar -xzf ${remoteTgz} -C ${remotePath} && rm -f ${remoteTgz}"`)

// 本地清理 tgz
fs.rmSync(tgzTmp, { force: true })

console.log(`🎉 部署完成 → ${user}@${host}:${remotePath}`)
