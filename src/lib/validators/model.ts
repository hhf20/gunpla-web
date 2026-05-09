import { z } from 'zod'

export const modelCreateSchema = z.object({
  archiveNumber: z.string().min(1, '档案编号不能为空').optional(),
  name: z.string().min(1, '名称不能为空'),
  nameEn: z.string().optional(),
  brand: z.string().min(1, '品牌不能为空'),
  manufacturerId: z.string().optional(),
  scale: z.string().min(1),
  grade: z.string().min(1),
  series: z.string().min(1),
  releaseYear: z.number().int().min(1900).max(2100),
  releaseMonth: z.number().int().min(1).max(12).optional(),
  releasePrice: z.number().int().optional(),
  productCode: z.string().optional(),
  originalPriceJPY: z.number().int().optional(),
  originalPriceCNY: z.number().int().optional(),
  currentPriceMinCNY: z.number().int().optional(),
  currentPriceMaxCNY: z.number().int().optional(),
  reprintPlan: z.string().optional(),
  reprintDate: z.string().optional(),
  reprintPriceJPY: z.number().int().optional(),
  boxDimensions: z.string().optional(),
  ageRating: z.string().optional(),
  requiresBattery: z.boolean().optional(),
  piecesCount: z.number().int().optional(),
  runnerCount: z.number().int().optional(),
  height: z.string().optional(),
  weight: z.string().optional(),
  material: z.string().optional(),
  paintDifficulty: z.string().optional(),
  customizationLevel: z.string().optional(),
  assemblyDifficulty: z.string().optional(),
  distributionType: z.string().optional(),
  rarity: z.string().optional(),
  markingType: z.string().optional(),
  instructionManual: z.string().optional(),
  partsListUrl: z.string().optional(),
  boxArtUrl: z.string().optional(),
  description: z.string().optional(),
  specifications: z.string().optional(),
  status: z.enum(['released', 'announced', 'discontinued']).default('released'),
  reviewStatus: z.enum(['pending', 'approved', 'rejected']).default('approved'),
  reviewNote: z.string().optional(),
  rating: z.number().min(0).max(5).optional(),
  ratingCount: z.number().int().optional(),
  inCollection: z.boolean().optional(),
  isLegendary: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  editorPick: z.boolean().optional(),
  tags: z.string().optional(),
  images: z.string().optional(),
  thumbnail: z.string().optional(),
  armaments: z
    .array(
      z.object({
        name: z.string().min(1),
        nameEn: z.string().optional(),
        description: z.string().optional(),
        count: z.number().int().default(1),
        imageUrl: z.string().optional(),
      })
    )
    .optional(),
  relatedVariants: z
    .array(
      z.object({
        modelNumber: z.string().min(1),
        name: z.string().min(1),
        scale: z.string().min(1),
        grade: z.string().min(1),
        releaseYear: z.number().int(),
        thumbnail: z.string().optional(),
      })
    )
    .optional(),
})

export type ModelCreateInput = z.infer<typeof modelCreateSchema>

export const modelUpdateSchema = modelCreateSchema.partial().omit({
  archiveNumber: true,
})

export const modelSchema = modelCreateSchema

export type ModelUpdateInput = z.infer<typeof modelUpdateSchema>

export const armamentSchema = z.object({
  name: z.string().min(1),
  nameEn: z.string().optional(),
  description: z.string().optional(),
  count: z.number().int().default(1),
  imageUrl: z.string().optional(),
})

export type ArmamentInput = z.infer<typeof armamentSchema>

export const relatedVariantSchema = z.object({
  modelNumber: z.string().min(1),
  name: z.string().min(1),
  scale: z.string().min(1),
  grade: z.string().min(1),
  releaseYear: z.number().int(),
  thumbnail: z.string().optional(),
})

export type RelatedVariantInput = z.infer<typeof relatedVariantSchema>
