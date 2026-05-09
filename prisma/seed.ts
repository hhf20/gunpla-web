import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

import { hashPassword } from '../src/lib/auth'
import { WORK_CATEGORIES } from '../src/lib/works'

const prisma = new PrismaClient()

function stringify(value: unknown) {
  return JSON.stringify(value)
}

const titleSeeds = [
  {
    name: '新手装配员',
    description: '完成注册并开始参与模型社区。',
    badge: 'Starter',
    color: '#94A3B8',
    rarity: 'common',
    autoUnlock: true,
    unlockScore: 0,
  },
  {
    name: '资料补完者',
    description: '积极补充模型资料与条目内容。',
    badge: 'Archivist',
    color: '#38BDF8',
    rarity: 'rare',
    autoUnlock: true,
    unlockScore: 500,
  },
  {
    name: '作品展示者',
    description: '上传作品并持续分享制作成果。',
    badge: 'Builder',
    color: '#22C55E',
    rarity: 'rare',
    autoUnlock: true,
    unlockScore: 1200,
  },
  {
    name: '社区引导者',
    description: '在社区与投稿区保持高质量输出。',
    badge: 'Guide',
    color: '#F59E0B',
    rarity: 'epic',
    autoUnlock: false,
    unlockScore: 3000,
  },
]

const levelSeeds = [
  {
    order: 1,
    name: '入门',
    title: '新手装配员',
    description: '刚进入平台，开始建立自己的模型档案与作品记录。',
    badge: 'L1',
    color: '#94A3B8',
    effect: null,
    minScore: 0,
    maxScore: 199,
    unlockTitleName: '新手装配员',
  },
  {
    order: 2,
    name: '进阶',
    title: '资料补完者',
    description: '已经具备基础贡献能力，开始参与资料校对和补录。',
    badge: 'L2',
    color: '#38BDF8',
    effect: 'glow',
    minScore: 200,
    maxScore: 799,
    unlockTitleName: '资料补完者',
  },
  {
    order: 3,
    name: '熟练',
    title: '作品展示者',
    description: '稳定发布作品与内容，形成个人展示面板。',
    badge: 'L3',
    color: '#22C55E',
    effect: 'glow',
    minScore: 800,
    maxScore: 1999,
    unlockTitleName: '作品展示者',
  },
  {
    order: 4,
    name: '核心',
    title: '社区引导者',
    description: '持续贡献优质内容，能够带动社区互动与资料完善。',
    badge: 'L4',
    color: '#F59E0B',
    effect: 'legendary',
    minScore: 2000,
    maxScore: null,
    unlockTitleName: '社区引导者',
  },
]

const manufacturerSeeds = [
  {
    slug: 'bandai-spirits',
    name: '万代魂',
    nameEn: 'Bandai Spirits',
    country: '日本',
    foundedYear: 1950,
    kitCount: 3200,
    website: 'https://bandai-hobby.net',
    description: '高达、30MM、Figure-rise 等塑料模型产品线核心厂商。',
  },
  {
    slug: 'kotobukiya',
    name: '寿屋',
    nameEn: 'Kotobukiya',
    country: '日本',
    foundedYear: 1953,
    kitCount: 980,
    website: 'https://www.kotobukiya.co.jp',
    description: '以机甲娘、机战、美少女与原创机体模型见长。',
  },
  {
    slug: 'tamiya',
    name: '田宫',
    nameEn: 'Tamiya',
    country: '日本',
    foundedYear: 1946,
    kitCount: 1800,
    website: 'https://www.tamiya.com',
    description: '军事、汽车与工具周边生态完整，适合资料库扩展。',
  },
]

