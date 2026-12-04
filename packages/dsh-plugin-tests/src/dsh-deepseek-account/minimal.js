/**
 * deepseek-account + authorization 用法演示：挂真实服务，读本机凭据并真调平台接口。
 * 凭据来自 $DSH_HOME/.credentials.yaml，无 mock；getProfile/getBalance 会真发 HTTPS 请求。
 * 运行：pnpm --filter dsh-plugin-tests dsh-deepseek-account
 */
import { Context } from '@deepseek-ai/cordis'
import LocalCredentialProvider from '@deepseek-ai/dsh-credentials-local'
import AuthorizationService from '@deepseek-ai/dsh-authorization'
import DeepSeekAccount from '@deepseek-ai/dsh-deepseek-account'

const ctx = new Context()
await ctx.plugin(LocalCredentialProvider, { watch: false }) // 真实文件凭据（本机账号授权记录）
await ctx.plugin(AuthorizationService)                       // 授权流程注册表
await ctx.plugin(DeepSeekAccount)                            // 真实账号服务

const client = { version: 'dsh-plugin-tests', locale: 'zh', timezoneOffsetSeconds: 8 * 3600 }

// 1) 账号状态与身份（只读本机记录，不发网络请求）
console.log('getState:', await ctx.deepseekAccount.getState())
console.log('getDeviceIdentity:', await ctx.deepseekAccount.getDeviceIdentity())

// 2) Platform 会话快照（含真实 token，这里脱敏展示）
const session = await ctx.deepseekAccount.getPlatformSession()
console.log('getPlatformSession:', session && {
  origin: session.origin,
  token: `${session.token.slice(0, 6)}…`,
  userId: session.userId,
})

// 3) 授权注册表：账号服务注册了浏览器登录这条流程
console.log('authorization.list:', ctx.authorization.list())

// 4) 真调平台接口（用本机 token 发 HTTPS 请求）
console.log('getProfile:', await ctx.deepseekAccount.getProfile(client))
console.log('getBalance:', await ctx.deepseekAccount.getBalance(client))

await ctx.fiber.dispose()
