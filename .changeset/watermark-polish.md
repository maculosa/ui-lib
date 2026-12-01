---
'@banmao/procomponent': minor
---

Watermark 水印完善：重做画布平铺，按旋转后的文本包围盒计算瓦片尺寸，长文本不再产生过大的纵向空白；新增 `fontWeight`、`fontFamily`、`zIndex` 属性，`gap` 支持 `[水平, 垂直]`；默认颜色改为半透明 `rgba(0, 0, 0, 0.15)`；改用更轻量的监听（container childList + overlay attributes）实现可控的防篡改重建，并在卸载时清理覆盖层。