const modelSeeds = [
  {
    archiveNumber: 'PMA-000101',
    name: 'RX-78-2 高达 Ver.3.0',
    nameEn: 'RX-78-2 Gundam Ver.3.0',
    brand: 'BANDAI',
    manufacturerSlug: 'bandai-spirits',
    scale: '1/100',
    grade: 'MG',
    series: '机动战士高达',
    releaseYear: 2013,
    releaseMonth: 8,
    releasePrice: 4500,
    productCode: '0183654',
    originalPriceJPY: 4500,
    originalPriceCNY: 269,
    currentPriceMinCNY: 320,
    currentPriceMaxCNY: 499,
    reprintPlan: '近期再版',
    reprintDate: '2026-08',
    reprintPriceJPY: 4500,
    boxDimensions: '39 x 31 x 10 cm',
    ageRating: '15岁以上',
    requiresBattery: false,
    piecesCount: 270,
    runnerCount: 16,
    height: '18 cm',
    weight: '43.4 t',
    material: 'PS / PE / ABS',
    paintDifficulty: '无需涂装',
    customizationLevel: '中',
    assemblyDifficulty: 'moderate',
    distributionType: '一般通贩',
    rarity: '普通',
    markingType: '贴纸 + 水贴',
    status: 'released',
    reviewStatus: 'approved',
    rating: 4.8,
    ratingCount: 428,
    inCollection: true,
    isLegendary: true,
    isFeatured: true,
    editorPick: true,
    tags: ['高达', '元祖', 'MG', 'Ver.3.0'],
    images: [],
    thumbnail: null,
    description: 'MG 经典代表作，适合作为首页展示、档案详情与价格字段回归样本。',
    specifications: {
      机体编号: 'RX-78-2',
      机体类型: '泛用试作型 MS',
      驾驶员: '阿姆罗·雷',
      出处: '机动战士高达',
    },
    armaments: [
      {
        id: 'pma-rx78-rifle',
        name: '光束步枪',
        nameEn: 'Beam Rifle',
        description: '标准主武装。',
        count: 1,
      },
      {
        id: 'pma-rx78-saber',
        name: '光束军刀',
        nameEn: 'Beam Saber',
        description: '近战武装。',
        count: 2,
      },
    ],
    relatedVariants: [
      {
        id: 'pma-rx78-2-origin',
        modelNumber: 'RX-78-02',
        name: 'RX-78-02 Origin',
        scale: '1/144',
        grade: 'HG',
        releaseYear: 2015,
        thumbnail: '',
      },
    ],
  },
  {
    archiveNumber: 'PMA-000102',
    name: 'ν高达 Ver.Ka',
    nameEn: 'Nu Gundam Ver.Ka',
    brand: 'BANDAI',
    manufacturerSlug: 'bandai-spirits',
    scale: '1/100',
    grade: 'MG',
    series: '机动战士高达 逆袭的夏亚',
    releaseYear: 2012,
    releaseMonth: 12,
    releasePrice: 7000,
    productCode: '0181598',
    originalPriceJPY: 7000,
    originalPriceCNY: 399,
    currentPriceMinCNY: 460,
    currentPriceMaxCNY: 699,
    reprintPlan: '无再版计划',
    reprintDate: null,
    reprintPriceJPY: null,
    boxDimensions: '39 x 31 x 13 cm',
    ageRating: '15岁以上',
    requiresBattery: false,
    piecesCount: 360,
    runnerCount: 26,
    height: '22 cm',
    weight: '27.9 t',
    material: 'PS / ABS',
    paintDifficulty: '无需涂装',
    customizationLevel: '高',
    assemblyDifficulty: 'difficult',
    distributionType: '一般通贩',
    rarity: '普通',
    markingType: '水贴',
    status: 'released',
    reviewStatus: 'approved',
    rating: 4.9,
    ratingCount: 512,
    inCollection: true,
    isLegendary: true,
    isFeatured: true,
    editorPick: true,
    tags: ['高达', 'ν高达', 'Ver.Ka', 'MG'],
    images: [],
    thumbnail: null,
    description: '价格、再版、规格字段都较完整，适合作为档案详情页验证数据。',
    specifications: {
      机体编号: 'RX-93',
      机体类型: '新吉恩战争后期试作型 MS',
      驾驶员: '阿姆罗·雷',
      出处: '逆袭的夏亚',
    },
    armaments: [
      {
        id: 'pma-nu-funnel',
        name: '浮游炮',
        nameEn: 'Fin Funnel',
        description: '背部可拆分浮游炮系统。',
        count: 6,
      },
    ],
    relatedVariants: [
      {
        id: 'pma-hi-nu-vk',
        modelNumber: 'RX-93-v2',
        name: 'Hi-ν高达 Ver.Ka',
        scale: '1/100',
        grade: 'MG',
        releaseYear: 2014,
        thumbnail: '',
      },
    ],
  },
  {
    archiveNumber: 'PMA-000103',
    name: '狮鹫 Arcanadea Lumitea',
    nameEn: 'Arcanadea Lumitea',
    brand: 'KOTOBUKIYA',
    manufacturerSlug: 'kotobukiya',
    scale: 'Non Scale',
    grade: 'Character Model',
    series: 'Arcanadea',
    releaseYear: 2024,
    releaseMonth: 3,
    releasePrice: 7800,
    productCode: 'AR001',
    originalPriceJPY: 7800,
    originalPriceCNY: 369,
    currentPriceMinCNY: 399,
    currentPriceMaxCNY: 560,
    reprintPlan: '近期再版',
    reprintDate: '2026-07',
    reprintPriceJPY: 7800,
    boxDimensions: '31 x 19 x 12 cm',
    ageRating: '15岁以上',
    requiresBattery: false,
    piecesCount: 290,
    runnerCount: 18,
    height: '17 cm',
    weight: null,
    material: 'PS / ABS / PVC',
    paintDifficulty: '简单涂装',
    customizationLevel: '高',
    assemblyDifficulty: 'moderate',
    distributionType: '一般通贩',
    rarity: '普通',
    markingType: '贴纸',
    status: 'released',
    reviewStatus: 'approved',
    rating: 4.6,
    ratingCount: 168,
    inCollection: false,
    isLegendary: false,
    isFeatured: true,
    editorPick: false,
    tags: ['寿屋', '机甲娘', 'Arcanadea'],
    images: [],
    thumbnail: null,
    description: '用于覆盖非高达系条目，避免首页和档案库过度单一。',
    specifications: {
      系列: 'Arcanadea',
      厂商: 'Kotobukiya',
      特色: '可切换普通 / 战斗形态',
      附件: '表情件、武器件、透明特效件',
    },
    armaments: [],
    relatedVariants: [],
  },
  {
    archiveNumber: 'PMA-000104',
    name: 'F-14A Tomcat Black Knights',
    nameEn: 'F-14A Tomcat Black Knights',
    brand: 'TAMIYA',
    manufacturerSlug: 'tamiya',
    scale: '1/48',
    grade: 'Aircraft',
    series: 'Modern Aircraft',
    releaseYear: 2023,
    releaseMonth: 11,
    releasePrice: 6200,
    productCode: '61122',
    originalPriceJPY: 6200,
    originalPriceCNY: 298,
    currentPriceMinCNY: 328,
    currentPriceMaxCNY: 448,
    reprintPlan: '无再版计划',
    reprintDate: null,
    reprintPriceJPY: null,
    boxDimensions: '38 x 24 x 9 cm',
    ageRating: '14岁以上',
    requiresBattery: false,
    piecesCount: 240,
    runnerCount: 14,
    height: null,
    weight: null,
    material: 'PS',
    paintDifficulty: '中等涂装',
    customizationLevel: '中',
    assemblyDifficulty: 'moderate',
    distributionType: '一般通贩',
    rarity: '普通',
    markingType: '水贴',
    status: 'released',
    reviewStatus: 'approved',
    rating: 4.5,
    ratingCount: 96,
    inCollection: false,
    isLegendary: false,
    isFeatured: false,
    editorPick: false,
    tags: ['战机', '田宫', 'F-14'],
    images: [],
    thumbnail: null,
    description: '作为非机甲品类样本，帮助首页与档案筛选覆盖多类型模型。',
    specifications: {
      机型: 'F-14A',
      涂装: 'VF-154 Black Knights',
      类别: '舰载战斗机',
      比例: '1/48',
    },
    armaments: [],
    relatedVariants: [],
  },
]

