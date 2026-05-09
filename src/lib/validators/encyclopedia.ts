import { z } from 'zod'

export const categoryCreateSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().optional(),
  order: z.number().int().default(0),
})

export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>

export const articleCreateSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  categoryId: z.string().min(1, '分类不能为空'),
  title: z.string().min(1, '标题不能为空'),
  content: z.string().default(''),
  views: z.number().int().default(0),
  rating: z.number().min(0).max(5).default(0),
  isHot: z.boolean().default(false),
  author: z.string().optional(),
  authorId: z.string().optional(),
})

export type ArticleCreateInput = z.infer<typeof articleCreateSchema>

export const articleUpdateSchema = articleCreateSchema.partial().omit({
  slug: true,
})

export type ArticleUpdateInput = z.infer<typeof articleUpdateSchema>
