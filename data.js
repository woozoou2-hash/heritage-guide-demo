(function () {
  "use strict";

  const DISCLAIMER = "当前内容为产品演示数据，上线前需要经过权威资料核实和人工审核。";
  const OBJECT_DISCLAIMER = "当前对象名称、故事和文化内容均为产品演示数据，不代表任何真实寺庙、人物、神祇或文物。";

  const attractions = [
    {
      id: "potala",
      name: "布达拉宫",
      contentType: "pending-real-template",
      standardName: "布达拉宫",
      aliases: ["待资料核实"],
      city: "拉萨市",
      mark: "宫",
      palette: ["#8c1722", "#d8b99a"],
      tagline: "位于拉萨市的古迹景点；详细历史与建筑资料尚待权威来源核实。",
      summary: "布达拉宫正式内容模板已建立，当前仅保留可确认的基础信息，其余资料等待权威来源核实与人工审核。",
      audioGuide60s: "您正在了解的是布达拉宫，景点位于拉萨市。本段为约六十秒的待审核讲解模板。关于建筑年代、历次营建、重要人物及历史事件，当前统一标记为待资料核实；关于建筑布局、材料、艺术特征与保护信息，也需要依据官方公开资料和权威出版物逐项确认。涉及民间传说的内容将单独标注，不与确定史实混写。参观前请查询景区官方发布的预约、开放时间、票务与拍摄规定。待权威资料审核完成后，本稿将替换为附有来源的正式讲解内容。",
      history: {
        confirmed: ["景点标准名称为布达拉宫。", "所在城市为拉萨市。"],
        pending: ["具体始建年代、历次营建与扩建过程、相关历史人物及事件：待资料核实。", "文物保护级别、相关名录信息及历史沿革表述：待权威资料核实后填写。"],
        folklore: ["当前未录入民间传说；如后续收录，将单独注明来源、流传范围与审核状态。"]
      },
      architecture: {
        confirmed: ["当前模板暂未收录经过本项目审核的建筑细节。"],
        pending: ["建筑布局、层级关系、材料、色彩、装饰与艺术特征：待资料核实。", "建筑保护与修缮信息：待资料核实。"],
        folklore: ["本栏目不收录未注明来源的建筑传说。"]
      },
      story: {
        confirmed: ["当前模板暂未收录经过本项目审核的人文故事。"],
        pending: ["与景点相关的重要人物、公共文化故事与历史事件叙述：待资料核实。"],
        folklore: ["当前未录入民间传说；后续如收录，将与确定史实分开展示。"]
      },
      notice: {
        confirmed: ["实际参观应遵守景区现场管理要求。"],
        pending: ["开放时间、预约方式、票务、安检、拍摄规定及无障碍信息：待资料核实，请以景区官方最新公告为准。"],
        folklore: ["不适用。"]
      },
      suggestedVisitDuration: "待资料核实",
      bestViewpoints: ["待资料核实"],
      sources: [
        { name: "景区官方公开资料", role: "基础信息与参观规定", status: "待资料核实", reference: "待补充官方页面或正式文件" },
        { name: "国家及地方文物主管部门公开资料", role: "文物保护与名录信息", status: "待资料核实", reference: "待补充正式文件" },
        { name: "权威出版物或学术资料", role: "历史、建筑与人文内容", status: "待资料核实", reference: "待登记书名、作者、出版信息与页码" }
      ],
      reviewStatus: "待权威资料审核",
      reviewNotice: "本内容尚未完成权威资料审核，仅用于产品测试。",
      lastUpdated: "2026-07-29",
      nearby: ["jokhang", "barkhor", "norbulingka"]
    },
    {
      id: "jokhang",
      name: "大昭寺",
      mark: "昭",
      palette: ["#4c6174", "#d6dfe4"],
      summary: "本页展示景点详情、语音讲解与模拟问答的产品流程，不作为正式历史资料。",
      history: "历史背景演示区：正式内容将依据权威出版物和管理机构资料编写，并经过人工复核后发布。",
      story: "人文故事演示区：将以尊重当地文化和宗教传统为前提，选择有清晰来源的公众导览内容。",
      architecture: "建筑特点演示区：当前仅保留栏目与阅读层级，具体描述须由可靠资料支持。",
      notice: "参观提示演示区：请尊重现场秩序与相关规定；实际开放、预约及拍摄要求以官方最新信息为准。",
      nearby: ["barkhor", "potala", "norbulingka"]
    },
    {
      id: "barkhor",
      name: "八廓街",
      mark: "廓",
      palette: ["#a56f35", "#e5d3b5"],
      summary: "本页以演示数据呈现街区类景点的导览方式，具体文化与历史信息尚待核实。",
      history: "历史背景演示区：正式版本将梳理街区发展与文化脉络，并逐项登记资料来源。",
      story: "人文故事演示区：未来内容将聚焦经核实的公共文化故事，避免将传闻写作事实。",
      architecture: "建筑特点演示区：正式内容将说明街区空间与建筑观察重点，当前不提供未经审核的细节。",
      notice: "参观提示演示区：街区客流与管理要求可能变化，请留意现场提示并以官方发布为准。",
      nearby: ["jokhang", "potala", "norbulingka"]
    },
    {
      id: "norbulingka",
      name: "罗布林卡",
      mark: "林",
      palette: ["#557055", "#d9e1cc"],
      summary: "本页用于展示园林类景点的移动端导览结构，当前文字均为产品演示占位内容。",
      history: "历史背景演示区：正式版本将在查证权威资料后补充历史沿革，不在演示阶段填写具体结论。",
      story: "人文故事演示区：将选取来源清楚、适合公共传播且通过人工审核的内容。",
      architecture: "建筑特点演示区：未来将按空间、景观和建筑观察维度组织资料，当前仅演示栏目。",
      notice: "参观提示演示区：开放区域、票务和活动安排以景区官方最新公告为准。",
      nearby: ["potala", "jokhang", "barkhor"]
    },
    {
      id: "drepung",
      name: "哲蚌寺",
      mark: "哲",
      palette: ["#6d687b", "#ddd8e4"],
      summary: "本页演示景点浏览和交互功能，不提供未经权威资料核实的详细史实。",
      history: "历史背景演示区：正式内容将由可靠资料支持，并记录来源、核实时间与审核人员。",
      story: "人文故事演示区：未来仅呈现经过核实、表达准确且尊重宗教文化的导览故事。",
      architecture: "建筑特点演示区：此处预留正式建筑导览内容，演示版不填写未经审核的细节。",
      notice: "参观提示演示区：请遵守现场礼仪与管理要求，出行前查询官方开放和预约信息。",
      nearby: ["potala", "jokhang", "norbulingka"]
    }
  ];

  const recognitionCandidates = [
    { id: "potala", score: 92 },
    { id: "jokhang", score: 76 },
    { id: "norbulingka", score: 61 }
  ];

  const quickQuestions = [
    "这里有什么历史故事？",
    "建筑有什么特点？",
    "参观时要注意什么？",
    "附近还有哪些景点？"
  ];

  const templeSites = [
    {
      id: "example-temple",
      name: "示例寺院",
      buildingIds: ["main-hall", "display-hall"]
    }
  ];

  const templeBuildings = [
    {
      id: "main-hall",
      siteId: "example-temple",
      name: "主殿",
      zoneIds: ["main-east", "main-center", "main-west"]
    },
    {
      id: "display-hall",
      siteId: "example-temple",
      name: "展示殿",
      zoneIds: ["display-one", "display-two"]
    }
  ];

  const templeZones = [
    { id: "main-east", siteId: "example-temple", buildingId: "main-hall", name: "东侧区域" },
    { id: "main-center", siteId: "example-temple", buildingId: "main-hall", name: "中央区域" },
    { id: "main-west", siteId: "example-temple", buildingId: "main-hall", name: "西侧区域" },
    { id: "display-one", siteId: "example-temple", buildingId: "display-hall", name: "第一展区" },
    { id: "display-two", siteId: "example-temple", buildingId: "display-hall", name: "第二展区" }
  ];

  const zoneQrCodes = [
    { code: "ZONE-001", siteId: "example-temple", buildingId: "main-hall", zoneId: "main-east" },
    { code: "ZONE-002", siteId: "example-temple", buildingId: "main-hall", zoneId: "main-center" },
    { code: "ZONE-003", siteId: "example-temple", buildingId: "display-hall", zoneId: "display-one" }
  ];

  const templeObjects = [
    {
      objectId: "example-statue-a",
      siteId: "example-temple",
      buildingId: "main-hall",
      zoneId: "main-east",
      name: "示例雕像A",
      type: "雕像",
      location: "主殿东侧区域",
      features: ["坐姿", "头冠", "右手持物"],
      score: 88,
      culturalIntroduction: "本段仅用于演示文化介绍栏目，不对应任何真实文化含义。",
      historicalBackground: "本段仅用于演示历史背景栏目，不对应任何真实年代、事件或沿革。",
      personStory: "本段仅用于演示人物故事栏目，不对应任何真实人物或神祇。",
      etiquette: "请遵守现场标识与工作人员指引；本条仅为产品流程演示，不代表真实场所规定。",
      sourceStatus: "虚构测试数据，无真实资料来源",
      reviewStatus: "产品演示数据，未审核"
    },
    {
      objectId: "example-statue-b",
      siteId: "example-temple",
      buildingId: "main-hall",
      zoneId: "main-east",
      name: "示例雕像B",
      type: "雕像",
      location: "主殿东侧区域",
      features: ["站姿", "双手置于胸前"],
      score: 72,
      culturalIntroduction: "本段仅用于演示文化介绍栏目，不对应任何真实文化含义。",
      historicalBackground: "本段仅用于演示历史背景栏目，不对应任何真实年代、事件或沿革。",
      personStory: "本段仅用于演示人物故事栏目，不对应任何真实人物或神祇。",
      etiquette: "请遵守现场标识与工作人员指引；本条仅为产品流程演示，不代表真实场所规定。",
      sourceStatus: "虚构测试数据，无真实资料来源",
      reviewStatus: "产品演示数据，未审核"
    },
    {
      objectId: "example-mural-a",
      siteId: "example-temple",
      buildingId: "main-hall",
      zoneId: "main-east",
      name: "示例壁画A",
      type: "壁画",
      location: "主殿东侧区域",
      features: ["多人物构图", "红色背景"],
      score: 54,
      culturalIntroduction: "本段仅用于演示文化介绍栏目，不对应任何真实文化含义。",
      historicalBackground: "本段仅用于演示历史背景栏目，不对应任何真实年代、事件或沿革。",
      personStory: "本段仅用于演示人物故事栏目，不对应任何真实人物或神祇。",
      etiquette: "请遵守现场标识与工作人员指引；本条仅为产品流程演示，不代表真实场所规定。",
      sourceStatus: "虚构测试数据，无真实资料来源",
      reviewStatus: "产品演示数据，未审核"
    },
    {
      objectId: "example-ritual-object-a",
      siteId: "example-temple",
      buildingId: "display-hall",
      zoneId: "display-one",
      name: "示例法器A",
      type: "器物",
      location: "展示殿第一展区",
      features: ["金属材质", "圆形纹饰"],
      score: null,
      culturalIntroduction: "本段仅用于演示文化介绍栏目，不对应任何真实文化含义。",
      historicalBackground: "本段仅用于演示历史背景栏目，不对应任何真实年代、事件或沿革。",
      personStory: "本段仅用于演示人物故事栏目，不对应任何真实人物或神祇。",
      etiquette: "请遵守现场标识与工作人员指引；本条仅为产品流程演示，不代表真实场所规定。",
      sourceStatus: "虚构测试数据，无真实资料来源",
      reviewStatus: "产品演示数据，未审核"
    }
  ];

  const objectQuickQuestions = [
    "这个对象是谁或是什么？",
    "它有什么文化含义？",
    "它有哪些识别特征？",
    "参观时需要注意什么？"
  ];

  window.PROTOTYPE_DATA = {
    disclaimer: DISCLAIMER,
    objectDisclaimer: OBJECT_DISCLAIMER,
    attractions: attractions,
    recognitionCandidates: recognitionCandidates,
    quickQuestions: quickQuestions,
    templeSites: templeSites,
    templeBuildings: templeBuildings,
    templeZones: templeZones,
    zoneQrCodes: zoneQrCodes,
    templeObjects: templeObjects,
    objectQuickQuestions: objectQuickQuestions
  };
})();