const encyclopediaCategorySeeds = [
  {
    slug: 'basics',
    title: '基础知识',
    description: '适合新用户快速理解比例、系列、规格与购买信息。',
    icon: 'BookOpen',
    order: 1,
  },
  {
    slug: 'techniques',
    title: '制作技巧',
    description: '围绕素组、渗线、喷涂、旧化等流程持续补充。',
    icon: 'Wrench',
    order: 2,
  },
  {
    slug: 'history',
    title: '品牌与历史',
    description: '沉淀厂牌、系列与经典产品线的背景信息。',
    icon: 'Clock3',
    order: 3,
  },
]

const encyclopediaArticleSeeds = [
  {
    slug: 'grade-system-intro',
    categorySlug: 'basics',
    title: '模型等级系统入门',
    subtitle: '快速理解 HG、MG、RG、PG 与角色模型常见分层。',
    content: '本文用于项目初始化阶段，帮助前台百科页、搜索页和后台审核页拥有真实可展示的数据。',
    summary: '了解常见模型等级与适用场景。',
    tags: '等级, HG, MG, RG, 入门',
    type: '基础指南',
    reviewStatus: 'approved',
    views: 1820,
    rating: 4.7,
    isHot: true,
    author: 'PMA 编辑部',
  },
  {
    slug: 'panel-line-workflow',
    categorySlug: 'techniques',
    title: '渗线与补色的基础流程',
    subtitle: '适合站内投稿和资料内容统一审核标准。',
    content: '通过统一的步骤说明，让教程类投稿与百科文章能在结构上更容易审核与展示。',
    summary: '从工具准备到收尾保护的简明流程。',
    tags: '教程, 渗线, 补色, 制作',
    type: '制作教程',
    reviewStatus: 'approved',
    views: 1260,
    rating: 4.6,
    isHot: false,
    author: 'PMA 编辑部',
  },
  {
    slug: 'bandai-product-lines',
    categorySlug: 'history',
    title: '万代模型产品线概览',
    subtitle: '用于首页推荐和百科列表的品牌背景样本。',
    content: '从通贩到限定、从 HG 到 MGEX，梳理项目当前档案库里最常涉及的产品线。',
    summary: '理解万代模型产品线结构。',
    tags: '品牌, 万代, 产品线',
    type: '品牌资料',
    reviewStatus: 'approved',
    views: 980,
    rating: 4.5,
    isHot: false,
    author: 'PMA 编辑部',
  },
]

