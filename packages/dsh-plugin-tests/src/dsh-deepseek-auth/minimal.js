/**
 * dsh-deepseek-auth 用法演示：挂真实服务，读本机凭据，用账号登录真调一次大模型接口。
 * 凭据来自 $DSH_HOME/.credentials.yaml，无 mock。
 * 运行：pnpm --filter dsh-plugin-tests dsh-deepseek-auth
 */
import { Context } from '@deepseek-ai/cordis'
import DeepSeekAuth from '@deepseek-ai/dsh-deepseek-auth'
import LocalCredentialProvider from '@deepseek-ai/dsh-credentials-local'
import AuthorizationService from '@deepseek-ai/dsh-authorization'
import DeepSeekAccount from '@deepseek-ai/dsh-deepseek-account'

const ctx = new Context()
await ctx.plugin(LocalCredentialProvider, { watch: false }) // 真实文件凭据（API key 等）
await ctx.plugin(AuthorizationService)                       // 账号服务的依赖
await ctx.plugin(DeepSeekAccount)                            // 真实账号登录态
await ctx.plugin(DeepSeekAuth)

// 账号路由的 Messages 接口（Anthropic 格式），用绝对 url 让服务核对部署 origin
const url = 'https://api.deepseek.com/anthropic/v1/messages'
const request = {
  consumer: 'dsh-plugin-tests',
  accepts: ['account'], billing: 'account',
  destination: { url },
  connections: { account: { baseURL: 'https://api.deepseek.com' } },
}

// 1) 候选：不读凭据，只列出种类和要发的地址
console.log('candidates:', ctx.deepseekAuth.candidates(request).map(c => `${c.kind} → ${c.endpoint}`))

// 2) 鉴权：账号 token 来自本机账号记录（脱敏展示）
const auth = await ctx.deepseekAuth.authorize(request)
console.log('authorize:', auth && { kind: auth.kind, endpoint: auth.endpoint, headers: Object.keys(auth.headers) })

// 3) 真发一次大模型请求：把服务给的请求头加到 fetch 上
if (auth === undefined) {
  console.log('没有账号登录凭据，跳过请求')
} else {
  const response = await fetch(auth.endpoint, {
    method: 'POST',
    headers: { ...auth.headers, 'content-type': 'application/json', 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'deepseek-chat', max_tokens: 64, messages: [{ role: 'user', content: '只回复两个字：你好' }] }),
    signal: AbortSignal.timeout(30000),
  })
  console.log('HTTP', response.status)
  console.log('body:', await response.text())
}

await ctx.fiber.dispose()
