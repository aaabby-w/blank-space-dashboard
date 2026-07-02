# 技能与判定规则控制台

一个可以直接放到 GitHub Pages 的静态前端项目，内容基于《技能与判定规则测试版 v0.1》整理。

## 功能

- 自定义添加、删除角色
- 编辑角色姓名和分类：玩家 / NPC / Boss
- 玩家血量上限固定为 100
- NPC 和 Boss 支持自定义血量上限
- 在血量结算台选择任意角色，并进行伤害、治疗、设定血量
- 自动限制血量不低于 0、不超过角色血量上限
- 本地保存角色和结算记录
- 内置规则速查和技能审核提示

## 文件

- `index.html`：页面结构
- `styles.css`：界面样式
- `app.js`：角色管理、血量结算、本地存储和技能审核逻辑
- `assets/favicon.svg`：站点图标

## 本地预览

直接在浏览器中打开 `index.html` 即可。

## 发布到 GitHub Pages

1. 新建一个 GitHub 仓库。
2. 上传本文件夹内的全部文件。
3. 在仓库设置中打开 `Settings > Pages`。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main`，目录选择 `/root`。
6. 保存后等待 GitHub Pages 生成公开链接。

如果这个文件夹放在已有仓库的子目录中，可以把 `skill-rules-dashboard` 目录单独作为 Pages 站点发布，或把其中三个文件复制到 Pages 分支根目录。