const contributorSeeds = [
  {
    username: 'ArchiveCore',
    avatar: null,
    role: '档案校对',
    score: 1680,
    rank: 1,
    contributions: 42,
  },
  {
    username: 'BuildLog',
    avatar: null,
    role: '作品作者',
    score: 1260,
    rank: 2,
    contributions: 27,
  },
  {
    username: 'NewsWatcher',
    avatar: null,
    role: '资讯整理',
    score: 980,
    rank: 3,
    contributions: 18,
  },
]

const userSeeds = [
  {
    username: 'pma_demo',
    email: 'demo@pma.local',
    password: 'demo123',
    avatar: null,
    score: 860,
    totalScore: 1320,
    title: '作品展示者',
    contributions: 12,
    reviews: 3,
    collections: 6,
    works: 2,
    isActive: true,
    isAdmin: false,
    levelOrder: 3,
  },
  {
    username: 'archive_editor',
    email: 'editor@pma.local',
    password: 'editor123',
    avatar: null,
    score: 2120,
    totalScore: 3180,
    title: '社区引导者',
    contributions: 24,
    reviews: 8,
    collections: 9,
    works: 1,
    isActive: true,
    isAdmin: false,
    levelOrder: 4,
  },
]

const workSeeds = [
  {
    title: 'RX-78-2 Ver.3.0 素组完成',
    description: '记录一次完整的素组流程，用于作品库和后台审核联调。',
    category: WORK_CATEGORIES[0],
    tags: ['素组', '元祖', 'Ver.3.0'],
    imageUrls: ['/uploads/demo-rx78-1.png'],
    coverImageUrl: '/uploads/demo-rx78-1.png',
    modelArchiveNumber: 'PMA-000101',
    authorUsername: 'pma_demo',
    reviewStatus: 'approved',
    views: 320,
    likes: 41,
    isFeatured: true,
  },
  {
    title: 'ν高达 Ver.Ka 水贴施工记录',
    description: '主要展示分段施工和水贴阶段的照片位规划。',
    category: WORK_CATEGORIES[1],
    tags: ['Ver.Ka', '水贴', '施工'],
    imageUrls: ['/uploads/demo-nu-verka-1.png'],
    coverImageUrl: '/uploads/demo-nu-verka-1.png',
    modelArchiveNumber: 'PMA-000102',
    authorUsername: 'archive_editor',
    reviewStatus: 'pending',
    views: 85,
    likes: 9,
    isFeatured: false,
  },
]

