// FlClash Windows 版：保留原始订阅节点，仅覆写配置。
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
  const GLOBAL_DNS = ["https://1.1.1.1/dns-query#自动选择", "https://8.8.8.8/dns-query#自动选择"];
  const EXCLUDE_INFO = "(?i)流量|套餐|到期|过期|重置|建议|官网|剩余|公告|通知|^DIRECT$|^直连$";
  const EXCLUDE_AUTO = EXCLUDE_INFO + "|(?:^|[^0-9.])0*(?:[2-9]|[1-9][0-9]+)(?:\\.[0-9]+)?\\s*[x×](?:$|[^a-z0-9])";

  // 地区筛选
  const HK = "(?i)香港|\\bHK(?:\\b|[0-9]+\\b)|Hong.?Kong|🇭🇰";
  const TW = "(?i)台湾|台灣|台北|臺北|\\bTW(?:\\b|[0-9]+\\b)|Taiwan|🇹🇼";
  const JP = "(?i)日本|东京|東京|大阪|埼玉|\\bJP(?:\\b|[0-9]+\\b)|Japan|🇯🇵";
  const SG = "(?i)新加坡|狮城|獅城|\\bSG(?:\\b|[0-9]+\\b)|Singapore|🇸🇬";
  const US = "(?i)美国|美國|洛杉矶|洛杉磯|纽约|紐約|西雅图|圣何塞|\\b(?:US|USA)(?:\\b|[0-9]+\\b)|United.?States|🇺🇸";

  // Windows / Android Studio 下载服务（默认代理，可手动切换直连）
  const GOOGLE_DOWNLOAD = ["dl.google.com", "dl.l.google.com", "dl-ssl.google.com", "maven.google.com"];

  // 必应搜索：直连 + 国内 DNS + 真实 IP，避免 Fake-IP 干扰搜索
  const BING_DOMAINS = ["bing.com", "bing.com.cn", "bing.net", "bingapis.com", "bingstatic.com"];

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
    "skip-domain": ["Mijia Cloud", "+.push.apple.com", "+.push.google.com"]
  };

  // DNS 配置
  config.dns = {
    enable: true,
    ipv6: true,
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
      "time.*.edu.cn", "ntp.*.com", "+.pool.ntp.org",
      ...BING_DOMAINS.map(d => `+.${d}`)
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    nameserver: GLOBAL_DNS,
    "proxy-server-nameserver": CN_DNS,
    "direct-nameserver": CN_DNS,
    "direct-nameserver-follow-policy": true,
    "nameserver-policy": {
      // 必应搜索与 Google 下载
      ...Object.fromEntries(BING_DOMAINS.map(d => [`+.${d}`, CN_DNS])),
      ...Object.fromEntries(GOOGLE_DOWNLOAD.map(d => [d, GLOBAL_DNS])),
      "+.googleapis.cn": CN_DNS,
      // 苹果、微软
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
    "empty-fallback": "REJECT",
    url: TEST_URL,
    "expected-status": "204",
    interval: 600,
    lazy: true,
    timeout: 5000
  });

  // 代理分组（15组）
  config["proxy-groups"] = [
    selectGroup("默认", ["自动选择", "DIRECT", ...REGIONS, "全部节点"]),
    selectGroup("Google", PROXY_OPTIONS),
    selectGroup("AI", ["美国", "日本", "新加坡", "台湾", "香港", "自动选择", "全部节点", "DIRECT"]),
    selectGroup("NETFLIX", PROXY_OPTIONS),
    selectGroup("Spotify", PROXY_OPTIONS),
    selectGroup("苹果服务", DIRECT_OPTIONS),
    selectGroup("微软服务", DIRECT_OPTIONS),
    selectGroup("Google下载", ["Google", "DIRECT", "自动选择", ...REGIONS, "全部节点"]),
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
      "exclude-filter": EXCLUDE_INFO,
      "empty-fallback": "REJECT"
    },
    {
      name: "自动选择",
      type: "url-test",
      "include-all": true,
      "exclude-type": "direct",
      "exclude-filter": EXCLUDE_AUTO,
      "empty-fallback": "REJECT",
      url: TEST_URL,
      "expected-status": "204",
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
    // 必应搜索：在广告和微软通用分类前处理
    ...BING_DOMAINS.map(d => `DOMAIN-SUFFIX,${d},DIRECT`),
    // Google 下载（含 Android Studio）
    ...GOOGLE_DOWNLOAD.map(d => `DOMAIN,${d},Google下载`),
    "DOMAIN-SUFFIX,googleapis.cn,DIRECT",
    // Google 服务
    "DOMAIN-SUFFIX,ggpht.com,Google",
    "DOMAIN,www.google.cn,DIRECT",
    "DOMAIN,www.gstatic.cn,DIRECT",
    // 广告拦截（在通用服务分类前）
    "GEOSITE,category-ads-all,REJECT",
    // 苹果服务
    "GEOSITE,apple,苹果服务",
    // AI（优先于微软通用规则）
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