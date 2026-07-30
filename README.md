# 古迹时空导游静态演示版

这是“古迹时空导游 App”的独立公开演示版本。它仅使用 HTML、CSS 和原生 JavaScript，无需安装依赖、启动服务器或连接外部 API。

## 本地运行

双击 `index.html` 即可在浏览器中打开。页面使用相对路径加载同目录下的 `styles.css`、`data.js` 和 `app.js`。

## 演示功能

- 推荐景点、景点列表和景点详情；
- 本地图片选择、预览及模拟景点识别；
- 寺庙内部对象的手动区域选择与二维码流程模拟；
- 区域限定的模拟候选对象；
- 浏览器原生语音朗读；
- 本地预设的模拟 AI 问答；
- `zone` 网址参数直达区域页面；
- 手机竖屏和电脑浏览器响应式布局。

所有识别结果、对象资料及问答均为产品演示内容，不代表真实 AI 识别或正式知识结论。

## GitHub Pages 部署

本目录应作为一个独立 GitHub 仓库的根目录上传。仓库中的 `.github/workflows/deploy-pages.yml` 会在 `main` 分支发生推送时自动部署，也支持从 GitHub Actions 页面手动运行。

首次部署前，在仓库的 **Settings → Pages** 中将 **Build and deployment** 来源设置为 **GitHub Actions**。工作流无需 npm 或构建步骤，直接发布仓库根目录。

部署后网址通常为：

    https://用户名.github.io/仓库名/

区域参数测试链接：

- `https://用户名.github.io/仓库名/?zone=ZONE-001`
- `https://用户名.github.io/仓库名/?zone=ZONE-002`
- `https://用户名.github.io/仓库名/?zone=ZONE-003`

## 更新网站

修改本仓库中的静态文件并推送到 `main` 分支，工作流会自动重新发布。也可以在 GitHub 的 **Actions → Deploy GitHub Pages → Run workflow** 中手动部署。

## 公开发布提醒

GitHub Pages 网站可被公开访问。上传前请再次确认仓库中没有密钥、密码、个人资料、未授权素材或内部文档。
