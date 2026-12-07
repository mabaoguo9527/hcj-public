/**
 * dsh-llm-deepseek-api-key 用法演示：真实挂载 LLM 服务 + 文件凭据服务 + ctx.deepseekAuth + 本插件，
 * 用本机 DEEPSEEK_API_KEY 真调官方接口：
 *   1. 向 ctx.llm 注册 provider 路由 deepseek-official；
 *   2. 真发 GET https://api.deepseek.com/models 拉官方模型清单；
 *   3. 真发一次 Messages 流式请求（极短回复，会真实计费）。
 * 全程无 mock。运行：pnpm --filter dsh-plugin-tests dsh-llm-deepseek-api-key
 */
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import LlmRuntime from '@deepseek-ai/dsh-llm'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import LocalCredentialProvider from '@deepseek-ai/dsh-credentials-local'
import DeepSeekAuth from '@deepseek-ai/dsh-deepseek-auth'
import * as ApiKeyRoute from '@deepseek-ai/dsh-llm-deepseek-api-key'

const ctx = new Context()
await ctx.plugin(LlmRuntime)
await ctx.plugin(LocalCredentialProvider, { watch: false }) // 真实文件凭据（$DSH_HOME/.credentials.yaml）
await ctx.plugin(DeepSeekAuth)                              // 本插件的 inject 依赖
await ctx.plugin(ApiKeyRoute, { reasoningEffort: 'low' })   // 官方 API-key 路由

// 1) 插件注册了什么：provider 路由 + 可配置目录项 + 在 deepseekAuth 里登记的凭据种类
console.log('listProviders:', ctx.llm.listProviders())
console.log('listConfigurableProviders:', ctx.llm.listConfigurableProviders())
console.log("routeKind('deepseek-official'):", ctx.deepseekAuth.routeKind('deepseek-official'))

// 2) 凭据来源（只打印脱敏预览，不打印明文）
const info = await ctx.credentials.describe(credentialRef('DEEPSEEK_API_KEY'))
console.log('DEEPSEEK_API_KEY:', { source: info.source, masked: info.masked })

// 3) 真实模型清单：默认目录 + 官方端点时走 GET https://api.deepseek.com/models
const models = await ctx.llm.listModels('deepseek-official')
console.log('listModels:', models)
assert.ok(models.length > 0, '官方清单应至少返回一个模型；没有 API key 时会返回空数组')

// 4) 精确模型能力（上下文窗口、推理档位等）
const model = models[0].id
console.log('resolveModelInfo:', await ctx.llm.resolveModelInfo('deepseek-official', model))

// 5) 真发一次流式请求
console.log(`\n--- stream deepseek-official/${model} ---`)
const chunks = []
for await (const chunk of ctx.llm.stream({
  provider: 'deepseek-official',
  model,
  maxTokens: 64,
  messages: [{ role: 'user', content: [{ type: 'text', text: 'reply with ok' }] }],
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
