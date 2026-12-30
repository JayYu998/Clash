# 更新记录

## Windows 版

- 新增独立 Windows 覆写 JS／JSON。保留原有桌面通用服务分流；删除手机专用 FCM、GMS、Play 下载及三星策略；保留 Google 下载组并适配 Android Studio（默认跟随 Google）；Bing 搜索域名独立 DIRECT、国内 DoH 和 Fake-IP 排除，优先于广告与微软通用规则。JS/JSON 一致性、订阅节点保留及规则引用测试通过，Windows 客户端实际搜索待验证。原三星 Android 文件不变。

## 2026-12-28

- 三星系统更新 DNS 专项优化：`+.ospserver.net` 使用已有国内 DoH（223.5.5.5、120.53.53.53，DIRECT），保留三星服务分流、Fake-IP、IPv6 和所有其他配置；下载改善待手机验证。

- 全面精简与优化：FCM 统一使用 googlefcm 规则集进行直连、双栈 Google DoH 解析及 Fake-IP 排除（覆盖 mtalk4）；广告拦截移至通用三星、苹果分类之前；修正倍率与地区匹配，空节点组回退 REJECT，测速要求 HTTP 204。保留 Google Play、三星服务、IPv6 和其他 DNS 策略，JS/JSON 一致性及静态测试通过，待手机运行验证。

- 合并 FCM 主备分流：所有 mtalk 主备域名及 googlefcm 分类直接使用 DIRECT，取消两个 FCM 代理组；主备统一 Google DoH 双栈解析并排除 Fake-IP，其他服务分流保持不变。备用服务器直连稳定性待手机验证。

- FCM 恢复双栈 DNS（保留 A / AAAA），主服务器仍使用 Google DoH，默认 DIRECT；保留真实 IP 解析例外和备用代理组，不引入强制 IPv6 节点、自动直连实验组或虚拟网卡改动。以连接稳定性为优先，待手机长期验证。

- FCM 主服务器使用 Google DoH，仅屏蔽该域名的 A 记录；普通 DIRECT 即可使用 IPv6，移除强制 IPv6 测试节点及 FCM 专用嗅探排除项（精简后已通过三星手机 FlClash IPv6 连接实测）。保留备用服务器及其它 IPv6 配置。

- FCM 主服务器 DNS 单独使用 Cloudflare DoH，保留原连接分流及其他 IPv6 配置。

## 2026-12-27

- 在微软分类前恢复 GitHub 分类分流及国外 DNS 策略，使用默认代理组，不新增分组。

- 启用全局及 DNS IPv6；FCM 主服务器改用系统 DNS，保留原分流规则，不固定 IP。

- 初始化 FlClash 配置维护仓库，替换旧文件。
- 纳入微软服务及 Outlook 分流配置。
- 保留原 Git 提交历史。
