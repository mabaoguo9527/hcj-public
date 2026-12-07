/**
 * dsh-deepseek-auth 用法演示：挂真实服务，读本机凭据，分别用账号登录和 api-key 真调大模型接口。
 * 凭据来自 $DSH_HOME/.credentials.yaml，无 mock；请求头按原样打印，含明文密钥/token，注意别外传日志。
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

/** 打印服务给的鉴权结果，并真发一次请求。 */
async function call(label, request, extraHeaders, body) {
  console.log(`\n--- ${label} ---`)
  console.log('candidates:', ctx.deepseekAuth.candidates(request).map(c => `${c.kind} → ${c.endpoint}`))
  const auth = await ctx.deepseekAuth.authorize(request)
  console.log('authorize:', auth) // 原样打印，含明文 headers
  if (auth === undefined) { console.log('没有可用凭据，跳过请求'); return }
  const response = await fetch(auth.endpoint, {
    method: 'POST',
    headers: { ...auth.headers, 'content-type': 'application/json', ...extraHeaders },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  })
  console.log('HTTP', response.status)
  console.log('body:', await response.text())
}

// 1) 账号登录：Anthropic Messages 接口，绝对 url 让服务核对部署 origin
await call('account', {
  consumer: 'dsh-plugin-tests',
  accepts: ['account'], billing: 'account',
  destination: { url: 'https://api.deepseek.com/anthropic/v1/messages' },
  connections: { account: { baseURL: 'https://api.deepseek.com' } },
}, { 'anthropic-version': '2023-06-01' }, { model: 'deepseek-chat', max_tokens: 64, messages: [{ role: 'user', content: '只回复两个字：你好' }] })

// 2) api-key：OpenAI 兼容的 chat completions，密钥默认读本机 DEEPSEEK_API_KEY
await call('api-key', {
  consumer: 'dsh-plugin-tests',
  accepts: ['api-key'], billing: 'api-key',
  destination: { path: '/chat/completions' },
}, {}, { model: 'deepseek-chat', max_tokens: 64, messages: [{ role: 'user', content: '只回复两个字：你好' }] })

await ctx.fiber.dispose()
