# 漫邮小镇 · XUPTown

在像素的世界里漫游西邮。

以西安邮电大学长安校区为原型的三维像素校园项目。基于 React、TypeScript、Vite、Three.js 和 React Three Fiber 开发。需浏览器支持 WebGL 2。从标题页进入图书馆，在顶部选择时段「白天」「夜晚」和天气「晴」「雨」，切换时保留当前镜头。左上角可切换到中性光照的白模，返回像素版会恢复之前的时段和天气。

左键拖动平移，右键拖动旋转，滚轮缩放，方向键调整视角。底部可切换斜俯视、正面和西侧，右上角可隐藏植被、查看性能或保存 PNG。右上角的操作说明内可切换轮廓像素化和流畅模式。

## 本地运行

建议使用 Node.js 22.12+ 和 npm，在本目录执行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。`npm run lint` 检查代码，`npm run typecheck` 检查类型。运行 `npm run build` 构建到 `dist/`，随后可用 `npm run preview` 本地预览。