const communityPostSeeds = [
  {
    authorUsername: 'pma_demo',
    authorRole: '作品展示者',
    authorRank: 1320,
    content: '今天把 RX-78-2 Ver.3.0 的主体完成了，骨架细节确实很耐看，准备明天开始做局部补色。',
    images: [],
    modelArchiveNumber: 'PMA-000101',
    reviewStatus: 'approved',
    likes: 18,
    comments: 4,
    shares: 2,
    isHot: true,
    isOfficial: false,
    isHidden: false,
  },
  {
    authorUsername: 'archive_editor',
    authorRole: '社区引导者',
    authorRank: 3180,
    content: '后台审核模块这周重点会放在作品投稿与模型条目补录，请优先补齐发售时间、定价与再版字段。',
    images: [],
    modelArchiveNumber: null,
    reviewStatus: 'approved',
    likes: 26,
    comments: 7,
    shares: 5,
    isHot: false,
    isOfficial: true,
    isHidden: false,
  },
  {
    authorUsername: 'pma_demo',
    authorRole: '作品展示者',
    authorRank: 1320,
    content: '准备投稿一篇关于渗线和补色的入门文章，先放个草稿状态，方便测试前台提交和后台审核流程。',
    images: [],
    modelArchiveNumber: 'PMA-000102',
    reviewStatus: 'pending',
    likes: 0,
    comments: 0,
    shares: 0,
    isHot: false,
    isOfficial: false,
    isHidden: false,
  },
]

const hotTopicSeeds = [
  { tag: 'MG', count: 42, trend: 'up' },
  { tag: 'Ver.Ka', count: 31, trend: 'up' },
  { tag: '素组完成', count: 24, trend: 'flat' },
  { tag: '资料补录', count: 16, trend: 'up' },
]

const archiveActivitySeeds = [
  {
    type: 'review',
    title: '模型条目审核通过',
    description: 'RX-78-2 Ver.3.0 已补齐发售价格、再版计划与规格字段。',
    username: 'archive_editor',
    rating: 4.8,
  },
  {
    type: 'correction',
    title: '档案字段补录',
    description: '完善了 ν高达 Ver.Ka 的盒规、原价与二级市场价格区间。',
    username: 'ArchiveCore',
    rating: null,
  },
  {
    type: 'new_entry',
    title: '新增厂商条目',
    description: '补充了寿屋与田宫的基础资料，方便前台筛选使用。',
    username: 'ArchiveCore',
    rating: null,
  },
]

