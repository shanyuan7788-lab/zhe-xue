# 你的精神底色：中西哲学家人格测评

这是一个手机端优先的静态网页测评。页面、JSON 数据和图片资源都已放在当前仓库内，可部署到 Vercel。

## 项目文件

- `index.html`：网页入口
- `script.js`：页面渲染、答题和计分逻辑
- `style.css`：页面样式
- `src/data/`：四个 JSON 数据文件
- `assets/images/`：14 张免费结果页图片
- `封面1.png`：首页封面
- `vercel.json`：Vercel 静态部署配置

## 本地启动

在当前文件夹打开终端：

```powershell
npm.cmd run start
```

然后访问：

```text
http://127.0.0.1:5174/哲学/index.html
```

不要直接双击 `index.html`，浏览器的 `file://` 模式可能阻止 JSON 读取。

## Vercel 部署

1. 将当前 `哲学` 文件夹中的最新改动提交并推送到 GitHub。
2. 在 Vercel 导入该 GitHub 仓库。
3. Framework Preset 选择 `Other`。
4. Root Directory 保持仓库根目录，不要填写 `哲学`。
5. Build Command 留空。
6. Output Directory 使用 `.`。
7. 点击 Deploy。

部署后直接打开 Vercel 提供的域名根地址，例如：

```text
https://你的项目名.vercel.app/
```

不要在 Vercel 域名后添加 `/哲学/index.html`。

## 数据说明

网页从仓库内的以下文件读取内容：

- `src/data/questions.json`
- `src/data/results.json`
- `src/data/variantMap.json`
- `src/data/scoringRules.json`

如果以后更新上一级项目中的 JSON，需要同步更新当前仓库的 `src/data/`。
