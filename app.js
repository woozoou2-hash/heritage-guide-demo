(function () {
  "use strict";

  const data = window.PROTOTYPE_DATA;
  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const toast = document.getElementById("toast");
  const cameraInput = document.getElementById("camera-input");
  const uploadInput = document.getElementById("upload-input");

  const state = {
    screen: "home",
    previousScreen: "home",
    selectedId: data.attractions[0].id,
    previewUrl: "",
    fileName: "",
    recognition: "idle",
    detailUsesUpload: false,
    recognitionMode: "",
    fileTarget: "site",
    objectStep: "method",
    objectEntryMode: "",
    scannedZoneCode: "",
    invalidZoneCode: "",
    objectSiteId: "",
    objectBuildingId: "",
    objectZoneId: "",
    objectPreviewUrl: "",
    objectFileName: "",
    objectRecognition: "idle",
    selectedObjectId: "",
    speechRate: 1,
    speechState: "未播放",
    speechUtterance: null,
    modal: "",
    messages: []
  };

  const icons = {
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.4-2h7.2L17 8h3a1 1 0 0 1 1 1v10H3V9a1 1 0 0 1 1-1Z"></path><circle cx="12" cy="13" r="4"></circle></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4"></path><path d="m7 9 5-5 5 5"></path><path d="M4 14v6h16v-6"></path></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 10.5v6"></path><path d="M12 7.5h.01"></path></svg>',
    speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10v4h4l5 4V6l-5 4Z"></path><path d="M17 9a4 4 0 0 1 0 6"></path><path d="M19 6a8 8 0 0 1 0 12"></path></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v12H9l-5 4Z"></path><path d="M8 9h8M8 13h5"></path></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4 4"></path></svg>',
    image: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="9" cy="10" r="2"></circle><path d="m5 18 5-5 3 3 2-2 4 4"></path></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"></path></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"></path></svg>',
    resume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"></path><path d="M4 5v14"></path></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1"></rect></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6"></path><path d="M20 5v6h-6"></path></svg>'
  };

  function getAttraction(id) {
    return data.attractions.find(function (item) {
      return item.id === id;
    }) || data.attractions[0];
  }

  function getTempleSite(id) {
    return data.templeSites.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function getTempleBuilding(id) {
    return data.templeBuildings.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function getTempleZone(id) {
    return data.templeZones.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function getZoneQr(code) {
    return data.zoneQrCodes.find(function (item) {
      return item.code === code;
    }) || null;
  }

  function applyZoneCode(code, entryMode) {
    const normalizedCode = String(code || "").trim().toUpperCase();
    const qr = getZoneQr(normalizedCode);
    const site = qr ? getTempleSite(qr.siteId) : null;
    const building = qr ? getTempleBuilding(qr.buildingId) : null;
    const zone = qr ? getTempleZone(qr.zoneId) : null;

    if (!qr || !site || !building || !zone ||
        building.siteId !== site.id ||
        zone.siteId !== site.id ||
        zone.buildingId !== building.id) {
      return false;
    }

    state.objectEntryMode = entryMode;
    state.scannedZoneCode = qr.code;
    state.invalidZoneCode = "";
    state.objectSiteId = site.id;
    state.objectBuildingId = building.id;
    state.objectZoneId = zone.id;
    state.objectRecognition = "idle";
    state.selectedObjectId = "";
    state.objectStep = "scan-success";
    return true;
  }

  function getTempleObject(id) {
    return data.templeObjects.find(function (item) {
      return item.objectId === id;
    }) || null;
  }

  function isObjectDetail() {
    return state.screen === "recognize" &&
      state.recognitionMode === "object" &&
      state.objectStep === "detail" &&
      Boolean(getTempleObject(state.selectedObjectId));
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function landmarkVisual(item) {
    return '<div class="landmark-visual" style="--spot-accent:' + item.palette[0] + ';--spot-soft:' + item.palette[1] + ';" role="img" aria-label="' + escapeHtml(item.name) + '演示图片占位区域">' +
      '<span class="landmark-mark" aria-hidden="true">' + escapeHtml(item.mark) + '</span>' +
    '</div>';
  }

  function disclaimer() {
    return '<div class="disclaimer">' + icons.info + '<span>' + data.disclaimer + '</span></div>';
  }

  function objectDisclaimer() {
    return '<div class="disclaimer object-disclaimer">' + icons.info + '<span>' + escapeHtml(data.objectDisclaimer) + '</span></div>';
  }

  function sightCard(item) {
    return '<button type="button" class="sight-card" data-spot="' + item.id + '" aria-label="查看' + escapeHtml(item.name) + '详情">' +
      landmarkVisual(item) +
      '<span class="card-body"><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.summary) + '</p></span>' +
    '</button>';
  }

  function pageHeading(title, description, backAction) {
    return '<div class="page-heading">' +
      (backAction ? '<button class="icon-button" type="button" data-action="' + backAction + '" aria-label="返回">' + icons.back + '</button>' : '') +
      '<div><h1>' + title + '</h1><p>' + description + '</p></div>' +
    '</div>';
  }

  function renderHome() {
    app.innerHTML = '<section class="view">' +
      '<div class="hero">' +
        '<div class="hero-copy">' +
          '<h1>古迹时空导游</h1>' +
          '<p class="hero-tagline">拍下古迹，听见历史</p>' +
          '<p class="hero-note">无需联网的产品演示：照片只在当前浏览器中预览，识别与 AI 回答均为本地模拟。</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button class="button button-primary" type="button" data-action="camera">' + icons.camera + '<span>拍照识别</span></button>' +
          '<button class="button button-secondary" type="button" data-action="upload">' + icons.upload + '<span>上传照片</span></button>' +
        '</div>' +
      '</div>' +
      '<section class="section" aria-labelledby="recommend-title">' +
        '<div class="section-heading"><div><h2 id="recommend-title">推荐景点</h2><p>五个本地演示景点，可直接进入详情</p></div><button class="text-button" type="button" data-action="show-sights">查看全部</button></div>' +
        '<div class="sight-rail">' + data.attractions.map(sightCard).join("") + '</div>' +
      '</section>' +
      disclaimer() +
    '</section>';
  }

  function renderSights() {
    app.innerHTML = '<section class="view">' +
      pageHeading("景点列表", "从五个演示景点中选择，所有内容均为待核实的产品演示数据。", "home") +
      '<label class="search-field">' + icons.search + '<span class="visually-hidden">搜索景点</span><input id="sight-search" type="search" placeholder="输入景点名称" autocomplete="off"></label>' +
      '<div id="sight-grid" class="sight-grid">' + data.attractions.map(function (item) {
        return '<div data-sight-item data-name="' + escapeHtml(item.name) + '">' + sightCard(item) + '</div>';
      }).join("") + '</div>' +
      '<div id="search-empty" class="empty-state" hidden><h2>没有找到景点</h2><p>请尝试输入其他名称，或清除搜索内容。</p><button class="button button-ghost" type="button" data-action="clear-search">清除搜索</button></div>' +
      disclaimer() +
    '</section>';
  }

  function renderRecognition() {
    if (!state.recognitionMode) {
      renderRecognitionHub();
      return;
    }
    if (state.recognitionMode === "object") {
      renderObjectRecognition();
      return;
    }
    renderSiteRecognition();
  }

  function renderRecognitionHub() {
    app.innerHTML = '<section class="view">' +
      pageHeading("选择识别类型", "选择要体验的本地模拟识别流程。", "home") +
      '<div class="recognition-type-grid">' +
        '<button class="recognition-type-card" type="button" data-action="choose-site-recognition">' +
          '<span class="type-icon">' + icons.camera + '</span><span><strong>识别建筑或景点</strong><small>继续使用现有的照片上传和候选景点确认流程</small></span>' +
        '</button>' +
        '<button class="recognition-type-card" type="button" data-action="choose-object-recognition">' +
          '<span class="type-icon">' + icons.search + '</span><span><strong>识别寺庙内部对象</strong><small>按景点、建筑和区域缩小本地模拟候选范围</small></span>' +
        '</button>' +
      '</div>' +
      '<div class="recognition-panel type-note"><h2>演示说明</h2><p>两种识别均为本地模拟；二维码分支不会调用真实摄像头，也不会连接真实 AI 或外部服务。</p></div>' +
      disclaimer() +
    '</section>';
  }

  function renderSiteRecognition() {
    const currentImage = state.previewUrl
      ? '<img src="' + state.previewUrl + '" alt="用户选择的本地图片预览">'
      : '<div class="upload-placeholder">' + icons.image + '<h2>选择一张古迹照片</h2><p>支持浏览器可读取的常见图片格式。文件仅用于本地预览，不会上传。</p></div>';

    let resultPanel = '<div class="recognition-panel"><h2>模拟识别</h2><p class="privacy-note">选择图片后即可开始。此功能不分析图片内容，也不会连接识别服务。</p></div>';

    if (state.recognition === "loading") {
      resultPanel = '<div class="recognition-panel" aria-live="polite">' +
        '<div class="recognition-status"><span class="spinner" aria-hidden="true"></span><span>正在模拟识别…</span></div>' +
        '<div class="progress-track"><div class="progress-bar"></div></div>' +
        '<p class="privacy-note">正在生成本地演示候选，请稍候约 1.5 秒。</p>' +
      '</div>';
    }

    if (state.recognition === "results") {
      resultPanel = '<div class="recognition-panel" aria-live="polite">' +
        '<div class="section-heading"><div><h2>识别候选</h2><p>以下百分比仅为界面演示值</p></div></div>' +
        '<div class="candidate-list">' + data.recognitionCandidates.map(function (candidate) {
          const item = getAttraction(candidate.id);
          return '<button class="candidate-card" type="button" data-spot="' + item.id + '" data-spot-source="recognition">' +
            landmarkVisual(item) +
            '<span class="candidate-name">' + escapeHtml(item.name) + '</span>' +
            '<span class="candidate-score">' + candidate.score + '%<small>模拟匹配</small></span>' +
          '</button>';
        }).join("") + '</div>' +
        '<button class="button button-ghost full-width-action" type="button" data-action="show-sights">都不是，查看全部景点</button>' +
      '</div>';
    }

    app.innerHTML = '<section class="view">' +
      pageHeading("建筑或景点识别", "上传本地图片，体验模拟候选景点确认流程。", "recognition-hub") +
      '<div class="upload-layout">' +
        '<div class="upload-panel">' +
          '<div class="upload-dropzone' + (state.previewUrl ? ' has-image' : '') + '">' + currentImage + '</div>' +
          '<div class="upload-actions">' +
            '<button class="button button-secondary" type="button" data-action="upload">' + icons.upload + '<span>' + (state.previewUrl ? '重新选择' : '上传照片') + '</span></button>' +
            '<button class="button button-ghost" type="button" data-action="camera">' + icons.camera + '<span>拍照选择</span></button>' +
            (state.previewUrl && state.recognition !== "loading" ? '<button class="button button-primary" type="button" data-action="start-recognition">开始识别</button>' : '') +
            (state.previewUrl && state.recognition !== "loading" ? '<button class="button button-ghost" type="button" data-action="clear-image">取消图片</button>' : '') +
          '</div>' +
          '<p class="privacy-note">' + (state.fileName ? '已选择：' + escapeHtml(state.fileName) + '。' : '') + '图片仅保留在当前页面内存中，刷新页面后不会保存。</p>' +
        '</div>' +
        resultPanel +
      '</div>' +
      disclaimer() +
    '</section>';
  }

  function objectProgress(activeStep) {
    const steps = [
      { id: "site", label: "选择景点" },
      { id: "building", label: "选择建筑" },
      { id: "zone", label: "选择区域" },
      { id: "photo", label: "拍摄对象" }
    ];
    const activeIndex = steps.findIndex(function (step) { return step.id === activeStep; });

    return '<ol class="step-progress" aria-label="寺庙内部对象识别进度">' + steps.map(function (step, index) {
      const className = index === activeIndex ? ' is-active' : (index < activeIndex ? ' is-complete' : '');
      return '<li class="' + className + '"' + (index === activeIndex ? ' aria-current="step"' : '') + '><span>' + (index + 1) + '</span><strong>' + step.label + '</strong></li>';
    }).join("") + '</ol>';
  }

  function selectedContext(site, building, zone) {
    const items = [];
    if (site) items.push('<div><span>当前景点</span><strong>' + escapeHtml(site.name) + '</strong></div>');
    if (building) items.push('<div><span>当前建筑</span><strong>' + escapeHtml(building.name) + '</strong></div>');
    if (zone) items.push('<div><span>当前区域</span><strong>' + escapeHtml(zone.name) + '</strong></div>');
    return '<div class="selection-context">' + items.join("") + '</div>';
  }

  function selectionCard(kind, id, name, selected, note) {
    return '<button class="selection-card' + (selected ? ' is-selected' : '') + '" type="button" data-object-' + kind + '="' + escapeHtml(id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
      '<span class="selection-mark" aria-hidden="true">' + escapeHtml(name.slice(0, 1)) + '</span>' +
      '<span><strong>' + escapeHtml(name) + '</strong><small>' + escapeHtml(note) + '</small></span>' +
      '<span class="selection-check" aria-hidden="true">' + (selected ? '✓' : '›') + '</span>' +
    '</button>';
  }

  function ensureObjectStep() {
    if (state.objectStep === "scan-success" && !getZoneQr(state.scannedZoneCode)) state.objectStep = "scan";
    if (state.objectStep === "building" && !getTempleSite(state.objectSiteId)) state.objectStep = "site";
    if (state.objectStep === "zone" && !getTempleBuilding(state.objectBuildingId)) state.objectStep = "building";
    if (["upload", "results", "detail"].indexOf(state.objectStep) !== -1 && !getTempleZone(state.objectZoneId)) {
      state.objectStep = state.objectEntryMode === "scan" ? "scan" : "zone";
    }
    if (state.objectStep === "detail" && !getTempleObject(state.selectedObjectId)) state.objectStep = "results";
  }

  function renderObjectRecognition() {
    ensureObjectStep();
    if (state.objectStep === "method") renderObjectMethod();
    if (state.objectStep === "scan") renderQrScan();
    if (state.objectStep === "scan-success") renderQrSuccess();
    if (state.objectStep === "link-error") renderInvalidZoneLink();
    if (state.objectStep === "site") renderObjectSite();
    if (state.objectStep === "building") renderObjectBuilding();
    if (state.objectStep === "zone") renderObjectZone();
    if (state.objectStep === "upload") renderObjectUpload();
    if (state.objectStep === "results") renderObjectResults();
    if (state.objectStep === "detail") renderObjectDetail();
  }

  function renderObjectMethod() {
    app.innerHTML = '<section class="view">' +
      pageHeading("寺庙内部对象识别", "请选择区域定位方式。", "recognition-hub") +
      '<div class="recognition-type-grid object-method-grid">' +
        '<button class="recognition-type-card" type="button" data-action="choose-qr-scan">' +
          '<span class="type-icon qr-type-icon" aria-hidden="true"><span class="mini-qr">▦</span></span><span><strong>扫描区域二维码</strong><small>选择测试编号，模拟读取景点、建筑和区域</small></span>' +
        '</button>' +
        '<button class="recognition-type-card" type="button" data-action="choose-manual-region">' +
          '<span class="type-icon">' + icons.search + '</span><span><strong>手动选择区域</strong><small>依次选择景点、建筑或殿堂和所在区域</small></span>' +
        '</button>' +
      '</div>' +
      '<div class="recognition-panel qr-environment-note"><h2>二维码演示说明</h2><p>当前为二维码流程演示。正式版本需要部署到HTTPS或封装为手机APP后，才能调用摄像头真实扫码。</p></div>' +
      objectDisclaimer() +
    '</section>';
  }

  function qrLocationText(qr) {
    const site = getTempleSite(qr.siteId);
    const building = getTempleBuilding(qr.buildingId);
    const zone = getTempleZone(qr.zoneId);
    if (!site || !building || !zone) return "区域映射不可用";
    return site.name + "—" + building.name + "—" + zone.name;
  }

  function renderQrScan() {
    app.innerHTML = '<section class="view">' +
      pageHeading("模拟扫描区域二维码", "不调用摄像头，请点击下方测试编号。", "object-method") +
      '<div class="qr-scanner-panel">' +
        '<div class="qr-viewfinder" role="img" aria-label="模拟二维码扫描取景框"><span class="qr-corner qr-corner-tl"></span><span class="qr-corner qr-corner-tr"></span><span class="qr-corner qr-corner-bl"></span><span class="qr-corner qr-corner-br"></span><span class="qr-scan-line"></span><div class="qr-viewfinder-copy"><strong>模拟取景框</strong><small>本页面不会调用真实摄像头</small></div></div>' +
        '<div class="qr-test-list"><h2>测试二维码</h2><p>点击任一编号，模拟扫码成功。</p>' +
          data.zoneQrCodes.map(function (qr) {
            return '<button class="qr-test-button" type="button" data-zone-qr="' + escapeHtml(qr.code) + '"><span class="qr-code-mark" aria-hidden="true">▦</span><span><strong>' + escapeHtml(qr.code) + '</strong><small>' + escapeHtml(qrLocationText(qr)) + '</small></span><span aria-hidden="true">›</span></button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="disclaimer qr-flow-notice">' + icons.info + '<span>当前为二维码流程演示。正式版本需要部署到HTTPS或封装为手机APP后，才能调用摄像头真实扫码。</span></div>' +
    '</section>';
  }

  function renderQrSuccess() {
    const qr = getZoneQr(state.scannedZoneCode);
    const site = qr ? getTempleSite(qr.siteId) : null;
    const building = qr ? getTempleBuilding(qr.buildingId) : null;
    const zone = qr ? getTempleZone(qr.zoneId) : null;
    if (!qr || !site || !building || !zone) {
      state.objectStep = state.objectEntryMode === "link" ? "link-error" : "scan";
      if (state.objectStep === "link-error") renderInvalidZoneLink();
      else renderQrScan();
      return;
    }

    const directLink = state.objectEntryMode === "link";
    const pageBackAction = directLink ? "" : "object-back-scan";
    const actions = directLink
      ? '<div class="direct-link-actions"><button class="button button-primary" type="button" data-action="qr-start-object">开始拍摄对象</button><button class="button button-secondary" type="button" data-action="link-reselect-zone">重新选择区域</button><button class="button button-ghost" type="button" data-action="home">返回首页</button></div>'
      : '<div class="step-actions"><button class="button button-primary" type="button" data-action="qr-start-object">开始拍摄对象</button><button class="button button-ghost" type="button" data-action="qr-rescan">重新扫描</button></div>';

    app.innerHTML = '<section class="view">' +
      pageHeading("区域二维码识别成功", directLink ? "已从网址参数读取区域信息，请核对。" : "请核对当前所在区域。", pageBackAction) +
      '<div class="qr-success-panel" aria-live="polite">' +
        '<span class="qr-success-icon" aria-hidden="true">✓</span><h1>扫码成功</h1><p>' + (directLink ? '已从当前链接读取本地区域映射。' : '已从本地测试映射中读取区域信息。') + '</p>' +
        '<dl class="detail-facts qr-result-facts"><div><dt>景点名称</dt><dd>' + escapeHtml(site.name) + '</dd></div><div><dt>建筑名称</dt><dd>' + escapeHtml(building.name) + '</dd></div><div><dt>区域名称</dt><dd>' + escapeHtml(zone.name) + '</dd></div><div><dt>区域编号</dt><dd class="review-status-value">' + escapeHtml(qr.code) + '</dd></div></dl>' +
        actions +
      '</div>' +
      '<div class="disclaimer qr-flow-notice">' + icons.info + '<span>当前为二维码流程演示。正式版本需要部署到HTTPS或封装为手机APP后，才能调用摄像头真实扫码。</span></div>' +
      objectDisclaimer() +
    '</section>';
  }

  function renderInvalidZoneLink() {
    const invalidCode = state.invalidZoneCode
      ? '<p class="invalid-zone-code">网址参数：<strong>' + escapeHtml(state.invalidZoneCode) + '</strong></p>'
      : '';

    app.innerHTML = '<section class="view">' +
      pageHeading("区域二维码无法识别", "链接中的区域编号无效或尚未收录。", "") +
      '<div class="qr-success-panel qr-error-panel" role="alert">' +
        '<span class="qr-success-icon qr-error-icon" aria-hidden="true">!</span><h1>无法识别此区域二维码。</h1>' +
        invalidCode +
        '<p>请选择重新扫描或手动选择区域，页面不会自动猜测区域。</p>' +
        '<div class="direct-link-actions"><button class="button button-primary" type="button" data-action="invalid-retry-scan">重新扫描</button><button class="button button-secondary" type="button" data-action="choose-manual-region">手动选择区域</button><button class="button button-ghost" type="button" data-action="home">返回首页</button></div>' +
      '</div>' +
      '<div class="disclaimer qr-flow-notice">' + icons.info + '<span>当前为二维码链接演示。手机扫码使用前，需要先将项目部署到HTTPS网址。</span></div>' +
    '</section>';
  }
  function renderObjectSite() {
    app.innerHTML = '<section class="view">' +
      pageHeading("选择景点", "寺庙内部对象识别 · 第一步", "object-method") +
      objectProgress("site") +
      '<div class="selection-panel"><h2>演示景点</h2><p>本流程使用完全虚构的测试场所。</p><div class="selection-list">' +
        data.templeSites.map(function (site) {
          return selectionCard("site", site.id, site.name, state.objectSiteId === site.id, "虚构测试景点");
        }).join("") +
      '</div><button class="button button-primary full-width-action" type="button" data-action="object-site-next"' + (state.objectSiteId ? '' : ' disabled') + '>下一步：选择建筑</button></div>' +
      objectDisclaimer() +
    '</section>';
  }

  function renderObjectBuilding() {
    const site = getTempleSite(state.objectSiteId);
    if (!site) {
      state.objectStep = "site";
      renderObjectSite();
      return;
    }
    const buildings = data.templeBuildings.filter(function (item) { return item.siteId === site.id; });

    app.innerHTML = '<section class="view">' +
      pageHeading("选择建筑或殿堂", "寺庙内部对象识别 · 第二步", "object-back-site") +
      objectProgress("building") +
      selectedContext(site) +
      '<div class="selection-panel"><h2>可选建筑</h2><div class="selection-list">' +
        buildings.map(function (building) {
          return selectionCard("building", building.id, building.name, state.objectBuildingId === building.id, "属于" + site.name);
        }).join("") +
      '</div><button class="button button-primary full-width-action" type="button" data-action="object-building-next"' + (state.objectBuildingId ? '' : ' disabled') + '>下一步：选择区域</button></div>' +
      objectDisclaimer() +
    '</section>';
  }

  function renderObjectZone() {
    const site = getTempleSite(state.objectSiteId);
    const building = getTempleBuilding(state.objectBuildingId);
    if (!site || !building) {
      state.objectStep = site ? "building" : "site";
      renderObjectRecognition();
      return;
    }
    const zones = data.templeZones.filter(function (item) {
      return item.siteId === site.id && item.buildingId === building.id;
    });

    app.innerHTML = '<section class="view">' +
      pageHeading("选择所在区域", "寺庙内部对象识别 · 第三步", "object-back-building") +
      objectProgress("zone") +
      selectedContext(site, building) +
      '<div class="selection-panel"><h2>可选区域</h2><p>选择后，候选对象将只来自这个区域的本地模拟对象库。</p><div class="selection-list">' +
        zones.map(function (zone) {
          return selectionCard("zone", zone.id, zone.name, state.objectZoneId === zone.id, building.name + "内的演示区域");
        }).join("") +
      '</div><div class="step-actions"><button class="button button-ghost" type="button" data-action="object-back-building">返回上一级</button><button class="button button-primary" type="button" data-action="object-confirm-zone"' + (state.objectZoneId ? '' : ' disabled') + '>确认所在区域</button></div></div>' +
      objectDisclaimer() +
    '</section>';
  }

  function renderObjectUpload() {
    const site = getTempleSite(state.objectSiteId);
    const building = getTempleBuilding(state.objectBuildingId);
    const zone = getTempleZone(state.objectZoneId);
    if (!site || !building || !zone) {
      state.objectStep = state.objectEntryMode === "scan" ? "scan" : "zone";
      renderObjectRecognition();
      return;
    }

    const currentImage = state.objectPreviewUrl
      ? '<img src="' + state.objectPreviewUrl + '" alt="用户选择的寺庙内部对象本地图片预览">'
      : '<div class="upload-placeholder">' + icons.image + '<h2>拍摄或上传对象图片</h2><p>图片仅保存在当前页面内存中，不会上传或用于真实识别。</p></div>';

    const statusPanel = state.objectRecognition === "loading"
      ? '<div class="recognition-panel" aria-live="polite"><div class="recognition-status"><span class="spinner" aria-hidden="true"></span><span>正在模拟识别对象…</span></div><div class="progress-track"><div class="progress-bar"></div></div><p class="privacy-note">正在查询“' + escapeHtml(zone.name) + '”本地模拟对象库，请稍候约 1.5 秒。</p></div>'
      : '<div class="recognition-panel"><h2>区域限定识别</h2><p>识别结果只会从“' + escapeHtml(zone.name) + '”的虚构测试对象中选取，最多返回三个候选。</p></div>';
    const uploadBackAction = (state.objectEntryMode === "scan" || state.objectEntryMode === "link") ? "object-back-scan-success" : "object-back-zone";
    const scanContext = (state.objectEntryMode === "scan" || state.objectEntryMode === "link") && state.scannedZoneCode
      ? '<div class="scan-code-chip"><span>扫码区域编号</span><strong>' + escapeHtml(state.scannedZoneCode) + '</strong></div>'
      : '';

    app.innerHTML = '<section class="view">' +
      pageHeading("拍摄对象", "寺庙内部对象识别 · 第四步", uploadBackAction) +
      objectProgress("photo") +
      selectedContext(site, building, zone) +
      scanContext +
      '<div class="upload-layout object-upload-layout"><div class="upload-panel">' +
        '<div class="upload-dropzone' + (state.objectPreviewUrl ? ' has-image' : '') + '">' + currentImage + '</div>' +
        '<div class="upload-actions">' +
          '<button class="button button-ghost" type="button" data-action="object-camera">' + icons.camera + '<span>拍照选择</span></button>' +
          '<button class="button button-secondary" type="button" data-action="object-upload">' + icons.upload + '<span>' + (state.objectPreviewUrl ? '重新上传' : '上传照片') + '</span></button>' +
          '<button class="button button-primary" type="button" data-action="start-object-recognition"' + (state.objectPreviewUrl && state.objectRecognition !== "loading" ? '' : ' disabled') + '>开始识别</button>' +
          (state.objectPreviewUrl && state.objectRecognition !== "loading" ? '<button class="button button-ghost" type="button" data-action="clear-object-image">取消图片</button>' : '') +
        '</div>' +
        '<p class="privacy-note">' + (state.objectFileName ? '已选择：' + escapeHtml(state.objectFileName) + '。' : '') + '图片仅保留在当前页面内存中，刷新页面后不会保存。</p>' +
      '</div>' + statusPanel + '</div>' +
      objectDisclaimer() +
    '</section>';
  }
  function objectCandidateCard(item) {
    const score = typeof item.score === "number"
      ? item.score + '%<small>模拟匹配</small>'
      : '候选<small>未设置匹配度</small>';

    return '<button class="candidate-card object-candidate-card" type="button" data-object-candidate="' + item.objectId + '">' +
      '<span class="object-thumb" aria-hidden="true">' + escapeHtml(item.type.slice(0, 1)) + '</span>' +
      '<span class="candidate-name"><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(item.type) + ' · ' + escapeHtml(item.features.join("、")) + '</small></span>' +
      '<span class="candidate-score">' + score + '</span>' +
    '</button>';
  }

  function renderObjectResults() {
    const site = getTempleSite(state.objectSiteId);
    const building = getTempleBuilding(state.objectBuildingId);
    const zone = getTempleZone(state.objectZoneId);
    if (!site || !building || !zone) {
      state.objectStep = state.objectEntryMode === "scan" ? "scan" : "zone";
      renderObjectRecognition();
      return;
    }
    const candidates = data.templeObjects.filter(function (item) {
      return item.siteId === site.id && item.buildingId === building.id && item.zoneId === zone.id;
    }).slice(0, 3);

    const resultContent = candidates.length
      ? '<div class="candidate-list">' + candidates.map(objectCandidateCard).join("") + '</div>'
      : '<div class="empty-state compact-empty"><h2>该区域暂无候选对象</h2><p>请重新拍摄，或返回修改所在区域。</p></div>';
    const changeRegionLabel = state.objectEntryMode === "link" ? "重新选择区域" : (state.objectEntryMode === "scan" ? "重新扫描区域" : "返回修改区域");
    const scanContext = (state.objectEntryMode === "scan" || state.objectEntryMode === "link") && state.scannedZoneCode
      ? '<div class="scan-code-chip"><span>扫码区域编号</span><strong>' + escapeHtml(state.scannedZoneCode) + '</strong></div>'
      : '';

    app.innerHTML = '<section class="view">' +
      pageHeading("候选对象", "请由用户确认，系统不会自动确定对象名称。", "object-back-upload") +
      objectProgress("photo") +
      selectedContext(site, building, zone) +
      scanContext +
      (state.objectPreviewUrl ? '<figure class="result-preview"><img src="' + state.objectPreviewUrl + '" alt="本次对象模拟识别图片"><figcaption>本地临时图片</figcaption></figure>' : '') +
      '<div class="recognition-panel"><div class="section-heading"><div><h2>区域内模拟候选</h2><p>最多显示三个对象</p></div></div>' +
        '<p class="result-warning">当前结果来自所选区域的模拟对象库，匹配度不代表真实识别结果。</p>' +
        resultContent +
        '<div class="result-actions"><button class="button button-ghost" type="button" data-action="object-none">以上都不是</button><button class="button button-secondary" type="button" data-action="object-retake">重新拍摄</button><button class="button button-ghost" type="button" data-action="object-change-zone">' + changeRegionLabel + '</button></div>' +
      '</div>' +
      objectDisclaimer() +
    '</section>';
  }
  function renderObjectDetail() {
    const item = getTempleObject(state.selectedObjectId);
    const site = item ? getTempleSite(item.siteId) : null;
    const building = item ? getTempleBuilding(item.buildingId) : null;
    const zone = item ? getTempleZone(item.zoneId) : null;
    if (!item || !site || !building || !zone) {
      state.objectStep = "results";
      renderObjectResults();
      return;
    }

    const detailMedia = state.objectPreviewUrl
      ? '<figure class="detail-upload"><img src="' + state.objectPreviewUrl + '" alt="用户为对象模拟识别临时上传的图片"><figcaption>本图片由用户临时上传，仅用于本次寺庙内部对象模拟识别体验。</figcaption></figure>'
      : '<div class="object-detail-placeholder">' + icons.image + '<span>本地图片预览不可用</span></div>';

    app.innerHTML = '<section class="view object-detail-view">' +
      pageHeading("对象详情", "完全虚构的测试对象内容", "object-detail-back") +
      '<div class="detail-hero object-detail-hero">' + detailMedia +
        '<div class="detail-meta"><div class="detail-title"><h1>' + escapeHtml(item.name) + '</h1><p>' + escapeHtml(item.type) + ' · ' + escapeHtml(item.location) + '</p></div>' +
        '<div class="detail-actions"><button class="button button-primary" type="button" data-action="open-speech">' + icons.speaker + '<span>语音讲解</span></button><button class="button button-secondary" type="button" data-action="open-ai">' + icons.chat + '<span>向AI提问</span></button></div>' +
        objectDisclaimer() + '</div></div>' +
      '<div class="detail-content object-detail-content">' +
        '<section class="content-panel"><h2>对象信息</h2><dl class="detail-facts"><div><dt>对象演示名称</dt><dd>' + escapeHtml(item.name) + '</dd></div><div><dt>对象类型</dt><dd>' + escapeHtml(item.type) + '</dd></div><div><dt>所在景点</dt><dd>' + escapeHtml(site.name) + '</dd></div><div><dt>所在建筑</dt><dd>' + escapeHtml(building.name) + '</dd></div><div><dt>所在区域</dt><dd>' + escapeHtml(zone.name) + '</dd></div></dl></section>' +
        '<section class="content-panel"><h2>模拟识别特征</h2><div class="feature-tags">' + item.features.map(function (feature) { return '<span>' + escapeHtml(feature) + '</span>'; }).join("") + '</div></section>' +
        '<section class="content-panel"><h2>模拟文化介绍</h2><p>' + escapeHtml(item.culturalIntroduction) + '</p></section>' +
        '<section class="content-panel"><h2>模拟历史背景</h2><p>' + escapeHtml(item.historicalBackground) + '</p></section>' +
        '<section class="content-panel"><h2>模拟人物故事</h2><p>' + escapeHtml(item.personStory) + '</p></section>' +
        '<section class="content-panel"><h2>内容分类</h2><div class="classified-content">' +
          classificationBlock("confirmed", "确定史实", ["暂无经过审核的正式内容。"]) +
          classificationBlock("pending", "学术观点", ["暂无经过审核的正式内容。"]) +
          classificationBlock("folklore", "民间传说", ["暂无经过审核的正式内容。"]) +
        '</div></section>' +
        '<section class="content-panel"><h2>参观礼仪</h2><p>' + escapeHtml(item.etiquette) + '</p></section>' +
        '<section class="content-panel review-panel"><h2>资料与审核状态</h2><dl class="detail-facts"><div><dt>资料来源状态</dt><dd>' + escapeHtml(item.sourceStatus) + '</dd></div><div><dt>审核状态</dt><dd class="review-status-value">' + escapeHtml(item.reviewStatus) + '</dd></div></dl>' + objectDisclaimer() + '</section>' +
      '</div>' +
    '</section>';
  }
  function renderDetail(id) {
    const item = getAttraction(id);
    state.selectedId = item.id;
    const nearby = item.nearby.map(getAttraction);
    const isFormalTemplate = item.contentType === "pending-real-template";
    const displayName = item.standardName || item.name;
    const identityDetails = isFormalTemplate
      ? '<div class="detail-identifiers"><span>所在城市：' + escapeHtml(item.city) + '</span><span>景点别名：' + escapeHtml(item.aliases.join("、")) + '</span></div>'
      : '';
    const reviewAlert = item.reviewNotice
      ? '<div class="review-alert">' + icons.info + '<strong>' + escapeHtml(item.reviewNotice) + '</strong></div>'
      : '';
    const showUploadedImage = state.detailUsesUpload && Boolean(state.previewUrl);
    const detailMedia = showUploadedImage
      ? '<figure class="detail-upload"><img src="' + state.previewUrl + '" alt="用户为模拟识别临时上传的图片"><figcaption>本图片由用户临时上传，仅用于本次模拟识别体验。</figcaption></figure>'
      : landmarkVisual(item);

    app.innerHTML = '<section class="view">' +
      pageHeading("景点详情", "演示图片与结构化导览内容", "detail-back") +
      '<div class="detail-hero">' +
        detailMedia +
        '<div class="detail-meta">' +
          '<div class="detail-title"><h1>' + escapeHtml(displayName) + '</h1>' + identityDetails + '<p>' + escapeHtml(item.tagline || item.summary) + '</p></div>' +
          '<div class="detail-actions">' +
            '<button class="button button-primary" type="button" data-action="open-speech">' + icons.speaker + '<span>语音讲解</span></button>' +
            '<button class="button button-secondary" type="button" data-action="open-ai">' + icons.chat + '<span>向AI提问</span></button>' +
          '</div>' +
          reviewAlert +
          disclaimer() +
        '</div>' +
      '</div>' +
      '<nav class="content-tabs" aria-label="详情内容导航">' +
        '<button type="button" data-scroll="history" class="is-active">历史背景</button>' +
        '<button type="button" data-scroll="story">人文故事</button>' +
        '<button type="button" data-scroll="architecture">建筑特点</button>' +
        '<button type="button" data-scroll="notice">参观注意事项</button>' +
      '</nav>' +
      '<div class="detail-content">' +
        contentPanel("history", "历史背景", item.history) +
        contentPanel("story", "人文故事", item.story) +
        contentPanel("architecture", "建筑特点", item.architecture) +
        contentPanel("notice", "参观注意事项", item.notice) +
        renderFormalDetails(item) +
        '<section class="content-panel" id="nearby"><h2>附近景点</h2><p>以下为本地预设的演示关联推荐，不代表实时距离或路线判断。</p><div class="nearby-grid" style="margin-top:15px;">' +
          nearby.map(function (nearbyItem) {
            return '<button type="button" class="nearby-card" data-spot="' + nearbyItem.id + '">' + landmarkVisual(nearbyItem) + '<strong>' + escapeHtml(nearbyItem.name) + '</strong></button>';
          }).join("") +
        '</div></section>' +
      '</div>' +
    '</section>';
  }

  function contentPanel(id, title, content) {
    if (typeof content === "string") {
      return '<section class="content-panel" id="' + id + '"><h2>' + title + '</h2><p>' + escapeHtml(content) + '</p></section>';
    }

    return '<section class="content-panel" id="' + id + '"><h2>' + title + '</h2><div class="classified-content">' +
      classificationBlock("confirmed", "确定史实", content.confirmed) +
      classificationBlock("pending", "待核实资料", content.pending) +
      classificationBlock("folklore", "民间传说", content.folklore) +
    '</div></section>';
  }

  function classificationBlock(type, title, items) {
    const safeItems = Array.isArray(items) && items.length ? items : ["待资料核实"];
    return '<section class="classification-block classification-' + type + '"><h3>' + title + '</h3><ul>' +
      safeItems.map(function (entry) {
        return '<li>' + escapeHtml(entry) + '</li>';
      }).join("") +
    '</ul></section>';
  }

  function contentToText(content) {
    if (typeof content === "string") return content;
    if (!content || typeof content !== "object") return "待资料核实";

    function joinEntries(items, fallback) {
      const values = Array.isArray(items) && items.length ? items : [fallback];
      return values.map(function (entry) {
        return String(entry).replace(/[。；]+$/g, "");
      }).join("；");
    }

    return [
      "确定史实：" + joinEntries(content.confirmed, "待资料核实"),
      "待核实资料：" + joinEntries(content.pending, "待资料核实"),
      "民间传说：" + joinEntries(content.folklore, "当前未录入")
    ].join("。") + "。";
  }

  function renderFormalDetails(item) {
    if (item.contentType !== "pending-real-template") return "";

    const viewpoints = Array.isArray(item.bestViewpoints) ? item.bestViewpoints.join("、") : item.bestViewpoints;
    const sources = Array.isArray(item.sources) ? item.sources : [];

    return '<section class="content-panel formal-info-panel" id="visit-info"><h2>游览建议</h2>' +
      '<dl class="detail-facts"><div><dt>建议游览时间</dt><dd>' + escapeHtml(item.suggestedVisitDuration) + '</dd></div><div><dt>最佳观赏位置</dt><dd>' + escapeHtml(viewpoints) + '</dd></div></dl>' +
    '</section>' +
    '<section class="content-panel formal-info-panel" id="sources"><h2>资料来源</h2><p>以下为计划核验来源，尚未形成正式引用。</p><ul class="source-list">' +
      sources.map(function (source) {
        return '<li><strong>' + escapeHtml(source.name) + '</strong><span>用途：' + escapeHtml(source.role) + '</span><span>状态：' + escapeHtml(source.status) + '</span><small>' + escapeHtml(source.reference) + '</small></li>';
      }).join("") +
    '</ul></section>' +
    '<section class="content-panel review-panel" id="review-status"><h2>内容审核状态</h2>' +
      '<dl class="detail-facts"><div><dt>当前状态</dt><dd class="review-status-value">' + escapeHtml(item.reviewStatus) + '</dd></div><div><dt>最后更新时间</dt><dd>' + escapeHtml(item.lastUpdated) + '</dd></div></dl>' +
      '<div class="review-alert">' + icons.info + '<strong>' + escapeHtml(item.reviewNotice) + '</strong></div>' +
    '</section>';
  }

  function renderProfile() {
    app.innerHTML = '<section class="view">' +
      pageHeading("我的", "静态演示版不建立账号，也不保存个人信息。", "home") +
      '<div class="profile-panel">' +
        '<span class="brand-seal" style="margin:0 auto 16px;">古</span>' +
        '<h2>本地演示模式</h2>' +
        '<p>当前版本无需登录。照片、识别结果和问答均只在当前浏览器页面内临时处理。</p>' +
        '<div class="hero-actions" style="justify-content:center;">' +
          '<button class="button button-primary" type="button" data-action="show-sights">浏览全部景点</button>' +
          '<button class="button button-ghost" type="button" data-action="reset-demo">清除临时状态</button>' +
        '</div>' +
      '</div>' +
      disclaimer() +
    '</section>';
  }

  function render() {
    stopSpeech();
    closeModal(false);
    if (state.screen === "home") renderHome();
    if (state.screen === "sights") renderSights();
    if (state.screen === "recognize") renderRecognition();
    if (state.screen === "detail") renderDetail(state.selectedId);
    if (state.screen === "profile") renderProfile();
    updateNavigation();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function updateNavigation() {
    const active = state.screen === "detail" ? "sights" : state.screen;
    document.querySelectorAll("[data-nav]").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.nav === active);
    });
  }

  function navigate(screen) {
    if (state.screen !== "detail") state.previousScreen = state.screen;
    state.screen = screen;
    render();
  }

  function openSpot(id, source) {
    state.previousScreen = state.screen;
    state.selectedId = id;
    state.detailUsesUpload = source === "recognition" && Boolean(state.previewUrl);
    state.screen = "detail";
    render();
  }

  function selectFile(input) {
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) return;
    if (!file.type || file.type.indexOf("image/") !== 0) {
      showToast("请选择有效的图片文件。");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("图片不能超过 10MB，请重新选择。");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (state.fileTarget === "object") {
      if (state.objectPreviewUrl) URL.revokeObjectURL(state.objectPreviewUrl);
      state.objectPreviewUrl = previewUrl;
      state.objectFileName = file.name;
      state.objectRecognition = "idle";
      state.selectedObjectId = "";
      state.recognitionMode = "object";
      state.objectStep = "upload";
      state.screen = "recognize";
    } else {
      if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
      state.previewUrl = previewUrl;
      state.fileName = file.name;
      state.recognition = "idle";
      state.detailUsesUpload = false;
      state.recognitionMode = "site";
      state.screen = "recognize";
    }
    render();
  }

  function chooseFile(target, input) {
    state.fileTarget = target;
    if (target === "object") {
      state.recognitionMode = "object";
    } else {
      state.recognitionMode = "site";
    }
    input.click();
  }

  function clearImage() {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = "";
    state.fileName = "";
    state.recognition = "idle";
    state.detailUsesUpload = false;
    renderSiteRecognition();
  }

  function clearObjectImage() {
    if (state.objectPreviewUrl) URL.revokeObjectURL(state.objectPreviewUrl);
    state.objectPreviewUrl = "";
    state.objectFileName = "";
    state.objectRecognition = "idle";
    state.selectedObjectId = "";
    renderObjectUpload();
  }

  function startRecognition() {
    if (!state.previewUrl) {
      showToast("请先选择一张图片。");
      return;
    }
    state.recognition = "loading";
    renderSiteRecognition();
    window.setTimeout(function () {
      state.recognition = "results";
      if (state.screen === "recognize" && state.recognitionMode === "site") renderSiteRecognition();
    }, 1500);
  }

  function startObjectRecognition() {
    if (!state.objectPreviewUrl) {
      showToast("请先拍摄或上传一张对象图片。");
      return;
    }
    const activeZoneId = state.objectZoneId;
    state.objectRecognition = "loading";
    renderObjectUpload();
    window.setTimeout(function () {
      if (state.objectZoneId !== activeZoneId) return;
      state.objectRecognition = "results";
      if (state.screen === "recognize" && state.recognitionMode === "object" && state.objectStep === "upload") {
        state.objectStep = "results";
        renderObjectResults();
        updateNavigation();
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }, 1500);
  }
  function openSpeech() {
    const objectMode = isObjectDetail();
    const item = objectMode ? getTempleObject(state.selectedObjectId) : getAttraction(state.selectedId);
    if (!item) {
      showToast("当前讲解内容不可用。");
      return;
    }
    state.modal = "speech";
    state.speechState = "未播放";
    modalRoot.innerHTML = '<div class="modal-backdrop" data-action="modal-backdrop">' +
      '<section class="modal" role="dialog" aria-modal="true" aria-labelledby="speech-title">' +
        '<header class="modal-header"><h2 id="speech-title">' + escapeHtml(item.name) + ' · 语音讲解</h2><button class="icon-button" type="button" data-action="close-modal" aria-label="关闭"><span aria-hidden="true">×</span></button></header>' +
        '<div class="modal-body">' +
          '<div class="speech-status" id="speech-status" aria-live="polite"><strong>状态：未播放</strong><p>语音由浏览器原生 SpeechSynthesis 朗读，不连接外部语音服务。</p></div>' +
          '<div class="control-grid">' +
            speechButton("play", "播放", icons.play) +
            speechButton("pause", "暂停", icons.pause) +
            speechButton("resume", "继续", icons.resume) +
            speechButton("stop", "停止", icons.stop) +
            speechButton("replay", "重新播放", icons.replay) +
          '</div>' +
          '<div class="speed-group" aria-label="语速选择">' +
            speedButton(0.8, "0.8倍") + speedButton(1, "1倍") + speedButton(1.2, "1.2倍") +
          '</div>' +
          (objectMode ? objectDisclaimer() : disclaimer()) +
        '</div>' +
      '</section>' +
    '</div>';
    focusModal();
  }
  function speechButton(action, label, icon) {
    return '<button class="control-button" type="button" data-speech="' + action + '">' + icon + '<span>' + label + '</span></button>';
  }

  function speedButton(value, label) {
    return '<button class="speed-button' + (state.speechRate === value ? ' is-active' : '') + '" type="button" data-rate="' + value + '">' + label + '</button>';
  }

  function speechText() {
    if (isObjectDetail()) {
      const object = getTempleObject(state.selectedObjectId);
      if (!object) return data.objectDisclaimer;
      return object.name + "。对象类型：" + object.type + "。所在位置：" + object.location +
        "。模拟识别特征：" + object.features.join("、") +
        "。模拟文化介绍：" + object.culturalIntroduction +
        "。模拟历史背景：" + object.historicalBackground +
        "。模拟人物故事：" + object.personStory +
        "。确定史实：暂无经过审核的正式内容。学术观点：暂无经过审核的正式内容。民间传说：暂无经过审核的正式内容。" +
        "参观礼仪：" + object.etiquette + "。" + data.objectDisclaimer;
    }

    const item = getAttraction(state.selectedId);
    if (item.audioGuide60s) {
      return item.audioGuide60s + "。" + (item.reviewNotice || data.disclaimer);
    }

    return item.name + "。" + item.summary + "。历史背景。" + contentToText(item.history) + "。人文故事。" + contentToText(item.story) + "。建筑特点。" + contentToText(item.architecture) + "。参观注意事项。" + contentToText(item.notice) + "。" + data.disclaimer;
  }
  function speechSupported() {
    return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  }

  function startSpeech() {
    if (!speechSupported()) {
      state.speechState = "当前浏览器不支持语音朗读";
      updateSpeechStatus();
      showToast("当前浏览器不支持 SpeechSynthesis，请直接阅读文字。");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speechText());
    utterance.lang = "zh-CN";
    utterance.rate = state.speechRate;
    utterance.onstart = function () {
      state.speechState = "正在播放";
      updateSpeechStatus();
    };
    utterance.onpause = function () {
      state.speechState = "已暂停";
      updateSpeechStatus();
    };
    utterance.onresume = function () {
      state.speechState = "继续播放";
      updateSpeechStatus();
    };
    utterance.onend = function () {
      state.speechState = "播放完成";
      updateSpeechStatus();
    };
    utterance.onerror = function (event) {
      if (event.error === "canceled" || event.error === "interrupted") return;
      state.speechState = "播放失败，请直接阅读文字";
      updateSpeechStatus();
    };
    state.speechUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if (speechSupported()) window.speechSynthesis.cancel();
    state.speechUtterance = null;
    if (state.speechState !== "未播放") state.speechState = "已停止";
    updateSpeechStatus();
  }

  function handleSpeech(action) {
    if (!speechSupported()) {
      state.speechState = "当前浏览器不支持语音朗读";
      updateSpeechStatus();
      showToast("当前浏览器不支持 SpeechSynthesis。");
      return;
    }
    if (action === "play" || action === "replay") {
      startSpeech();
      return;
    }
    if (action === "pause") {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
      } else {
        showToast("当前没有正在播放的讲解。");
      }
      return;
    }
    if (action === "resume") {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      } else {
        showToast("当前没有已暂停的讲解。");
      }
      return;
    }
    if (action === "stop") stopSpeech();
  }

  function updateSpeechStatus() {
    const element = document.getElementById("speech-status");
    if (!element) return;
    element.innerHTML = '<strong>状态：' + escapeHtml(state.speechState) + '</strong><p>当前语速：' + state.speechRate + ' 倍。语音由浏览器原生功能提供。</p>';
  }

  function setSpeechRate(rate) {
    state.speechRate = rate;
    document.querySelectorAll("[data-rate]").forEach(function (button) {
      button.classList.toggle("is-active", Number(button.dataset.rate) === rate);
    });
    updateSpeechStatus();
    if (speechSupported() && window.speechSynthesis.speaking) startSpeech();
  }

  function openAI() {
    const objectMode = isObjectDetail();
    const item = objectMode ? getTempleObject(state.selectedObjectId) : getAttraction(state.selectedId);
    if (!item) {
      showToast("当前问答内容不可用。");
      return;
    }
    state.modal = "ai";
    state.messages = [{
      role: "ai",
      text: objectMode
        ? "你可以选择一个对象快捷问题。当前为模拟回答，只匹配本地预设内容。"
        : "你可以选择一个快捷问题，或输入与“" + item.name + "”相关的问题。演示版只会匹配本地预设关键词。"
    }];
    renderAIModal();
    focusModal();
  }

  function renderAIModal() {
    const objectMode = isObjectDetail();
    const item = objectMode ? getTempleObject(state.selectedObjectId) : getAttraction(state.selectedId);
    if (!item) {
      closeModal(false);
      return;
    }
    const questions = objectMode ? data.objectQuickQuestions : data.quickQuestions;
    modalRoot.innerHTML = '<div class="modal-backdrop" data-action="modal-backdrop">' +
      '<section class="modal" role="dialog" aria-modal="true" aria-labelledby="ai-title">' +
        '<header class="modal-header"><h2 id="ai-title">' + escapeHtml(item.name) + ' · 模拟AI问答</h2><button class="icon-button" type="button" data-action="close-modal" aria-label="关闭"><span aria-hidden="true">×</span></button></header>' +
        '<div class="modal-body">' +
          '<div class="quick-grid">' + questions.map(function (question) {
            return '<button class="quick-question" type="button" data-question="' + escapeHtml(question) + '">' + escapeHtml(question) + '</button>';
          }).join("") + '</div>' +
          '<div class="chat-log" id="chat-log" aria-live="polite">' + state.messages.map(function (message) {
            return '<div class="message ' + (message.role === "user" ? 'message-user' : 'message-ai') + '">' +
              escapeHtml(message.text) +
              (message.role === "ai" ? '<small>模拟 AI 回答 · 本地预设内容</small>' : '') +
            '</div>';
          }).join("") + '</div>' +
          '<form class="qa-form" id="qa-form">' +
            '<label class="visually-hidden" for="qa-input">输入问题</label>' +
            '<input class="qa-input" id="qa-input" name="question" maxlength="120" placeholder="请输入你的问题…" autocomplete="off">' +
            '<button class="button button-primary button-small" type="submit">发送</button>' +
          '</form>' +
          (objectMode ? objectDisclaimer() : disclaimer()) +
        '</div>' +
      '</section>' +
    '</div>';
    window.setTimeout(function () {
      const log = document.getElementById("chat-log");
      if (log) log.scrollTop = log.scrollHeight;
    }, 0);
  }

  function answerQuestion(question) {
    const clean = question.trim();
    if (!clean) {
      showToast("请先输入问题。");
      return;
    }

    let answer;
    if (isObjectDetail()) {
      const object = getTempleObject(state.selectedObjectId);
      const prefix = "当前为模拟回答。正式版本只能根据经过寺庙、景区或专业人员审核的知识库回答。";
      if (!object) {
        answer = prefix + " 当前对象数据不可用。";
      } else if (/谁|什么|对象|名称|类型/.test(clean)) {
        answer = prefix + " 本地演示数据将该对象标记为“" + object.name + "”，类型为“" + object.type + "”；名称与类型均不对应任何真实对象。";
      } else if (/文化|含义|意义/.test(clean)) {
        answer = prefix + " 暂无经过审核的正式文化内容；演示版不会补写真实宗教或文物含义。";
      } else if (/特征|识别|外观|样子/.test(clean)) {
        answer = prefix + " 当前预设的模拟识别特征为：" + object.features.join("、") + "。";
      } else if (/注意|参观|礼仪|拍照|触摸/.test(clean)) {
        answer = prefix + " " + object.etiquette;
      } else {
        answer = prefix + " 演示版暂时无法匹配这个问题，请尝试询问对象类型、文化含义、识别特征或参观礼仪。";
      }
    } else {
      const item = getAttraction(state.selectedId);
      if (/历史|故事|沿革|人文/.test(clean)) {
        answer = contentToText(item.story) + " " + contentToText(item.history);
      } else if (/建筑|特点|结构|风格/.test(clean)) {
        answer = contentToText(item.architecture);
      } else if (/注意|参观|开放|票|预约|拍照/.test(clean)) {
        answer = contentToText(item.notice);
      } else if (/附近|周边|还有|景点/.test(clean)) {
        answer = "本演示版为你预设了这些关联景点：" + item.nearby.map(function (id) { return getAttraction(id).name; }).join("、") + "。该推荐不代表实时距离或路线判断。";
      } else {
        answer = "演示版暂时无法匹配这个问题。请尝试询问历史故事、建筑特点、参观注意事项或附近景点；正式信息请查询权威资料与景区官方渠道。";
      }
    }

    state.messages.push({ role: "user", text: clean });
    state.messages.push({ role: "ai", text: answer });
    renderAIModal();
    const input = document.getElementById("qa-input");
    if (input) input.focus();
  }
  function showInfo() {
    state.modal = "info";
    modalRoot.innerHTML = '<div class="modal-backdrop" data-action="modal-backdrop">' +
      '<section class="modal" role="dialog" aria-modal="true" aria-labelledby="info-title">' +
        '<header class="modal-header"><h2 id="info-title">演示说明</h2><button class="icon-button" type="button" data-action="close-modal" aria-label="关闭"><span aria-hidden="true">×</span></button></header>' +
        '<div class="modal-body"><ul class="info-list">' +
          '<li>这是无需安装、可直接双击运行的静态演示版。</li>' +
          '<li>图片仅在浏览器本地预览，不会上传到服务器。</li>' +
          '<li>识别结果和 AI 回答均为本地预设模拟内容。</li>' +
          '<li>语音讲解使用浏览器原生 SpeechSynthesis，实际支持情况取决于浏览器。</li>' +
        '</ul>' + disclaimer() + '</div>' +
      '</section>' +
    '</div>';
    focusModal();
  }

  function focusModal() {
    window.setTimeout(function () {
      const close = modalRoot.querySelector('[data-action="close-modal"]');
      if (close) close.focus();
    }, 0);
  }

  function closeModal(cancelSpeech) {
    if (cancelSpeech !== false && state.modal === "speech") stopSpeech();
    state.modal = "";
    modalRoot.innerHTML = "";
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function resetDemo() {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    if (state.objectPreviewUrl) URL.revokeObjectURL(state.objectPreviewUrl);
    state.previewUrl = "";
    state.fileName = "";
    state.recognition = "idle";
    state.detailUsesUpload = false;
    state.recognitionMode = "";
    state.fileTarget = "site";
    state.objectStep = "method";
    state.objectEntryMode = "";
    state.scannedZoneCode = "";
    state.invalidZoneCode = "";
    state.objectSiteId = "";
    state.objectBuildingId = "";
    state.objectZoneId = "";
    state.objectPreviewUrl = "";
    state.objectFileName = "";
    state.objectRecognition = "idle";
    state.selectedObjectId = "";
    state.messages = [];
    state.speechRate = 1;
    stopSpeech();
    showToast("临时演示状态已清除。");
    renderProfile();
  }

  document.addEventListener("click", function (event) {
    const nav = event.target.closest("[data-nav]");
    if (nav) {
      if (nav.dataset.nav === "recognize") {
        state.recognitionMode = "";
        state.screen = "recognize";
        render();
      } else {
        navigate(nav.dataset.nav);
      }
      return;
    }

    const siteChoice = event.target.closest("[data-object-site]");
    if (siteChoice) {
      const nextId = siteChoice.dataset.objectSite;
      if (state.objectSiteId !== nextId) {
        state.objectSiteId = nextId;
        state.objectBuildingId = "";
        state.objectZoneId = "";
        state.selectedObjectId = "";
        state.objectRecognition = "idle";
      }
      renderObjectSite();
      return;
    }

    const buildingChoice = event.target.closest("[data-object-building]");
    if (buildingChoice) {
      const nextId = buildingChoice.dataset.objectBuilding;
      const building = getTempleBuilding(nextId);
      if (!building || building.siteId !== state.objectSiteId) {
        showToast("该建筑不属于当前景点，请重新选择。");
        return;
      }
      if (state.objectBuildingId !== nextId) {
        state.objectBuildingId = nextId;
        state.objectZoneId = "";
        state.selectedObjectId = "";
        state.objectRecognition = "idle";
      }
      renderObjectBuilding();
      return;
    }

    const zoneChoice = event.target.closest("[data-object-zone]");
    if (zoneChoice) {
      const nextId = zoneChoice.dataset.objectZone;
      const zone = getTempleZone(nextId);
      if (!zone || zone.siteId !== state.objectSiteId || zone.buildingId !== state.objectBuildingId) {
        showToast("该区域不属于当前建筑，请重新选择。");
        return;
      }
      if (state.objectZoneId !== nextId) {
        state.objectZoneId = nextId;
        state.selectedObjectId = "";
        state.objectRecognition = "idle";
      }
      renderObjectZone();
      return;
    }

    const qrChoice = event.target.closest("[data-zone-qr]");
    if (qrChoice) {
      if (!applyZoneCode(qrChoice.dataset.zoneQr, "scan")) {
        showToast("该测试二维码的区域映射不可用。");
        return;
      }
      render();
      return;
    }
    const objectCandidate = event.target.closest("[data-object-candidate]");
    if (objectCandidate) {
      const item = getTempleObject(objectCandidate.dataset.objectCandidate);
      if (!item || item.zoneId !== state.objectZoneId || item.buildingId !== state.objectBuildingId || item.siteId !== state.objectSiteId) {
        showToast("候选对象与当前区域不一致，请返回重新识别。");
        return;
      }
      state.selectedObjectId = item.objectId;
      state.objectStep = "detail";
      render();
      return;
    }

    const spot = event.target.closest("[data-spot]");
    if (spot) {
      openSpot(spot.dataset.spot, spot.dataset.spotSource || "browse");
      return;
    }

    const scrollButton = event.target.closest("[data-scroll]");
    if (scrollButton) {
      const target = document.getElementById(scrollButton.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelectorAll("[data-scroll]").forEach(function (button) {
        button.classList.toggle("is-active", button === scrollButton);
      });
      return;
    }

    const question = event.target.closest("[data-question]");
    if (question) {
      answerQuestion(question.dataset.question);
      return;
    }

    const speech = event.target.closest("[data-speech]");
    if (speech) {
      handleSpeech(speech.dataset.speech);
      return;
    }

    const rate = event.target.closest("[data-rate]");
    if (rate) {
      setSpeechRate(Number(rate.dataset.rate));
      return;
    }

    const actionElement = event.target.closest("[data-action]");
    if (!actionElement) return;
    const action = actionElement.dataset.action;

    if (action === "home") navigate("home");
    if (action === "show-sights") navigate("sights");
    if (action === "recognition-hub") {
      state.recognitionMode = "";
      state.screen = "recognize";
      render();
    }
    if (action === "choose-site-recognition") {
      state.recognitionMode = "site";
      state.screen = "recognize";
      render();
    }
    if (action === "choose-object-recognition") {
      state.recognitionMode = "object";
      state.objectEntryMode = "";
      state.objectStep = "method";
      state.screen = "recognize";
      render();
    }
    if (action === "object-method") {
      state.objectStep = "method";
      render();
    }
    if (action === "choose-qr-scan") {
      state.objectEntryMode = "scan";
      state.objectStep = "scan";
      render();
    }
    if (action === "choose-manual-region") {
      state.objectEntryMode = "manual";
      state.scannedZoneCode = "";
      state.invalidZoneCode = "";
      state.objectStep = "site";
      render();
    }
    if (action === "invalid-retry-scan") {
      state.objectEntryMode = "scan";
      state.invalidZoneCode = "";
      state.objectStep = "scan";
      render();
    }
    if (action === "link-reselect-zone") {
      state.objectEntryMode = "";
      state.scannedZoneCode = "";
      state.invalidZoneCode = "";
      state.objectStep = "method";
      render();
    }
    if (action === "object-back-scan" || action === "qr-rescan") {
      state.objectStep = "scan";
      render();
    }
    if (action === "qr-start-object") {
      state.objectRecognition = "idle";
      state.selectedObjectId = "";
      state.objectStep = "upload";
      render();
    }
    if (action === "object-back-scan-success") {
      state.objectStep = "scan-success";
      render();
    }
    if (action === "camera") chooseFile("site", cameraInput);
    if (action === "upload") chooseFile("site", uploadInput);
    if (action === "object-camera") chooseFile("object", cameraInput);
    if (action === "object-upload") chooseFile("object", uploadInput);
    if (action === "start-recognition") startRecognition();
    if (action === "start-object-recognition") startObjectRecognition();
    if (action === "clear-image") clearImage();
    if (action === "clear-object-image") clearObjectImage();

    if (action === "object-site-next" && state.objectSiteId) {
      state.objectStep = "building";
      render();
    }
    if (action === "object-back-site") {
      state.objectStep = "site";
      render();
    }
    if (action === "object-building-next" && state.objectBuildingId) {
      state.objectStep = "zone";
      render();
    }
    if (action === "object-back-building") {
      state.objectStep = "building";
      render();
    }
    if (action === "object-confirm-zone" && state.objectZoneId) {
      state.objectEntryMode = "manual";
      state.scannedZoneCode = "";
      state.objectRecognition = "idle";
      state.selectedObjectId = "";
      state.objectStep = "upload";
      render();
    }
    if (action === "object-back-zone") {
      state.objectRecognition = "idle";
      state.selectedObjectId = "";
      state.objectStep = "zone";
      render();
    }
    if (action === "object-change-zone") {
      state.objectRecognition = "idle";
      state.selectedObjectId = "";
      state.objectStep = state.objectEntryMode === "link" ? "method" : (state.objectEntryMode === "scan" ? "scan" : "zone");
      render();
    }
    if (action === "object-back-upload" || action === "object-retake") {
      state.objectRecognition = "idle";
      state.objectStep = "upload";
      render();
    }
    if (action === "object-none") {
      state.objectRecognition = "idle";
      state.selectedObjectId = "";
      state.objectStep = state.objectEntryMode === "link" ? "method" : (state.objectEntryMode === "scan" ? "scan" : "zone");
      render();
      showToast(state.objectEntryMode === "scan" ? "请重新扫描区域二维码，或返回后重新拍摄。" : "请重新选择区域，或返回后重新拍摄。");
    }
    if (action === "object-detail-back") {
      state.objectStep = "results";
      render();
    }

    if (action === "detail-back") navigate(state.previousScreen === "detail" ? "sights" : state.previousScreen);
    if (action === "open-speech") openSpeech();
    if (action === "open-ai") openAI();
    if (action === "show-info") showInfo();
    if (action === "close-modal") closeModal(true);
    if (action === "modal-backdrop" && event.target === actionElement) closeModal(true);
    if (action === "clear-search") {
      const input = document.getElementById("sight-search");
      if (input) {
        input.value = "";
        filterSights("");
        input.focus();
      }
    }
    if (action === "reset-demo") resetDemo();
  });
  document.addEventListener("submit", function (event) {
    if (event.target.id !== "qa-form") return;
    event.preventDefault();
    const input = document.getElementById("qa-input");
    answerQuestion(input ? input.value : "");
  });

  document.addEventListener("input", function (event) {
    if (event.target.id === "sight-search") filterSights(event.target.value);
  });

  function filterSights(value) {
    const query = value.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll("[data-sight-item]").forEach(function (item) {
      const visible = item.dataset.name.toLowerCase().indexOf(query) !== -1;
      item.hidden = !visible;
      if (visible) count += 1;
    });
    const empty = document.getElementById("search-empty");
    const grid = document.getElementById("sight-grid");
    if (empty) empty.hidden = count !== 0;
    if (grid) grid.hidden = count === 0;
  }

  cameraInput.addEventListener("change", function () {
    selectFile(cameraInput);
  });

  uploadInput.addEventListener("change", function () {
    selectFile(uploadInput);
  });

  window.addEventListener("beforeunload", function () {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    if (state.objectPreviewUrl) URL.revokeObjectURL(state.objectPreviewUrl);
    stopSpeech();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && state.modal) closeModal(true);
  });

  function initializeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("zone")) return;

    const rawZoneCode = params.get("zone");
    const normalizedZoneCode = String(rawZoneCode || "").trim().toUpperCase();
    state.screen = "recognize";
    state.recognitionMode = "object";

    if (!applyZoneCode(normalizedZoneCode, "link")) {
      state.objectEntryMode = "link";
      state.scannedZoneCode = "";
      state.invalidZoneCode = normalizedZoneCode || "空参数";
      state.objectStep = "link-error";
    }
  }

  initializeFromUrl();
  render();
})();

















