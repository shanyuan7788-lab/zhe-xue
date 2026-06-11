# 你的精神底色：中西哲学家人格测评

本项目包含《你的精神底色：中西哲学家人格测评》的 JSON 数据与手机端优先网页测评页面。页面文件位于 `哲学/`，内容从上一级 `src/data/` 下的 JSON 文件读取，不直接解析 Word。

## 数据文件

数据文件位于上一级目录的 `src/data/`：

- `questions.json`：21 道测评题与平衡修正版计分。
- `results.json`：14 位主结果、免费页内容、3 个隐藏副倾向付费结果。
- `variantMap.json`：14 位主结果对应的隐藏副倾向映射。
- `scoringRules.json`：主结果列表、隐藏副倾向规则、并列处理信息与传播感优先级。

## 图片资源

网页统一使用 `哲学/assets/images/` 下的图片。

当前已接入：

- `assets/images/result-kongzi.png`
- `assets/images/result-mengzi.png`
- `assets/images/result-laozi.png`
- `assets/images/result-zhuangzi.png`
- `assets/images/result-wangyangming.png`
- `assets/images/result-huineng.png`
- `assets/images/result-socrates.png`
- `assets/images/result-plato.png`
- `assets/images/result-kant.png`
- `assets/images/result-nietzsche.png`
- `assets/images/result-camus.png`
- `assets/images/result-schopenhauer.png`
- `assets/images/result-sartre.png`
- `assets/images/result-beauvoir.png`

免费结果页会根据主结果直接展示对应图片；图片下方保留模拟解锁按钮。完整付费报告页仍从 `results.json` 动态读取文字内容。

如果后续要补充图片，请放在 `哲学/assets/images/`：

- 最终封面图：`cover.png`
- 哲学家免费结果图：`result-英文名.png`，例如 `result-nietzsche.png`、`result-laozi.png`

当前 `assets/images/cover.png` 不存在，首页会回退使用项目内原封面图 `封面1.png`。

## 本地启动

不要直接双击 `index.html` 打开。页面需要读取 `src/data/` 里的 JSON，浏览器在 `file://` 模式下会拦截 JSON 读取。

Windows 最简单启动方式：

1. 打开文件夹：

```text
D:\单缘\Desktop\ai书法探索\codex做调查问卷\哲学
```

2. 在这个文件夹空白处右键，选择“在终端中打开”。

3. 输入：

```bash
npm.cmd run start
```

4. 浏览器打开终端输出的地址，默认是：

```text
http://127.0.0.1:5174
```

页面实际地址也可以直接打开：

```text
http://127.0.0.1:5174/哲学/index.html
```

## 检查脚本

运行：

```bash
npm.cmd run validate:data
```

检查通过时会输出：

```text
数据检查通过。
```

## 测试不同结果

正常测试：从首页开始，完成 21 道题即可进入免费结果页，再点击 `¥3.9 解锁我的完整精神底色报告` 模拟解锁完整报告。

快速测试：页面加载后，在浏览器控制台运行：

```js
window.__testResult("庄子", "老子")
window.__testResult("苏格拉底", "柏拉图")
window.__testResult("波伏娃", "萨特")
window.__testResult("尼采", "王阳明")
```

第一个参数是主结果，第二个参数是隐藏副倾向。隐藏副倾向可省略，省略时会使用该主结果下的第一个预设副倾向。

## GitHub Pages

如果要上传 GitHub Pages，请提交 `index.html`、`哲学/index.html`、`哲学/style.css`、`哲学/script.js`、`哲学/assets/images/`、`src/data/`、`scripts/` 和相关 `package.json`。发布目录选择仓库根目录即可。
