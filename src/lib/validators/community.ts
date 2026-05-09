import { z } from 'zod'

export const postUpdateSchema = z.object({
  content: z.string().optional(),
  images: z.string().optional(),
  isHot: z.boolean().optional(),
  isOfficial: z.boolean().optional(),
  isHidden: z.boolean().optional(),
})

export type PostUpdateInput = z.infer<typeof postUpdateSchema>

export const contributorCreateSchema = z.object({
  username: z.string().min(1, '用户名不能为空'),
  avatar: z.string().optional(),
  role: z.string().min(1, '角色不能为空'),
  score: z.number().int().default(0),
  rank: z.number().int().default(0),
  contributions: z.number().int().default(0),
})

export type ContributorCreateInput = z.infer<typeof contributorCreateSchema>

export const contributorUpdateSchema = contributorCreateSchema.partial()

export type ContributorUpdateInput = z.infer<typeof contributorUpdateSchema>
