export type PaintDifficulty = '无需涂装' | '简单涂装' | '中等涂装' | '复杂涂装'
export type CustomizationLevel = '低' | '中' | '高' | '极高'
export type DistributionType = '一般通贩' | '万代魂旗舰店' | 'PB线上限定' | '高达基地限定' | '展览限定'
export type RarityLevel = '普通' | '稀有' | '限定' | 'PB限定'
export type ReprintPlan = '无再版计划' | '近期再版' | '刚再版'

export interface Model {
  id: string
  archiveNumber: string
  name: string
  nameEn: string
  brand: string
  manufacturer: string
  scale: string
  grade: string
  series: string
  releaseYear: number
  releaseMonth?: number
  releasePrice?: number
  // ── 新增：发售价与市价 ──
  /** 万代产品编号（如 55583、4057589） */
  productCode?: string
  /** 初版建议零售价（日元），初版与现行售价不同时填入 */
  originalPriceJPY?: number
  /** 初版建议零售价（人民币） */
  originalPriceCNY?: number
  /** 当前市价区间最低（淘宝/闲鱼二手） */
  currentPriceMinCNY?: number
  /** 当前市价区间最高 */
  currentPriceMaxCNY?: number
  // ── 新增：再版信息 ──
  /** 再版计划状态 */
  reprintPlan?: ReprintPlan
  /** 再版预定日期（如 2026-06） */
  reprintDate?: string
  /** 再版建议零售价（日元） */
  reprintPriceJPY?: number
  // ── 新增：产品信息 ──
  /** 外盒尺寸（如 31.0×20.0×12.0 cm） */
  boxDimensions?: string
  /** 适用年龄（如 15岁以上） */
  ageRating?: string
  /** 是否需要电池 */
  requiresBattery?: boolean
  // ── 新增：改造与发行 ──
  /** 涂装难度 */
  paintDifficulty?: PaintDifficulty
  /** 改造潜力 */
  customizationLevel?: CustomizationLevel
  /** 发行类型 */
  distributionType?: DistributionType
  /** 稀有程度 */
  rarity?: RarityLevel
  // ── 原有字段 ──
  piecesCount?: number
  runnerCount?: number
  height?: string
  weight?: string
  material?: string
  status: 'released' | 'announced' | 'discontinued'
  rating: number
  ratingCount: number
  inCollection?: boolean
  isLegendary?: boolean
  isFeatured?: boolean
  editorPick?: boolean
  tags: string[]
  images: string[]
  thumbnail: string
  description: string
  specifications?: Record<string, string>
  armaments?: Armament[]
  relatedVariants?: RelatedVariant[]
  assemblyDifficulty?: 'simple' | 'moderate' | 'difficult' | 'expert'
  markingType?: string
  instructionManual?: string
  partsListUrl?: string
  boxArtUrl?: string
}

export interface Armament {
  id: string
  name: string
  nameEn: string
  description: string
  count: number
  imageUrl?: string
}

export interface RelatedVariant {
  id: string
  modelNumber: string
  name: string
  scale: string
  grade: string
  releaseYear: number
  thumbnail: string
}

export interface Manufacturer {
  id: string
  name: string
  nameEn: string
  country: string
  foundedYear?: number
  website?: string
  logo?: string
  kitCount: number
  description?: string
}

export interface Contributor {
  id: string
  username: string
  avatar?: string
  role: string
  score: number
  rank: number
  contributions: number
}

export interface TrendingItem {
  id: string
  model: Model
  rank: number
  delta: number
  weeklyViews: number
}

export interface ArchiveActivity {
  id: string
  type: 'revision' | 'image' | 'review' | 'correction' | 'new_entry'
  title: string
  description: string
  username: string
  createdAt: string
  rating?: number
}

export type SortOption = 'releaseYear' | 'rating' | 'name' | 'newest'
export type ViewMode = 'grid' | 'list'
