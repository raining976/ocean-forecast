# “寒冰”北极海冰实时预报

`frontpage` 分支的站点只提供逐日和逐月预报。预报图片和清单都由静态站点提供，地球底图使用高德公开瓦片，瓦片加载失败时尝试使用仓库自带的底图。

## 更新预报图片

在 `public/forecast/` 下按以下规则上传图片。一批预报放一个目录，**目录名是预报发布日期，文件名是预报对应的日期或月份**。

| 类型 | 路径模板 | 示例 |
| --- | --- | --- |
| 逐日 | `daily/YYYY-MM-DD/YYYY-MM-DD.png` | `daily/2026-12-13/2026-12-14.png` |
| 逐月 | `monthly/YYYY-MM-DD/YYYY-MM.png` | `monthly/2026-12-13/2027-01.png` |

- 年、月、日要补零，支持小写 `.png` 和 `.webp`。同一批次每个预报日期只上传一张图片。
- 上传适合覆盖 Cesium 球体的经纬度等距投影贴图，范围为经度 −180° 至 180°、纬度 −90° 至 90°，左上角为西经 180°、北纬 90°。通常宽高比为 2:1。用北极极射投影、带图例的整张预报图或瓦片上传前，需先导出适合贴球的全幅经纬度图。用透明区域露出底图。
- 每次构建自动生成 `forecast/index.json`，逐日和逐月各自选择发布日期最新且有图片的一批，按预报日期排序。建议把一批的图片一起提交，例如逐日 14 张、逐月 12 张。清单无需手动编辑。
- 图片提交到发布仓库的 `frontpage` 后，GitHub Actions 会重新部署。本地更新后重启 `npm run dev`，或重新运行 `npm run build`，以刷新图片清单。

## 本地预览

使用 Node.js 22，在项目根目录运行：

```bash
npm ci
npm run dev
```

检查生产构建时运行 `npm run build`，然后运行 `npm run preview`。生成的静态文件位于 `dist/`。

## 第一次发布到 GitHub Pages

1. 打开用于发布的 GitHub 仓库，在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
2. 将静态版的改动提交到本地 `frontpage`，再推到发布仓库的同名分支。下面假设该 remote 叫 `origin`。分支推送会带上它可达的 Git 历史，公开前请确认源码、配置、历史和图片都可以公开。

   ```bash
   git push -u origin frontpage
   ```

3. 到 **Actions → Deploy forecast to GitHub Pages** 查看部署结果。若首次推送发生在启用 Pages 之前，启用后再次推送一个提交。之后每次推送到 `frontpage` 都会自动发布。
4. 如果部署因分支限制被拦截，在 **Settings → Environments → github-pages → Deployment branches and tags** 允许 `frontpage` 部署。
5. 部署成功后，访问地址会显示在 **Settings → Pages**。普通项目仓库的默认地址是 `https://OWNER.github.io/REPO/`。

[GitHub 官方发布指南](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 绑定自己的子域名

以 `ice.example.com` 为例，`OWNER` 是新仓库归属的 GitHub 用户名或组织名。

1. 可先在 GitHub 用户或组织的 **Settings → Pages** 验证你拥有的域名，按界面提示添加 DNS TXT 记录。[验证域名](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
2. 在发布仓库的 **Settings → Pages → Custom domain** 填写 `ice.example.com`，然后保存。
3. 到域名 DNS 管理后台添加一条 **CNAME**，主机记录填 `ice`，目标填 `OWNER.github.io`。目标只填主机名，省略协议和仓库路径。
4. 等 DNS 检查成功并且证书可用后，在 **Settings → Pages** 勾选 **Enforce HTTPS**。站点使用相对资源路径，可直接通过新子域名访问。
5. 打开 `https://ice.example.com`，检查逐日和逐月图片都能加载。

[GitHub 官方子域名配置指南](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-a-subdomain)