async function seedTitlesAndLevels() {
  const titleMap = new Map<string, string>()

  for (const title of titleSeeds) {
    const created = await prisma.userTitle.upsert({
      where: { name: title.name },
      update: {
        description: title.description,
        badge: title.badge,
        color: title.color,
        rarity: title.rarity,
        autoUnlock: title.autoUnlock,
        unlockScore: title.unlockScore,
        isActive: true,
      },
      create: {
        ...title,
        isActive: true,
      },
    })
    titleMap.set(title.name, created.id)
  }

  const levelMap = new Map<number, string>()

  for (const level of levelSeeds) {
    const unlockTitleId = titleMap.get(level.unlockTitleName) ?? null
    const created = await prisma.userLevel.upsert({
      where: { order: level.order },
      update: {
        name: level.name,
        title: level.title,
        description: level.description,
        badge: level.badge,
        color: level.color,
        effect: level.effect,
        minScore: level.minScore,
        maxScore: level.maxScore,
        unlockTitleId,
        isActive: true,
      },
      create: {
        order: level.order,
        name: level.name,
        title: level.title,
        description: level.description,
        badge: level.badge,
        color: level.color,
        effect: level.effect,
        minScore: level.minScore,
        maxScore: level.maxScore,
        unlockTitleId,
        isActive: true,
      },
    })
    levelMap.set(level.order, created.id)
  }

  return { titleMap, levelMap }
}

async function seedAdminUser() {
  await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: {
      email: 'admin@pma.local',
      password: hashPassword('admin123'),
      name: '系统管理员',
      role: 'admin',
    },
    create: {
      username: 'admin',
      email: 'admin@pma.local',
      password: hashPassword('admin123'),
      name: '系统管理员',
      role: 'admin',
    },
  })
}

async function seedManufacturers() {
  const manufacturerMap = new Map<string, string>()

  for (const manufacturer of manufacturerSeeds) {
    const created = await prisma.manufacturer.upsert({
      where: { slug: manufacturer.slug },
      update: {
        name: manufacturer.name,
        nameEn: manufacturer.nameEn,
        country: manufacturer.country,
        foundedYear: manufacturer.foundedYear,
        website: manufacturer.website,
        description: manufacturer.description,
        kitCount: manufacturer.kitCount,
      },
      create: manufacturer,
    })
    manufacturerMap.set(manufacturer.slug, created.id)
  }

  return manufacturerMap
}

async function seedModels(manufacturerMap: Map<string, string>) {
  const modelMap = new Map<string, string>()

  for (const modelSeed of modelSeeds) {
    const manufacturerId = manufacturerMap.get(modelSeed.manufacturerSlug) ?? null
    const {
      manufacturerSlug: _manufacturerSlug,
      tags,
      images,
      specifications,
      armaments,
      relatedVariants,
      ...modelData
    } = modelSeed

    void _manufacturerSlug

    const model = await prisma.model.upsert({
      where: { archiveNumber: modelSeed.archiveNumber },
      update: {
        ...modelData,
        manufacturerId,
        tags: stringify(tags),
        images: stringify(images),
        specifications: stringify(specifications),
      },
      create: {
        ...modelData,
        manufacturerId,
        tags: stringify(tags),
        images: stringify(images),
        specifications: stringify(specifications),
      },
    })

    await prisma.armament.deleteMany({ where: { modelId: model.id } })
    await prisma.relatedVariant.deleteMany({ where: { modelId: model.id } })

    if (armaments.length) {
      await prisma.armament.createMany({
        data: armaments.map((item) => ({
          id: item.id,
          modelId: model.id,
          name: item.name,
          nameEn: item.nameEn,
          description: item.description,
          count: item.count,
        })),
      })
    }

    if (relatedVariants.length) {
      await prisma.relatedVariant.createMany({
        data: relatedVariants.map((item) => ({
          id: item.id,
          modelId: model.id,
          modelNumber: item.modelNumber,
          name: item.name,
          scale: item.scale,
          grade: item.grade,
          releaseYear: item.releaseYear,
          thumbnail: item.thumbnail,
        })),
      })
    }

    modelMap.set(modelSeed.archiveNumber, model.id)
  }

  return modelMap
}

