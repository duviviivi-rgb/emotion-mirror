# 今日情绪镜

基于 CBT 认知行为疗法的情绪追踪与管理应用

## 功能特点

- 🪞 情绪识别与分析
- 🧠 CBT 认知模式分析
- 📊 情绪数据可视化
- 📝 历史记录追踪
- 🎯 情绪改善目标
- 💾 本地数据存储

## 部署说明

### Vercel 部署

1. Fork 或克隆此仓库
2. 访问 [vercel.com](https://vercel.com)
3. 点击 "New Project"
4. 导入此 GitHub 仓库
5. 点击 "Deploy"

### Netlify 部署

1. Fork 或克隆此仓库
2. 访问 [netlify.com](https://netlify.com)
3. 点击 "Add new site"
4. 选择 "Import an existing project"
5. 连接 GitHub 仓库并部署

### GitHub Pages 部署

1. Fork 或克隆此仓库
2. 进入仓库 Settings → Pages
3. Source 选择 `main` 分支和 `/root` 目录
4. 点击 Save，等待部署完成

## 本地运行

由于应用使用 ES6 模块，需要通过 HTTP 服务器运行：

```bash
# Python 3
python -m http.server 8080

# Node.js
npx http-server -p 8080
```

然后访问 http://localhost:8080

## 技术栈

- HTML5 + CSS3 + JavaScript (ES6+)
- Chart.js - 数据可视化
- IndexedDB - 本地数据存储
- CBT 认知行为疗法

## 注意事项

- 本应用仅供娱乐，不能替代专业心理咨询
- 所有数据存储在浏览器本地
- 建议使用现代浏览器（Chrome、Firefox、Safari、Edge）

## License

MIT