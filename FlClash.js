const main = (config) => {
  // 基础配置
  config.mode = "rule";
  config.ipv6 = true;
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config.profile = {
    "store-selected": true,
    "store-fake-ip": true
  };

  // 地理数据
  config["geodata-mode"] = true;
  config["geo-auto-update"] = true;
  config["geo-update-interval"] = 24;
  config["geox-url"] = {
    geoip: "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geoip-lite.dat",
    geosite: "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geosite.dat",
    mmdb: "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/country-lite.mmdb",
    asn: "https://github.com/xishang0128/geoip/releases/download/latest/GeoLite2-ASN.mmdb"
  };

  // 公共参数
  const TEST_URL = "https://www.gstatic.com/generate_204";
  const CN_DNS = ["https://223.5.5.5/dns-query#DIRECT", "https://120.53.53.53/dns-query#DIRECT"];
  const FCM_DNS = ["https://8.8.8.8/dns-query#自动选择"];
  const GLOBAL_DNS = ["https://1.1.1.1/dns-query#自动选择", "https://8.8.8.8/dns-query#自动选择"];
  const EXCLUDE_INFO = "(?i)流量|套餐|到期|过期|重置|建议|官网|剩余|公告|通知|^DIRECT$|^直连$";
  const EXCLUDE_AUTO = EXCLUDE_INFO + "|[2-9]\\s*[x×]|[1-9][0-9]+\\s*[x×]";

  // 地区筛选
  const HK = "(?i)香港|\\bHK\\b|Hong.?Kong|🇭🇰";
  const TW = "(?i)台湾|台灣|台北|臺北|\\bTW\\b|Taiwan|🇹🇼";
  const JP = "(?i)日本|东京|東京|大阪|埼玉|\\bJP\\b|Japan|🇯🇵";
  const SG = "(?i)新加坡|狮城|獅城|\\bSG\\b|Singapore|🇸🇬";
  const US = "(?i)美国|美國|洛杉矶|洛杉磯|纽约|紐約|西雅图|圣何塞|\\bUS\\b|\\bUSA\\b|United.?States|🇺🇸";

  // Google Play 下载
  const PLAY_DOWNLOAD_SUFFIX = ["googleapis.cn", "gvt1-cn.com", "xn--ngstr-cn-8za9o.com"];
  const PLAY_DOWNLOAD_DOMAIN = ["dl.google.com", "dl.l.google.com", "dl-ssl.google.com"];
  const PLAY_DOWNLOAD_IP = ["203.208.49.65/32", "203.208.39.225/32"];
  const PLAY_CDN_REGEX = "^r+[0-9]+(---|\\.)sn-(2x3|ni5|j5o)[a-z0-9]+\\.(xn--ngstr-lra8j\\.com|gvt1\\.com)$";

  // GMS 核心服务
  const GMS_DOMAINS = [
    "google.com", "www.google.com", "accounts.google.com", "oauth2.googleapis.com",
    "www.googleapis.com", "checkin.gstatic.com", "android.clients.google.com",
    "android.googleapis.com", "android.apis.google.com", "device-provisioning.googleapis.com",
    "firebaseinstallations.googleapis.com", "fcmregistrations.googleapis.com",
    "play.google.com", "play.googleapis.com", "redirector.c.play.google.com",
    "connectivitycheck.gstatic.com", "connectivitycheck.android.com", "connectivitycheck.google.com"
  ];

  // FCM 推送
  const FCM_MAIN = ["mtalk.google.com", "mobile-gtalk.l.google.com"];
  const FCM_ALT = [
    "alt1-mtalk.google.com", "alt2-mtalk.google.com", "alt3-mtalk.google.com", "alt4-mtalk.google.com",
    "alt5-mtalk.google.com", "alt6-mtalk.google.com", "alt7-mtalk.google.com", "alt8-mtalk.google.com",
    "mtalk-dev.google.com", "mtalk-staging.google.com"
  ];

  // 三星服务
  const SAMSUNG_CN = ["samsung.com.cn", "samsungcloud.cn"];
  const SAMSUNG_GLOBAL = [
    "samsung.com", "samsungcloud.com", "samsungapps.com", "samsungosp.com",
    "samsungqbe.com", "samsungdm.com", "samsungknox.com", "samsungacr.com",
    "samsungiotcloud.com", "smartthings.com"
  ];

  // 域名嗅探
  config.sniffer = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": false,
    sniff: {
      HTTP: {
        ports: [80, "8080-8880"],
        "override-destination": true
      },
      TLS: {
        ports: [443, 8443]
      },
      QUIC: {
        ports: [443, 8443]
      }
    },
    "skip-domain": ["Mijia Cloud", "+.push.apple.com", "+.push.google.com", ...FCM_MAIN, ...FCM_ALT]
  };

  // DNS 配置
  config.dns = {
    enable: true,
    ipv6: true,
    "ipv6-timeout": 1000,
    "cache-algorithm": "arc",
    "respect-rules": true,
    "prefer-h3": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-range6": "fdfe:dcba:9876::1/64",
    "fake-ip-filter-mode": "blacklist",
    "fake-ip-filter": [
      "+.lan", "+.local", "+.localhost", "+.localdomain", "geosite:private",
      "+.msftconnecttest.com", "+.msftncsi.com", "time.*.com", "time.*.gov",
      "time.*.edu.cn", "ntp.*.com", "+.pool.ntp.org", ...FCM_MAIN
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    nameserver: GLOBAL_DNS,
    "proxy-server-nameserver": CN_DNS,
    "direct-nameserver": CN_DNS,
    "direct-nameserver-follow-policy": true,
    "nameserver-policy": {
      // Google Play 下载
      ...Object.fromEntries(PLAY_DOWNLOAD_SUFFIX.map(d => [`+.${d}`, CN_DNS])),
      ...Object.fromEntries(PLAY_DOWNLOAD_DOMAIN.map(d => [d, CN_DNS])),
      "+.xn--ngstr-lra8j.com": CN_DNS,
      "+.gvt1.com": CN_DNS,
      // FCM 与 GMS
      // FCM 主服务器及 CNAME 使用 Google DoH，避免并发 DNS 的空 AAAA 响应先返回
      ...Object.fromEntries(FCM_MAIN.map(d => [d, FCM_DNS])),
      ...Object.fromEntries(FCM_ALT.map(d => [d, GLOBAL_DNS])),
      ...Object.fromEntries(GMS_DOMAINS.map(d => [d, GLOBAL_DNS])),
      // 三星、苹果、微软
      ...Object.fromEntries([...SAMSUNG_CN, ...SAMSUNG_GLOBAL].map(d => [`+.${d}`, CN_DNS])),
      "geosite:apple": CN_DNS,
      "+.officeapps.live.com": CN_DNS,
      "geosite:github": GLOBAL_DNS,
      "geosite:microsoft": CN_DNS,
      "geosite:onedrive": CN_DNS,
      // 国内外通用 DNS
      "geosite:cn,private": CN_DNS,
      "geosite:geolocation-!cn": GLOBAL_DNS
    }
  };

  // 仅供 FCM 推送使用。保留订阅节点，重跑脚本时复用已有出口。
  const nodes = Array.isArray(config.proxies) ? config.proxies : [];
  const baseName = "IPv6优先直连";
  let fcmDirect = baseName;
  for (let n = 2; ; n++) {
    const existing = nodes.find(node => node.name === fcmDirect);
    if (!existing) {
      config.proxies = [...nodes, {
        name: fcmDirect,
        type: "direct",
        "ip-version": "ipv6-prefer",
        udp: true
      }];
      break;
    }
    if (existing.type === "direct" && existing["ip-version"] === "ipv6-prefer"
        && existing.udp === true && Object.keys(existing).length === 4) break;
    fcmDirect = baseName + " " + n;
  }

  // 代理组公共参数
  const REGIONS = ["香港", "台湾", "日本", "新加坡", "美国"];
  const PROXY_OPTIONS = ["自动选择", ...REGIONS, "全部节点", "DIRECT"];
  const DIRECT_OPTIONS = ["DIRECT", "自动选择", ...REGIONS, "全部节点"];
  const selectGroup = (name, proxies) => ({
    name: name,
    type: "select",
    proxies: proxies
  });
  const regionGroup = (name, filter) => ({
    name: name,
    type: "fallback",
    "include-all": true,
    "exclude-type": "direct",
    filter: filter,
    "exclude-filter": EXCLUDE_INFO,
    url: TEST_URL,
    interval: 600,
    lazy: true,
    timeout: 5000
  });

  // 代理分组（18组）
  config["proxy-groups"] = [
    selectGroup("默认", ["自动选择", "DIRECT", ...REGIONS, "全部节点"]),
    selectGroup("Google", PROXY_OPTIONS),
    selectGroup("AI", ["美国", "日本", "新加坡", "台湾", "香港", "自动选择", "全部节点", "DIRECT"]),
    selectGroup("NETFLIX", PROXY_OPTIONS),
    selectGroup("Spotify", PROXY_OPTIONS),
    selectGroup("苹果服务", DIRECT_OPTIONS),
    selectGroup("微软服务", DIRECT_OPTIONS),
    selectGroup("Google下载", ["DIRECT", "Google", "自动选择", ...REGIONS, "全部节点"]),
    selectGroup("FCM推送", [fcmDirect, ...DIRECT_OPTIONS]),
    selectGroup("FCM备用", ["香港", "日本", "新加坡", "台湾", "美国", "自动选择", "全部节点", "DIRECT"]),
    selectGroup("三星服务", DIRECT_OPTIONS),
    regionGroup("香港", HK),
    regionGroup("台湾", TW),
    regionGroup("日本", JP),
    regionGroup("新加坡", SG),
    regionGroup("美国", US),
    {
      name: "全部节点",
      type: "select",
      "include-all": true,
      "exclude-type": "direct",
      "exclude-filter": EXCLUDE_INFO
    },
    {
      name: "自动选择",
      type: "url-test",
      "include-all": true,
      "exclude-type": "direct",
      "exclude-filter": EXCLUDE_AUTO,
      url: TEST_URL,
      interval: 600,
      tolerance: 100,
      lazy: true,
      timeout: 5000
    }
  ];

  // 分流规则
  config.rules = [
    "GEOSITE,private,DIRECT",
    "GEOIP,private,DIRECT,no-resolve",
    // Google Play 下载
    ...PLAY_DOWNLOAD_SUFFIX.map(d => `DOMAIN-SUFFIX,${d},Google下载`),
    ...PLAY_DOWNLOAD_DOMAIN.map(d => `DOMAIN,${d},Google下载`),
    `DOMAIN-REGEX,${PLAY_CDN_REGEX},Google下载`,
    ...PLAY_DOWNLOAD_IP.map(ip => `IP-CIDR,${ip},Google下载,no-resolve`),
    "DOMAIN-SUFFIX,xn--ngstr-lra8j.com,Google",
    "DOMAIN-SUFFIX,gvt1.com,Google",
    // FCM
    ...FCM_MAIN.map(d => `DOMAIN,${d},FCM推送`),
    ...FCM_ALT.map(d => `DOMAIN,${d},FCM备用`),
    "GEOSITE,googlefcm,FCM推送",
    // GMS
    ...GMS_DOMAINS.map(d => `DOMAIN,${d},Google`),
    "DOMAIN-SUFFIX,ggpht.com,Google",
    "DOMAIN,www.google.cn,DIRECT",
    "DOMAIN,www.gstatic.cn,DIRECT",
    // 三星、苹果
    ...SAMSUNG_CN.map(d => `DOMAIN-SUFFIX,${d},DIRECT`),
    ...SAMSUNG_GLOBAL.map(d => `DOMAIN-SUFFIX,${d},三星服务`),
    "GEOSITE,samsung,三星服务",
    "GEOSITE,apple,苹果服务",
    // 广告与 AI（优先于微软通用规则）
    "GEOSITE,category-ads-all,REJECT",
    "GEOSITE,category-ai-cn,DIRECT",
    "GEOSITE,category-ai-!cn,AI",
    // 微软服务
    "DOMAIN-SUFFIX,officeapps.live.com,微软服务",
    "GEOSITE,onedrive,微软服务",
    "GEOSITE,github,默认",
    "GEOSITE,microsoft,微软服务",
    // 国内特殊服务
    "GEOSITE,steam@cn,DIRECT",
    "GEOSITE,category-games@cn,DIRECT",
    // 独立应用
    "GEOSITE,netflix,NETFLIX",
    "GEOSITE,spotify,Spotify",
    "GEOSITE,youtube,默认",
    "GEOSITE,google,Google",
    // 国内外通用规则
    "GEOSITE,cn,DIRECT",
    "GEOSITE,geolocation-!cn,默认",
    "GEOIP,google,Google,no-resolve",
    "GEOIP,netflix,NETFLIX,no-resolve",
    "GEOIP,CN,DIRECT",
    "MATCH,默认"
  ];
  return config;
};