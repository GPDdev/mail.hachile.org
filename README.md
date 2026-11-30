# Hachmail 邮箱申请

<div align="center"><img alt="桌面与手机浏览器检查通过" src="https://img.shields.io/badge/checks-browser%20verified-blue"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-green"><img alt="首发版本 1.18" src="https://img.shields.io/badge/launch-v1.18-lightgrey"><img alt="HTML、CSS 和 JavaScript" src="https://img.shields.io/badge/language-HTML%20%2F%20CSS%20%2F%20JS-orange"></div>

访客可以在线申请一个 `@hachile.org` 地址。表单把申请寄给维护者，维护者可直接回复邮件，告知后续开通安排。右上角可切换语言。[中文申请页](https://mail.hachile.org/) / [English application form](https://mail.hachile.org/en/)

[申请与收件](#申请与收件) / [本地预览](#本地预览) / [维护与贡献](#维护与贡献) / [许可证](#许可证)

## 申请与收件

1. 在「想申请的地址」填写邮箱名，例如输入 `lin.chen` 后，明信片会预览 `lin.chen@hachile.org`。
2. 填入目前可以收信的联系邮箱，点击「提交申请」。Cloudflare 接受邮件后，页面会显示提交成功。也可以展开「手动发送申请」，从常用邮箱自行寄出。
3. 维护者在 `hejiale.ai@outlook.com` 搜索「Hachmail」。两种语言的在线申请都由 `apply@hachile.org` 寄出，主题为「Hachmail 邮箱申请」，正文包含所选地址、联系邮箱和申请编号。点「回复」会带入申请人填写的地址。英文版的手动邮件模板使用主题「Hachmail mailbox application」。

此阶段仅受理申请。分配地址、登录邮箱和收发个人邮件有待接入邮箱托管服务。联系邮箱由申请人自填，尚未验证归属。申请内容通过邮件保存在维护者的收件箱中，本站没有申请数据库。同一页面重试同一份申请会沿用申请编号，方便识别重复来信。

## 本地预览

在仓库根目录启动静态服务器。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

打开 [本地预览](http://127.0.0.1:8000/) 可检查地址预览、窄屏布局和手动邮件模板。线上接口接收来自正式站点的提交。本地可用 Node.js 22 或更新版本运行接口测试，测试使用模拟的邮件绑定。

```sh
node --test worker/handler.test.mjs
```

## 维护与贡献

| 文件 | 用途 |
| --- | --- |
| index.html、en/index.html | 中英文页面、语言切换、收件地址、申请主题和手动填写模板 |
| apply.js、fields.mjs | 表单提交、共用地址校验、实时预览和手动邮件模板 |
| worker/handler.mjs | 接收申请、校验请求、限流并投递通知 |
| worker/wrangler.jsonc | API 域名、发信绑定、固定收件地址和频率限制 |
| worker/handler.test.mjs | 检查正常投递、输入校验、限流和邮件服务异常 |
| style.css、assets/ | 响应式版式、明信片、站点图标和本地字体 |
| CNAME | GitHub Pages 自定义域名 mail.hachile.org |

前端由 GitHub Pages 从 `main` 分支根目录发布，无构建步骤。申请接口为 `POST https://mail-api.hachile.org/api/applications`。Worker 通过 `MAIL` 绑定给固定收件人发信，并通过 `SUBMISSIONS` 限制同一来源在同一 Cloudflare 节点每分钟最多提交五次。

更新接口时，在已登录相应 Cloudflare 账户的终端，从仓库根目录部署 Worker。

```sh
npx wrangler@4.168.0 deploy --config worker/wrangler.jsonc
```

更换收件人时，先在 Cloudflare 验证目标邮箱，再同步修改 Worker 的收件地址、邮件绑定、接口测试和前端手动收件链接。上线后用一份有明确测试标记的申请检查收件与回复地址。

代码和显示问题可提交到 [GitHub Issues](https://github.com/GPDdev/mail.hachile.org/issues)。邮箱申请请使用站内入口，联系方式通过邮件发给维护者。

## 许可证

站点代码采用 [MIT 许可证](LICENSE)。随站提供的 DM Serif Text 字体采用 [SIL Open Font License 1.1](assets/OFL.txt)。
