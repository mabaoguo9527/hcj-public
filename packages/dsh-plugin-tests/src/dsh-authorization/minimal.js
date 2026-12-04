/**
 * dsh-authorization 用法演示：挂真实凭据服务，注册一条授权流程并真跑一次。
 * 用独立的临时凭据文件读写（真实服务、真实落盘），跑完清理，不污染本机 ~/.dsh/.credentials.yaml。
 * 运行：pnpm --filter dsh-plugin-tests dsh-authorization
 */
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { credentialKey } from '@deepseek-ai/dsh-credentials'
import LocalCredentialProvider from '@deepseek-ai/dsh-credentials-local'
import AuthorizationService from '@deepseek-ai/dsh-authorization'

const dir = await mkdtemp(join(tmpdir(), 'authz-'))
const ctx = new Context()
await ctx.plugin(LocalCredentialProvider, { path: join(dir, '.credentials.yaml'), watch: false })
await ctx.plugin(AuthorizationService)

const key = credentialKey('dsh-plugin-tests', 'demo')

// 1) 注册一条授权流程：由它自己把凭据写进存储
const dispose = ctx.authorization.registerFlow({
  key,
  label: '演示登录',
  methods: [{ id: 'demo', label: '演示' }],
  async run(session) {
    session.notify({ message: '开始授权' })
    await session.prompt({ kind: 'text', message: '输入任意值' })
    await session.commit({ kind: 'grant', payload: { demo: true } })
  },
})
console.log('list:', ctx.authorization.list())
console.log('describe:', ctx.authorization.describe(key))

// 2) 真跑一次：通知和提问由调用方的界面应答，流程提交真实记录
const outcome = await ctx.authorization.begin({
  key,
  interaction: {
    notify: (n) => console.log('notice:', n.message),
    prompt: async () => 'yes',
  },
})
console.log('begin:', outcome)
console.log('committed record:', await ctx.credentials.readRecord(key))

// 3) 撤销登记后注册表为空
dispose()
console.log('after dispose:', ctx.authorization.list())

await ctx.fiber.dispose()
await rm(dir, { recursive: true, force: true })