async function seedEncyclopedia() {
  const categoryMap = new Map<string, string>()

  for (const category of encyclopediaCategorySeeds) {
    const created = await prisma.encyclopediaCategory.upsert({
      where: { slug: category.slug },
      update: {
        title: category.title,
        description: category.description,
        icon: category.icon,
        order: category.order,
      },
      create: category,
    })
    categoryMap.set(category.slug, created.id)
  }

  for (const article of encyclopediaArticleSeeds) {
    const categoryId = categoryMap.get(article.categorySlug)
    if (!categoryId) continue

    await prisma.encyclopediaArticle.upsert({
      where: { slug: article.slug },
      update: {
        categoryId,
        title: article.title,
        subtitle: article.subtitle,
        content: article.content,
        summary: article.summary,
        tags: article.tags,
        type: article.type,
        reviewStatus: article.reviewStatus,
        views: article.views,
        rating: article.rating,
        isHot: article.isHot,
        author: article.author,
      },
      create: {
        slug: article.slug,
        categoryId,
        title: article.title,
        subtitle: article.subtitle,
        content: article.content,
        summary: article.summary,
        tags: article.tags,
        type: article.type,
        reviewStatus: article.reviewStatus,
        views: article.views,
        rating: article.rating,
        isHot: article.isHot,
        author: article.author,
      },
    })
  }
}

async function seedContributors() {
  for (const contributor of contributorSeeds) {
    await prisma.contributor.upsert({
      where: { username: contributor.username },
      update: contributor,
      create: contributor,
    })
  }
}

async function seedUsers(levelMap: Map<number, string>) {
  const userMap = new Map<string, string>()

  for (const user of userSeeds) {
    const levelId = levelMap.get(user.levelOrder) ?? null
    const created = await prisma.user.upsert({
      where: { username: user.username },
      update: {
        email: user.email,
        password: hashPassword(user.password),
        avatar: user.avatar,
        score: user.score,
        totalScore: user.totalScore,
        title: user.title,
        contributions: user.contributions,
        reviews: user.reviews,
        collections: user.collections,
        works: user.works,
        isActive: user.isActive,
        isAdmin: user.isAdmin,
        levelId,
      },
      create: {
        username: user.username,
        email: user.email,
        password: hashPassword(user.password),
        avatar: user.avatar,
        score: user.score,
        totalScore: user.totalScore,
        title: user.title,
        contributions: user.contributions,
        reviews: user.reviews,
        collections: user.collections,
        works: user.works,
        isActive: user.isActive,
        isAdmin: user.isAdmin,
        levelId,
      },
    })
    userMap.set(user.username, created.id)
  }

  return userMap
}

async function seedWorks(modelMap: Map<string, string>, userMap: Map<string, string>) {
  for (const work of workSeeds) {
    const modelId = modelMap.get(work.modelArchiveNumber) ?? null
    const authorId = userMap.get(work.authorUsername) ?? null
    const modelName = modelSeeds.find((item) => item.archiveNumber === work.modelArchiveNumber)?.name ?? null

    await prisma.work.upsert({
      where: {
        id: `${work.authorUsername}-${work.title}`,
      },
      update: {
        title: work.title,
        description: work.description,
        category: work.category,
        tags: stringify(work.tags),
        imageUrls: stringify(work.imageUrls),
        coverImageUrl: work.coverImageUrl,
        modelId,
        modelName,
        authorId,
        authorName: work.authorUsername,
        reviewStatus: work.reviewStatus,
        views: work.views,
        likes: work.likes,
        isFeatured: work.isFeatured,
      },
      create: {
        id: `${work.authorUsername}-${work.title}`,
        title: work.title,
        description: work.description,
        category: work.category,
        tags: stringify(work.tags),
        imageUrls: stringify(work.imageUrls),
        coverImageUrl: work.coverImageUrl,
        modelId,
        modelName,
        authorId,
        authorName: work.authorUsername,
        reviewStatus: work.reviewStatus,
        views: work.views,
        likes: work.likes,
        isFeatured: work.isFeatured,
      },
    })
  }
}

