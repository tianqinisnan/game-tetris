# 俄罗斯方块（game-tetris）

浏览器中的俄罗斯方块小游戏：逻辑与绘制以 **Canvas** 为主，界面为 **React** 单页应用。

## 技术栈

- **构建**：Vite 5  
- **框架**：React 18 + TypeScript  
- **路由**：React Router（当前仅根路径 `/`）

## 环境要求

- **Node.js**：建议 18+（与 Vite 5 兼容即可）

## 快速开始

```bash
npm install
npm run dev
```

本地开发服务器启动后，按终端提示在浏览器中打开（通常为 `http://localhost:5173`）。

## 脚本说明

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（热更新） |
| `npm run build` | TypeScript 检查 + 生产构建，输出至 `dist/` |
| `npm run preview` | 本地预览生产构建结果 |

## 操作说明

- **← / →**：左右移动（支持 DAS/ARR 长按连发）  
- **↓**：软降（不计分）  
- **↑**：顺时针旋转（SRS 踢墙）  
- **开始 / 结束 / 暂停·继续**：使用顶部按钮  

更完整的规则、布局与开发阶段说明见仓库内文档。

## 文档

- [开发记录（阶段 A～F）](./docs/开发记录.md)  
- [玩法说明](./docs/俄罗斯方块-玩法说明.md)  
- [技术实现](./docs/俄罗斯方块-技术实现.md)

## 目录结构（概要）

```
src/
  App.tsx, main.tsx    # 应用入口
  pages/
    HomePage.tsx       # 主页面：工具栏 + 三块 Canvas 布局
  game/
    tetrisGame.ts      # 状态机、重力、锁定、输入与消行流程
    paintScenes.ts     # 主棋盘 / 下一块预览 / 图例绘制
    boardUtils.ts      # 棋盘、消行、合并等
    bag7.ts            # 7-Bag 随机
    srs.ts             # 方块形态与 SRS 踢墙
    levelSystem.ts     # 关卡阈值与重力间隔
    constants.ts       # 网格尺寸等常量
    …                  # 绘制与 HiDPI 辅助模块
docs/                  # 设计与开发记录
```

## 许可证

私有项目（`package.json` 中 `"private": true`）。若日后开源，请在此补充所选许可证。
