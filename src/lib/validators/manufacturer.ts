import { z } from 'zod'

export const manufacturerCreateSchema = z.object({
  slug: z.string().min(1, 'Slug 不能为空').regex(/^[a-z0-9-]+$/, 'Slug 只能包含小写字母、数字和连字符'),
  name: z.string().min(1, '名称不能为空'),
  nameEn: z.string().optional(),
  country: z.string().min(1, '国家不能为空'),
  foundedYear: z.number().int().min(1800).max(2100).optional(),
  website: z.string().url('无效的 URL').optional().or(z.literal('')),
  logo: z.string().optional(),
  description: z.string().optional(),
  kitCount: z.number().int().default(0),
})

export type ManufacturerCreateInput = z.infer<typeof manufacturerCreateSchema>

export const manufacturerUpdateSchema = manufacturerCreateSchema.partial().omit({
  slug: true, // Don't allow changing slug
})

export const manufacturerSchema = manufacturerCreateSchema

export type ManufacturerUpdateInput = z.infer<typeof manufacturerUpdateSchema>