async function seedCommunity(modelMap: Map<string, string>, userMap: Map<string, string>) {
  for (let index = 0; index < communityPostSeeds.length; index += 1) {
    const post = communityPostSeeds[index]
    const modelId = post.modelArchiveNumber ? modelMap.get(post.modelArchiveNumber) ?? null : null
    const modelName = post.modelArchiveNumber
      ? modelSeeds.find((item) => item.archiveNumber === post.modelArchiveNumber)?.name ?? null
      : null
    const authorId = userMap.get(post.authorUsername) ?? null

    await prisma.communityPost.upsert({
      where: {
        id: `seed-community-${index + 1}`,
      },
      update: {
        authorName: post.authorUsername,
        authorRole: post.authorRole,
        authorRank: post.authorRank,
        content: post.content,
        images: stringify(post.images),
        modelId,
        modelName,
        reviewStatus: post.reviewStatus,
        likes: post.likes,
        comments: post.comments,
        shares: post.shares,
        isHot: post.isHot,
        isOfficial: post.isOfficial,
        isHidden: post.isHidden,
      },
      create: {
        id: `seed-community-${index + 1}`,
        authorName: post.authorUsername,
        authorRole: post.authorRole,
        authorRank: post.authorRank,
        content: post.content,
        images: stringify(post.images),
        modelId,
        modelName,
        reviewStatus: post.reviewStatus,
        likes: post.likes,
        comments: post.comments,
        shares: post.shares,
        isHot: post.isHot,
        isOfficial: post.isOfficial,
        isHidden: post.isHidden,
      },
    })

    void authorId
  }
}

async function seedTopicsAndActivities() {
  for (const topic of hotTopicSeeds) {
    await prisma.hotTopic.upsert({
      where: { tag: topic.tag },
      update: topic,
      create: topic,
    })
  }

  for (let index = 0; index < archiveActivitySeeds.length; index += 1) {
    const activity = archiveActivitySeeds[index]
    await prisma.archiveActivity.upsert({
      where: { id: `seed-activity-${index + 1}` },
      update: activity,
      create: {
        id: `seed-activity-${index + 1}`,
        ...activity,
      },
    })
  }
}

async function seedSiteSettings() {
  const approvedModelCount = modelSeeds.filter((item) => item.reviewStatus === 'approved').length
  const activeUserCount = userSeeds.filter((item) => item.isActive).length

  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {
      kitCount: approvedModelCount,
      manufacturerCount: manufacturerSeeds.length,
      imageCount: 0,
      contributorCount: activeUserCount,
    },
    create: {
      id: 'default',
      kitCount: approvedModelCount,
      manufacturerCount: manufacturerSeeds.length,
      imageCount: 0,
      contributorCount: activeUserCount,
    },
  })
}

async function cleanupLegacyDemoData() {
  await prisma.model.deleteMany({
    where: {
      OR: [
        { name: { contains: 'Test' } },
        { archiveNumber: { contains: 'PMA-00005' } },
      ],
    },
  })

  await prisma.communityPost.updateMany({
    where: {
      images: { contains: '/images/' },
    },
    data: {
      images: stringify([]),
    },
  })

  await prisma.work.updateMany({
    where: {
      OR: [{ imageUrls: '[]' }, { coverImageUrl: null }],
    },
    data: {
      reviewStatus: 'pending',
    },
  })
}

async function main() {
  console.log('Starting PMA seed...')

  await cleanupLegacyDemoData()

  const { levelMap } = await seedTitlesAndLevels()
  await seedAdminUser()
  const manufacturerMap = await seedManufacturers()
  const modelMap = await seedModels(manufacturerMap)

  await seedEncyclopedia()
  await seedContributors()
  const userMap = await seedUsers(levelMap)
  await seedWorks(modelMap, userMap)
  await seedCommunity(modelMap, userMap)
  await seedTopicsAndActivities()
  await seedSiteSettings()

  console.log('PMA seed completed successfully.')
  console.log('Admin login: admin / admin123')
}

main()
  .catch((error) => {
    console.error('PMA seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
