/**
 * dsh-llm-deepseek-account 用法演示：真实挂载 LLM 服务 + 文件凭据 + 授权服务 + 账号服务 + ctx.deepseekAuth + 本插件，
 * 用本机已登录的 DeepSeek 账号 token 真调官方接口：
 *   1. 向 ctx.llm 注册 provider 路由 deepseek-account；
 *   2. 真发 GET https://api.deepseek.com/models（带账号 token）拉账号模型清单；
 *   3. 真发一次 Messages 流式请求（极短回复，会真实计费）。
 * 账号 token 来自 $DSH_HOME/.credentials.yaml 里 deepseek-account-platform/default 这条授权记录；未登录时会得到空清单。
 * 全程无 mock。运行：pnpm --filter dsh-plugin-tests dsh-llm-deepseek-account
 */
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import LlmRuntime from '@deepseek-ai/dsh-llm'
import LocalCredentialProvider from '@deepseek-ai/dsh-credentials-local'
import AuthorizationService from '@deepseek-ai/dsh-authorization'
import DeepSeekAccount from '@deepseek-ai/dsh-deepseek-account'
import DeepSeekAuth from '@deepseek-ai/dsh-deepseek-auth'
import * as AccountRoute from '@deepseek-ai/dsh-llm-deepseek-account'

const ctx = new Context()
await ctx.plugin(LlmRuntime)
await ctx.plugin(LocalCredentialProvider, { watch: false }) // 真实文件凭据（账号授权记录在这里）
await ctx.plugin(AuthorizationService)                       // 账号服务的 inject 依赖
await ctx.plugin(DeepSeekAccount)                            // 真实账号服务
await ctx.plugin(DeepSeekAuth)                               // 本插件的 inject 依赖
await ctx.plugin(AccountRoute, { reasoningEffort: 'low' })   // 账号路由

// 1) 插件注册了什么：provider 路由 + 可配置目录项 + 在 deepseekAuth 里登记的凭据种类
console.log('listProviders:', ctx.llm.listProviders())
console.log('listConfigurableProviders:', ctx.llm.listConfigurableProviders())
console.log("routeKind('deepseek-account'):", ctx.deepseekAuth.routeKind('deepseek-account'))

// 2) 本机账号登录态（只读本地记录，不发网络请求）
console.log('getState:', await ctx.deepseekAccount.getState())
console.log('getPlatformSession:', (await ctx.deepseekAccount.getPlatformSession()) && '(已登录)')

// 3) 真实模型清单：账号路由走 GET https://api.deepseek.com/models，带 x-dsh-auth-token
const models = await ctx.llm.listModels('deepseek-account')
console.log('listModels:', models)
assert.ok(models.length > 0, '账号已登录时清单应非空；未登录时插件返回空数组（ACCOUNT_SIGN_IN_REQUIRED 路由被隐藏）')

// 4) 精确模型能力（上下文窗口、推理档位等）
const model = models[0].id
console.log('resolveModelInfo:', await ctx.llm.resolveModelInfo('deepseek-account', model))

// 5) 真发一次流式请求
console.log(`\n--- stream deepseek-account/${model} ---`)
const chunks = []
for await (const chunk of ctx.llm.stream({
  provider: 'deepseek-account',
  model,
  maxTokens: 64,
  messages: [{ role: 'user', content: [{ type: 'text', text: '只回复两个字：你好' }] }],
})) {
  chunks.push(chunk)
  if (chunk.type === 'text-delta') process.stdout.write(chunk.text)
  if (chunk.type === 'reasoning-delta') process.stdout.write(`[思考] ${chunk.text}`)
}
process.stdout.write('\n')

const finish = chunks.at(-1)
assert.equal(finish?.type, 'finish', '流必须以终止 finish chunk 收尾')
if (finish.reason.kind === 'error') console.error('失败详情:', finish.reason.failure)
console.log('finish:', finish.reason, '| chunks:', chunks.length)
console.log('usage:', chunks.find(chunk => chunk.type === 'usage')?.usage)

await ctx.fiber.dispose()
