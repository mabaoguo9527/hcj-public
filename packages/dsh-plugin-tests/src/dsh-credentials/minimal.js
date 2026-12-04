/**
 * dsh-credentials 用法演示：挂上真实的文件凭据服务，读本机 $DSH_HOME/.credentials.yaml。
 * 全程无 mock，值来自本机凭据文件（环境变量 / .env 仅作回退）。
 * 运行：pnpm --filter dsh-plugin-tests dsh-credentials
 */
import { Context } from '@deepseek-ai/cordis'
import { credentialRef, credentialRefConfigured, resolveCredentialRef } from '@deepseek-ai/dsh-credentials'
import LocalCredentialProvider from '@deepseek-ai/dsh-credentials-local'

// 真正的实现，读本机文件；watch:false 避免监听让脚本挂住
const ctx = new Context()
await ctx.plugin(LocalCredentialProvider, { watch: false })
const credentials = ctx.credentials

// 1) 本机存了哪些记录（只列名字和类型，不返回值）
console.log('listRecords:', await credentials.listRecords())

// 2) 对引用做检查：是否配置、来源、脱敏预览，并真的取出值
for (const name of ['DEEPSEEK_API_KEY', 'TT_SWITCH_DEEPSEEK_HARNESS_WEB_SEARCH_API_KEY']) {
  const ref = credentialRef(name)
  const info = await credentials.describe(ref)
  const value = await resolveCredentialRef(ctx, ref) // 换成 value 即可打印明文
  console.log(name, {
    configured: await credentialRefConfigured(ctx, ref),
    source: info.source,
    masked: info.masked,
    read: value === undefined ? '(none)' : `真实值 ${value.length} 字符`,
  })
}

await ctx.fiber.dispose()
