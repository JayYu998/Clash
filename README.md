# Clash

FlClash 自定义覆写配置，按设备分别维护。保留原始机场订阅，单独导入相应设备的覆写脚本。

| 设备 | JavaScript 覆写脚本 | JSON 静态配置 |
| --- | --- | --- |
| 三星 Android | [FlClash.js](https://raw.githubusercontent.com/JayYu998/Clash/main/FlClash.js) | [FlClash.json](FlClash.json) |
| Windows | [FlClash-Windows.js](https://raw.githubusercontent.com/JayYu998/Clash/main/FlClash-Windows.js) | [FlClash-Windows.json](FlClash-Windows.json) |

Windows 版不包含手机专用的 FCM、Google Play 和三星优化；必应搜索独立直连、使用国内 DNS 并排除 Fake-IP，Google 下载组适配 Android Studio（默认跟随 Google 代理组）。

静态 JSON 不含订阅节点。对应设备修改时同步更新 JS、JSON 和 CHANGELOG。客户端网络模式由应用设置管理。

不提交订阅地址、Token 或机场节点凭据。
