---
title: Telegram API 申请出现 Too many attempts 怎么办？API ID 与 API Hash 申请排查
description: 在 my.telegram.org 申请 Telegram API ID 和 API Hash 时遇到 “Too many attempts. Please try again later” 的原因、检查步骤和安全处理方法。
canonical_url: 'https://tggsearch.github.io/docs/telegram-api-too-many-attempts.html'
categories: [ telegram ]
cover: /assets/img/guides/telegram-api-too-many-attempts.png
cover_alt: Telegram API 应用申请与临时限制排查示意图
---

在 `my.telegram.org` 的 **API development tools** 页面创建应用时，有些用户会看到：

> Too many attempts. Please try again later.

这条提示不等于 API ID 或 API Hash 填错。它可能与重复提交、账号已有应用、临时限制、网络环境或 Telegram 当前的表单校验有关。本文把 API 应用申请和 Telegram 登录验证码限制分开说明，避免把不同错误当成同一个问题。

## 先确认你申请的是什么

Telegram API 应用需要在 [my.telegram.org](https://my.telegram.org) 的 **API development tools** 中创建。成功后页面会显示 `api_id` 和 `api_hash`，它们用于 MTProto 客户端或 TDLib 初始化。

`api_id` 和 `api_hash` 不是机器人 token，也不是登录验证码。机器人 token 由 BotFather 提供，登录验证码由 Telegram 的授权流程发送。不要把 API Hash、登录验证码或账号 cookie 发给所谓的“代申请”人员。

Telegram 官方文档说明，每个手机号目前只能关联一个 API ID。先打开 [my.telegram.org/apps](https://my.telegram.org/apps)，确认这个账号是否已经有应用。已经存在应用时，应继续使用原来的凭据，不要反复创建新的应用。

## 申请 API ID 和 API Hash 的正常步骤

1. 先用官方 Telegram 应用登录目标账号，确认该手机号能正常接收 Telegram 的账号通知。
2. 打开 [my.telegram.org](https://my.telegram.org)，使用同一个账号登录。
3. 进入 **API development tools**。
4. 填写 App title 和 Short name。Short name 使用简短的英文字母或数字，避免空格、特殊符号和明显的批量注册命名。
5. 只提交一次，然后等待页面返回结果。
6. 成功后保存 `api_id` 和 `api_hash`，放进环境变量或密钥管理工具，不要提交到 Git 仓库、截图或公开聊天。

Telegram 官方说明，API 客户端必须遵守 API Terms of Service。滥发消息、伪造频道数据、批量骚扰或使用公开的 API ID，都可能触发限制甚至封禁。

## 为什么会出现 Too many attempts

Telegram 没有公开这个网页提示对应的完整判定规则。结合官方 API 文档和开发者社区反馈，常见情况包括：

### 短时间内重复提交

连续点击 Create application 不会提高成功率，反而可能延长临时限制。出现提示后先停止提交，等待一段时间再做一次完整检查。不要通过不停切换账号来测试。

### 账号已经创建过应用

一个手机号只能关联一个 API ID。先检查 `my.telegram.org/apps`，不要因为没有立刻看到表单结果就重复创建。

### 账号或网络环境触发风控

新注册账号、频繁切换国家或 IP、VPN/代理出口与手机号归属地差异较大、浏览器扩展拦截页面脚本，都可能让申请流程失败。社区报告可以作为线索，但 Telegram 没有承诺“换 IP”一定能解决问题。

### 把 API 申请错误和登录限流混淆

如果错误出现在手机号登录或验证码流程中，可能对应 `PHONE_NUMBER_FLOOD` 或 `PHONE_PASSWORD_FLOOD`。这是授权请求过多，不是 API 应用创建失败。此时不要继续重复请求验证码，应等待限制解除，并使用官方客户端完成登录。

## 建议的排查顺序

1. 关闭重复的 API 申请页面，确认登录的是目标手机号。
2. 访问 `my.telegram.org/apps`，检查是否已有 API 应用。
3. 暂停重复提交，不要连续测试多个账号。
4. 关闭 VPN、代理和可能拦截脚本的扩展，使用常用浏览器和稳定网络重新打开页面。
5. 确认 App title 和 Short name 使用简单、清晰的值，再提交一次。
6. 如果仍然提示错误，等待后再试，不要购买他人的 API 凭据或账号。

## 不建议的做法

- 不要把 `api_hash`、登录验证码或 `stel_token` 发给任何人。
- 不要把别人的 API ID 和 API Hash 当成自己的应用凭据长期使用。
- 不要用自动化脚本反复提交申请表单。
- 不要通过批量账号、批量 IP 或绕过限制的方式继续尝试。
- 不要把 `PHONE_NUMBER_FLOOD` 当成 API ID 错误处理。

## 仍然无法申请时怎么办

记录出现错误的时间、账号是否已有应用、浏览器和网络环境，然后间隔一段时间再进行一次单独尝试。若账号本身受到限制，应按 Telegram 页面提供的官方渠道处理。不要相信声称可以“立即解封”或“代拿 API Hash”的第三方服务。

如果你是使用 TDLib 或 Telethon 开发客户端，还需要继续阅读 [Telegram 创建 API 应用官方说明](https://core.telegram.org/api/obtaining_api_id)、[Telegram API Terms of Service](https://core.telegram.org/api/terms) 和 [TDLib 参数说明](https://core.telegram.org/tdlib/getting-started)。

## 需要协助时

如果你已经确认账号、网络和表单信息无误，但仍然无法完成 API 应用申请，可以点击页面右下角联系客服，获取付费的人工排查协助。我们可以帮你核对申请步骤、表单字段、账号登录状态和常见错误原因。

客服不会索要你的登录验证码、API Hash、`stel_token` 或完整账号密码，也不会承诺绕过 Telegram 风控、代为解封账号或提供他人的 API 凭据。涉及账号安全的信息请始终由你本人保管。

### 资料来源

- [Telegram 官方：Creating your Telegram Application](https://core.telegram.org/api/obtaining_api_id)
- [Telegram 官方：Telegram API Terms of Service](https://core.telegram.org/api/terms)
- [Telegram 官方：auth.sendCode 错误列表](https://core.telegram.org/method/auth.sendcode)
- [Telegram 官方：TDLib Getting Started](https://core.telegram.org/tdlib/getting-started)
- [Telethon 文档：Signing In](https://docs.telethon.dev/en/stable/basic/signing-in.html)
