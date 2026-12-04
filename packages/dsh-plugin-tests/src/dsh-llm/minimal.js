/**
 * dsh-llm 最小可运行测试：不依赖 DSH 宿主，只验证
 *   1. @deepseek-ai/dsh-llm 与 @deepseek-ai/cordis 从 link: 依赖可正常 import；
 *   2. LlmRuntime 服务挂载后 ctx.llm 可用（listProviders 为空）；
 *   3. registerAdapter + stream 的完整链路（EchoAdapter 返回终止 finish chunk）。
 *
 * 运行：pnpm --filter dsh-plugin-tests dsh-llm   （或 node src/dsh-llm/minimal.js）
 */
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
// 类形插件：default export 是 Service 子类，cordis 会 new LlmRuntime(ctx, config)
import LlmRuntime, { LlmAdapter } from '@deepseek-ai/dsh-llm'

/** 最小适配器：把统一请求翻译成 echo wire，产出统一 chunk 词表。 */
class EchoAdapter extends LlmAdapter {
  async *stream(options) {
    yield { type: 'block-start', block: { type: 'text' } }
    yield { type: 'text-delta', delta: `echo: ${JSON.stringify(options.messages.at(-1))}` }
    yield { type: 'usage', usage: { inputTokens: 0, outputTokens: 0 } }
    yield { type: 'finish', reason: { kind: 'stop' } }
  }
}

const ctx = new Context()
await ctx.plugin(LlmRuntime)

// 1) 服务挂载成功，尚无适配器
const empty = ctx.llm.listProviders()
assert.deepEqual(empty, [], '挂载后 listProviders 应为空')
console.log('✓ ctx.llm 挂载成功，初始 listProviders() =', empty)

// 2) 注册适配器
const dispose = ctx.llm.registerAdapter(['my-provider'], new EchoAdapter())
const providers = ctx.llm.listProviders()
assert.deepEqual(providers, [{ id: 'my-provider', name: 'my-provider' }])
console.log('✓ registerAdapter 后 listProviders() =', providers)

// 3) 流式调用：收集 chunk 并断言终止 chunk
const chunks = []
for await (const chunk of ctx.llm.stream({
  provider: 'my-provider',
  model: 'echo-1',
  messages: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }] }],
})) {
  chunks.push(chunk)
  if (chunk.type === 'text-delta') process.stdout.write(chunk.delta)
}
process.stdout.write('\n')

assert.equal(chunks.at(-1)?.type, 'finish', '流必须以终止 finish chunk 收尾')
assert.equal(chunks.at(-1).reason.kind, 'stop')
console.log('✓ stream() 收到', chunks.length, '个 chunk，终止 reason =', chunks.at(-1).reason.kind)

// 4) 卸载适配器后回到空注册表（随 disposer 注销）
dispose()
assert.deepEqual(ctx.llm.listProviders(), [], 'dispose 后 listProviders 应为空')
console.log('✓ dispose() 后 listProviders() =', ctx.llm.listProviders())

console.log('\nall dsh-llm tests passed')
