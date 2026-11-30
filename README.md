# Hachmail 邮箱申请

<div align="center"><img alt="桌面与手机浏览器检查通过" src="https://img.shields.io/badge/checks-browser%20verified-blue"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-green"><img alt="首发版本 1.18" src="https://img.shields.io/badge/launch-v1.18-lightgrey"><img alt="HTML、CSS 和 JavaScript" src="https://img.shields.io/badge/language-HTML%20%2F%20CSS%20%2F%20JS-orange"></div>

访客在页面填写想申请的地址，通过自己的邮箱寄出申请。独立邮箱接入托管后，维护者可在原邮件中回复开通安排。[打开 Hachmail](https://mail.hachile.org/)

[申请与收件](#申请与收件) / [本地预览](#本地预览) / [维护与贡献](#维护与贡献) / [许可证](#许可证)

## 申请与收件

1. 访客填写邮箱名，例如输入 lin.chen 后可预览 lin.chen@hachile.org。
2. 点击「打开申请邮件」会在邮件应用中生成草稿。访客确认并发送后，申请进入维护者的收件箱。使用网页版邮箱或关闭 JavaScript 时，可展开「手动发送申请」查看收件人、主题和正文。
3. 维护者在收件邮箱 hejiale.ai@outlook.com 搜索主题「Hachmail 邮箱申请」，通过原信回复申请人。申请人的发件地址就是联系地址。

此阶段仅受理申请。地址分配、用户登录和收发信由后续邮箱托管服务提供。页面在浏览器内生成草稿，申请资料由申请人与维护者的邮箱保存。

## 本地预览

在仓库根目录启动静态服务器。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器打开 [本地预览](http://127.0.0.1:8000/)。预览草稿时可直接关闭邮件应用，只有点击邮件应用中的发送按钮才会投递申请。

## 维护与贡献

| 文件 | 用途 |
| --- | --- |
| index.html | 页面文案、收件地址、申请主题和手动填写模板 |
| apply.js | 地址校验、实时预览、邮件草稿和复制正文 |
| style.css、assets/ | 响应式版式、明信片、站点图标和本地字体 |
| CNAME | GitHub Pages 自定义域名 mail.hachile.org |

GitHub Pages 从 main 分支根目录发布，无构建依赖。更换申请收件人时，同步修改页面中收件链接的文字和目标，以及本说明。修改后应在桌面和手机页面核对草稿的收件人、主题、正文，并检查手动发送方式。

代码和显示问题可提交到 [GitHub Issues](https://github.com/GPDdev/mail.hachile.org/issues)。邮箱申请请使用站内入口，联系方式通过邮件发给维护者。

## 许可证

站点代码采用 [MIT 许可证](LICENSE)。随站提供的 DM Serif Text 字体采用 [SIL Open Font License 1.1](assets/OFL.txt)。
