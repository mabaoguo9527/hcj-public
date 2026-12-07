# dsh-plugin-tests

DSH 插件相关的测试代码。每个插件一个 `src/<插件名>/` 子目录（名字与 npm 包名一致，去掉 `@deepseek-ai/` 前缀），放可独立运行的演示与验证脚本。

## 目录结构

```
src/
├── dsh-llm/              # @deepseek-ai/dsh-llm：服务挂载、适配器注册、流式调用
├── dsh-deepseek-auth/    # @deepseek-ai/dsh-deepseek-auth：候选种类、请求鉴权、路由连接
├── dsh-credentials/      # @deepseek-ai/dsh-credentials：挂真实文件服务，读本机凭据（无 mock）
├── dsh-deepseek-account/ # @deepseek-ai/dsh-deepseek-account：真实账号状态、平台资料/余额
├── dsh-authorization/    # @deepseek-ai/dsh-authorization：注册流程并真跑一次授权（临时凭据文件）
├── dsh-llm-deepseek-api-key/  # @deepseek-ai/dsh-llm-deepseek-api-key：注册 deepseek-official 路由，真拉官方模型清单并流式调用
└── dsh-llm-deepseek-account/  # @deepseek-ai/dsh-llm-deepseek-account：注册 deepseek-account 路由，用本机账号 token 真调接口
```

## 运行

```sh
pnpm run test:dsh                                          # 仓库根（会跑全部插件的入口脚本）
pnpm --filter dsh-plugin-tests dsh-llm                     # 只跑 dsh-llm
pnpm --filter dsh-plugin-tests dsh-deepseek-auth           # 只跑 dsh-deepseek-auth
pnpm --filter dsh-plugin-tests dsh-credentials             # 只跑 dsh-credentials（读本机真实凭据）
pnpm --filter dsh-plugin-tests dsh-deepseek-account        # 只跑 dsh-deepseek-account（真调平台接口）
pnpm --filter dsh-plugin-tests dsh-authorization           # 只跑 dsh-authorization（真实注册/提交/撤销）
pnpm --filter dsh-plugin-tests dsh-llm-deepseek-api-key    # 只跑 API-key 路由（真拉官方 /models + 真发一次请求）
pnpm --filter dsh-plugin-tests dsh-llm-deepseek-account    # 只跑账号路由（用本机账号 token 真拉 /models + 真发一次请求）
```

## 依赖说明

`@deepseek-ai/*` 的包不在公网 npm 上，这里用 `link:` 指向本地 deepseek-harness checkout 的构建产物
（需要先在 checkout 里 `pnpm build:lib`）。换 checkout 或改用 registry 版本时，改
`package.json` 里的 `link:` 路径后重新 `pnpm install`。
