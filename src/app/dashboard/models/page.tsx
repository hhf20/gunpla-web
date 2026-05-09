'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Edit2, ImageIcon, Loader2, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'

interface Model {
  id: string
  archiveNumber: string
  name: string
  nameEn?: string | null
  brand: string
  scale: string
  grade: string
  series: string
  releaseYear: number
  releaseMonth?: number | null
  releasePrice?: number | null
  productCode?: string | null
  originalPriceJPY?: number | null
  originalPriceCNY?: number | null
  currentPriceMinCNY?: number | null
  currentPriceMaxCNY?: number | null
  reprintPlan?: string | null
  reprintDate?: string | null
  reprintPriceJPY?: number | null
  boxDimensions?: string | null
  ageRating?: string | null
  requiresBattery?: boolean | null
  piecesCount?: number | null
  runnerCount?: number | null
  height?: string | null
  weight?: string | null
  material?: string | null
  paintDifficulty?: string | null
  customizationLevel?: string | null
  assemblyDifficulty?: string | null
  distributionType?: string | null
  rarity?: string | null
  markingType?: string | null
  instructionManual?: string | null
  partsListUrl?: string | null
  boxArtUrl?: string | null
  specifications?: string | null
  description?: string | null
  status?: string
  reviewStatus?: string
  reviewNote?: string | null
  tags?: string | null
  images?: string | null
  thumbnail?: string | null
  inCollection?: boolean | null
  isLegendary?: boolean | null
  isFeatured?: boolean | null
  editorPick?: boolean | null
  manufacturer?: {
    id: string
    name: string
  } | null
}

interface ManufacturerOption {
  id: string
  name: string
}

interface ModelsResponse {
  models?: Model[]
  pagination?: {
    totalPages?: number
  }
}

interface ManufacturersResponse {
  manufacturers?: ManufacturerOption[]
}

type FormState = {
  archiveNumber: string
  name: string
  nameEn: string
  brand: string
  manufacturerId: string
  scale: string
  grade: string
  series: string
  releaseYear: string
  releaseMonth: string
  releasePrice: string
  productCode: string
  originalPriceJPY: string
  originalPriceCNY: string
  currentPriceMinCNY: string
  currentPriceMaxCNY: string
  reprintPlan: string
  reprintDate: string
  reprintPriceJPY: string
  boxDimensions: string
  ageRating: string
  requiresBattery: boolean
  piecesCount: string
  runnerCount: string
  height: string
  weight: string
  material: string
  paintDifficulty: string
  customizationLevel: string
  assemblyDifficulty: string
  distributionType: string
  rarity: string
  markingType: string
  instructionManual: string
  partsListUrl: string
  boxArtUrl: string
  specifications: string
  description: string
  status: 'released' | 'announced' | 'discontinued'
  reviewStatus: 'pending' | 'approved' | 'rejected'
  reviewNote: string
  tags: string
  images: string
  thumbnail: string
  inCollection: boolean
  isLegendary: boolean
  isFeatured: boolean
  editorPick: boolean
}

const emptyForm: FormState = {
  archiveNumber: '',
  name: '',
  nameEn: '',
  brand: '',
  manufacturerId: 'none',
  scale: '1/144',
  grade: 'HG',
  series: '',
  releaseYear: String(new Date().getFullYear()),
  releaseMonth: '',
  releasePrice: '',
  productCode: '',
  originalPriceJPY: '',
  originalPriceCNY: '',
  currentPriceMinCNY: '',
  currentPriceMaxCNY: '',
  reprintPlan: '',
  reprintDate: '',
  reprintPriceJPY: '',
  boxDimensions: '',
  ageRating: '',
  requiresBattery: false,
  piecesCount: '',
  runnerCount: '',
  height: '',
  weight: '',
  material: '',
  paintDifficulty: '',
  customizationLevel: '',
  assemblyDifficulty: '',
  distributionType: '',
  rarity: '',
  markingType: '',
  instructionManual: '',
  partsListUrl: '',
  boxArtUrl: '',
  specifications: '',
  description: '',
  status: 'released',
  reviewStatus: 'approved',
  reviewNote: '',
  tags: '',
  images: '',
  thumbnail: '',
  inCollection: false,
  isLegendary: false,
  isFeatured: false,
  editorPick: false,
}

const gradeColors: Record<string, string> = {
  HG: 'bg-blue-500 hover:bg-blue-500',
  RG: 'bg-red-500 hover:bg-red-500',
  MG: 'bg-purple-500 hover:bg-purple-500',
  PG: 'bg-amber-500 hover:bg-amber-500',
  SD: 'bg-green-500 hover:bg-green-500',
  EG: 'bg-slate-500 hover:bg-slate-500',
}

function toNumber(value: string) {
  const trimmed = value.trim()
  return trimmed ? Number(trimmed) : undefined
}

function createFormFromModel(model: Model): FormState {
  return {
    archiveNumber: model.archiveNumber,
    name: model.name,
    nameEn: model.nameEn || '',
    brand: model.brand,
    manufacturerId: model.manufacturer?.id || 'none',
    scale: model.scale,
    grade: model.grade,
    series: model.series,
    releaseYear: String(model.releaseYear),
    releaseMonth: model.releaseMonth ? String(model.releaseMonth) : '',
    releasePrice: model.releasePrice ? String(model.releasePrice) : '',
    productCode: model.productCode || '',
    originalPriceJPY: model.originalPriceJPY ? String(model.originalPriceJPY) : '',
    originalPriceCNY: model.originalPriceCNY ? String(model.originalPriceCNY) : '',
    currentPriceMinCNY: model.currentPriceMinCNY ? String(model.currentPriceMinCNY) : '',
    currentPriceMaxCNY: model.currentPriceMaxCNY ? String(model.currentPriceMaxCNY) : '',
    reprintPlan: model.reprintPlan || '',
    reprintDate: model.reprintDate || '',
    reprintPriceJPY: model.reprintPriceJPY ? String(model.reprintPriceJPY) : '',
    boxDimensions: model.boxDimensions || '',
    ageRating: model.ageRating || '',
    requiresBattery: Boolean(model.requiresBattery),
    piecesCount: model.piecesCount ? String(model.piecesCount) : '',
    runnerCount: model.runnerCount ? String(model.runnerCount) : '',
    height: model.height || '',
    weight: model.weight || '',
    material: model.material || '',
    paintDifficulty: model.paintDifficulty || '',
    customizationLevel: model.customizationLevel || '',
    assemblyDifficulty: model.assemblyDifficulty || '',
    distributionType: model.distributionType || '',
    rarity: model.rarity || '',
    markingType: model.markingType || '',
    instructionManual: model.instructionManual || '',
    partsListUrl: model.partsListUrl || '',
    boxArtUrl: model.boxArtUrl || '',
    specifications: model.specifications || '',
    description: model.description || '',
    status: (model.status as FormState['status']) || 'released',
    reviewStatus: (model.reviewStatus as FormState['reviewStatus']) || 'approved',
    reviewNote: model.reviewNote || '',
    tags: model.tags || '',
    images: model.images || '',
    thumbnail: model.thumbnail || '',
    inCollection: Boolean(model.inCollection),
    isLegendary: Boolean(model.isLegendary),
    isFeatured: Boolean(model.isFeatured),
    editorPick: Boolean(model.editorPick),
  }
}

async function fetchModels(page: number, search: string) {
  const response = await fetch(
    `/api/admin/models?page=${page}&limit=10&search=${encodeURIComponent(search)}`,
    { cache: 'no-store' }
  )

  if (!response.ok) {
    throw new Error('Failed to fetch models')
  }

  return (await response.json()) as ModelsResponse
}

async function fetchManufacturers() {
  const response = await fetch('/api/admin/manufacturers?limit=100', { cache: 'no-store' })
  if (!response.ok) {
    throw new Error('Failed to fetch manufacturers')
  }

  return (await response.json()) as ManufacturersResponse
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

export default function ModelsPage() {
  const searchParams = useSearchParams()
  const focusId = searchParams.get('focus')
  const [models, setModels] = useState<Model[]>([])
  const [manufacturers, setManufacturers] = useState<ManufacturerOption[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingModel, setEditingModel] = useState<Model | null>(null)
  const [formData, setFormData] = useState<FormState>(emptyForm)
  const handledFocusRef = useRef<string | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1)
      setSearch(searchInput.trim())
    }, 250)

    return () => {
      window.clearTimeout(timer)
    }
  }, [searchInput])

  useEffect(() => {
    let cancelled = false

    async function loadPage() {
      try {
        const [modelsData, manufacturersData] = await Promise.all([
          fetchModels(page, search),
          manufacturers.length > 0 ? Promise.resolve({ manufacturers }) : fetchManufacturers(),
        ])

        if (cancelled) {
          return
        }

        setModels(modelsData.models || [])
        setTotalPages(modelsData.pagination?.totalPages || 1)

        if (manufacturers.length === 0) {
          setManufacturers(manufacturersData.manufacturers || [])
        }

        if (focusId && handledFocusRef.current !== focusId) {
          const target = (modelsData.models || []).find((model) => model.id === focusId)
          if (target) {
            handledFocusRef.current = focusId
            setEditingModel(target)
            setFormData(createFormFromModel(target))
            setDialogOpen(true)

            window.requestAnimationFrame(() => {
              const element = document.getElementById(`model-${target.id}`)
              element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            })
          }
        }
      } catch (error) {
        console.error('Failed to load model admin data:', error)
        if (!cancelled) {
          toast.error('获取模型管理数据失败')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadPage()

    return () => {
      cancelled = true
    }
  }, [focusId, manufacturers, page, search])

  const dialogTitle = useMemo(() => (editingModel ? '编辑模型' : '新增模型'), [editingModel])

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setFormData((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function resetForm() {
    setEditingModel(null)
    setFormData(emptyForm)
  }

  function openCreateDialog() {
    resetForm()
    setDialogOpen(true)
  }

  function openEditDialog(model: Model) {
    setEditingModel(model)
    setFormData(createFormFromModel(model))
    setDialogOpen(true)
  }

  async function refreshModels() {
    try {
      setLoading(true)
      const data = await fetchModels(page, search)
      setModels(data.models || [])
      setTotalPages(data.pagination?.totalPages || 1)
    } catch (error) {
      console.error('Failed to refresh models:', error)
      toast.error('刷新模型列表失败')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)

    try {
      const payload = {
        archiveNumber: formData.archiveNumber.trim() || undefined,
        name: formData.name.trim(),
        nameEn: formData.nameEn.trim() || undefined,
        brand: formData.brand.trim(),
        manufacturerId: formData.manufacturerId === 'none' ? undefined : formData.manufacturerId,
        scale: formData.scale,
        grade: formData.grade,
        series: formData.series.trim(),
        releaseYear: Number(formData.releaseYear),
        releaseMonth: toNumber(formData.releaseMonth),
        releasePrice: toNumber(formData.releasePrice),
        productCode: formData.productCode.trim() || undefined,
        originalPriceJPY: toNumber(formData.originalPriceJPY),
        originalPriceCNY: toNumber(formData.originalPriceCNY),
        currentPriceMinCNY: toNumber(formData.currentPriceMinCNY),
        currentPriceMaxCNY: toNumber(formData.currentPriceMaxCNY),
        reprintPlan: formData.reprintPlan.trim() || undefined,
        reprintDate: formData.reprintDate.trim() || undefined,
        reprintPriceJPY: toNumber(formData.reprintPriceJPY),
        boxDimensions: formData.boxDimensions.trim() || undefined,
        ageRating: formData.ageRating.trim() || undefined,
        requiresBattery: formData.requiresBattery,
        piecesCount: toNumber(formData.piecesCount),
        runnerCount: toNumber(formData.runnerCount),
        height: formData.height.trim() || undefined,
        weight: formData.weight.trim() || undefined,
        material: formData.material.trim() || undefined,
        paintDifficulty: formData.paintDifficulty.trim() || undefined,
        customizationLevel: formData.customizationLevel.trim() || undefined,
        assemblyDifficulty: formData.assemblyDifficulty.trim() || undefined,
        distributionType: formData.distributionType.trim() || undefined,
        rarity: formData.rarity.trim() || undefined,
        markingType: formData.markingType.trim() || undefined,
        instructionManual: formData.instructionManual.trim() || undefined,
        partsListUrl: formData.partsListUrl.trim() || undefined,
        boxArtUrl: formData.boxArtUrl.trim() || undefined,
        specifications: formData.specifications.trim() || undefined,
        description: formData.description.trim() || undefined,
        status: formData.status,
        reviewStatus: formData.reviewStatus,
        reviewNote: formData.reviewNote.trim() || undefined,
        tags: formData.tags.trim() || undefined,
        images: formData.images.trim() || undefined,
        thumbnail: formData.thumbnail.trim() || undefined,
        inCollection: formData.inCollection,
        isLegendary: formData.isLegendary,
        isFeatured: formData.isFeatured,
        editorPick: formData.editorPick,
      }

      const endpoint = editingModel ? `/api/admin/models/${editingModel.id}` : '/api/admin/models'
      const method = editingModel ? 'PUT' : 'POST'
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error || '保存模型失败')
        return
      }

      toast.success(editingModel ? '模型已更新' : '模型已创建')
      setDialogOpen(false)
      resetForm()
      await refreshModels()
    } catch (error) {
      console.error('Failed to save model:', error)
      toast.error('保存模型失败')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这个模型吗？删除后将无法恢复。')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/models/${id}`, { method: 'DELETE' })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || '删除模型失败')
        return
      }

      toast.success('模型已删除')
      await refreshModels()
    } catch (error) {
      console.error('Failed to delete model:', error)
      toast.error('删除模型失败')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">模型管理</h1>
          <p className="mt-1 text-sm text-gray-500">
            维护前台档案库使用的核心模型资料，补齐发售、再版、价格、规格和展示状态等字段。
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          新增模型
        </Button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="搜索名称、英文名或档案编号"
            className="pl-10"
          />
        </div>
        <div className="text-sm text-gray-500">
          当前第 {page} / {totalPages} 页
        </div>
      </div>

      <div className="rounded-xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[88px]">图片</TableHead>
              <TableHead>档案编号</TableHead>
              <TableHead>名称</TableHead>
              <TableHead>等级</TableHead>
              <TableHead>比例</TableHead>
              <TableHead>厂商</TableHead>
              <TableHead>发售</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" />
                </TableCell>
              </TableRow>
            ) : models.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-gray-500">
                  暂无模型数据
                </TableCell>
              </TableRow>
            ) : (
              models.map((model) => (
                <TableRow
                  key={model.id}
                  id={`model-${model.id}`}
                  className={model.id === focusId ? 'bg-amber-50/80' : undefined}
                >
                  <TableCell>
                    {model.thumbnail ? (
                      <div className="relative h-12 w-12 overflow-hidden rounded-lg border bg-gray-50">
                        <Image
                          src={model.thumbnail}
                          alt={model.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg border bg-gray-50 text-gray-400">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-gray-600">{model.archiveNumber}</TableCell>
                  <TableCell>
                    <div className="font-medium text-gray-900">{model.name}</div>
                    {model.nameEn ? <div className="mt-0.5 text-xs text-gray-500">{model.nameEn}</div> : null}
                  </TableCell>
                  <TableCell>
                    <Badge className={gradeColors[model.grade] || gradeColors.EG}>{model.grade}</Badge>
                  </TableCell>
                  <TableCell>{model.scale}</TableCell>
                  <TableCell>{model.manufacturer?.name || model.brand}</TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {model.releaseYear}
                    {model.releaseMonth ? `/${String(model.releaseMonth).padStart(2, '0')}` : ''}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(model)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(model.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 ? (
        <div className="flex justify-center">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1}
            >
              上一页
            </Button>
            <span className="min-w-28 text-center text-sm text-gray-500">
              第 {page} / {totalPages} 页
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page === totalPages}
            >
              下一页
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            resetForm()
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto bg-white text-gray-900">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              这里录入的字段会直接影响前台档案详情、作品关联展示和后台审核判断。
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">基础信息</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="档案编号" htmlFor="archiveNumber">
                  <Input
                    id="archiveNumber"
                    value={formData.archiveNumber}
                    onChange={(event) => updateField('archiveNumber', event.target.value)}
                    placeholder="留空时自动生成"
                  />
                </Field>
                <Field label="品牌" htmlFor="brand">
                  <Input
                    id="brand"
                    value={formData.brand}
                    onChange={(event) => updateField('brand', event.target.value)}
                    placeholder="Bandai"
                    required
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="中文名称" htmlFor="name">
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="RX-78-2 高达"
                    required
                  />
                </Field>
                <Field label="英文名称" htmlFor="nameEn">
                  <Input
                    id="nameEn"
                    value={formData.nameEn}
                    onChange={(event) => updateField('nameEn', event.target.value)}
                    placeholder="RX-78-2 Gundam"
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="厂商">
                  <Select
                    value={formData.manufacturerId}
                    onValueChange={(value) => updateField('manufacturerId', value || 'none')}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="选择厂商" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">不关联厂商</SelectItem>
                      {manufacturers.map((manufacturer) => (
                        <SelectItem key={manufacturer.id} value={manufacturer.id}>
                          {manufacturer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="系列" htmlFor="series">
                  <Input
                    id="series"
                    value={formData.series}
                    onChange={(event) => updateField('series', event.target.value)}
                    placeholder="机动战士高达"
                    required
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Field label="比例">
                  <Select value={formData.scale} onValueChange={(value) => updateField('scale', value || '1/144')}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1/144">1/144</SelectItem>
                      <SelectItem value="1/100">1/100</SelectItem>
                      <SelectItem value="1/60">1/60</SelectItem>
                      <SelectItem value="1/48">1/48</SelectItem>
                      <SelectItem value="SD">SD</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="等级">
                  <Select value={formData.grade} onValueChange={(value) => updateField('grade', value || 'HG')}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HG">HG</SelectItem>
                      <SelectItem value="RG">RG</SelectItem>
                      <SelectItem value="MG">MG</SelectItem>
                      <SelectItem value="PG">PG</SelectItem>
                      <SelectItem value="SD">SD</SelectItem>
                      <SelectItem value="EG">EG</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="发售年份" htmlFor="releaseYear">
                  <Input
                    id="releaseYear"
                    type="number"
                    value={formData.releaseYear}
                    onChange={(event) => updateField('releaseYear', event.target.value)}
                    min="1900"
                    max="2100"
                    required
                  />
                </Field>
                <Field label="发售月份" htmlFor="releaseMonth">
                  <Input
                    id="releaseMonth"
                    type="number"
                    value={formData.releaseMonth}
                    onChange={(event) => updateField('releaseMonth', event.target.value)}
                    min="1"
                    max="12"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">价格与再版</h2>
              <div className="grid gap-4 md:grid-cols-4">
                <Field label="发售价（JPY）" htmlFor="releasePrice">
                  <Input
                    id="releasePrice"
                    type="number"
                    value={formData.releasePrice}
                    onChange={(event) => updateField('releasePrice', event.target.value)}
                  />
                </Field>
                <Field label="产品编号" htmlFor="productCode">
                  <Input
                    id="productCode"
                    value={formData.productCode}
                    onChange={(event) => updateField('productCode', event.target.value)}
                  />
                </Field>
                <Field label="首发日元价" htmlFor="originalPriceJPY">
                  <Input
                    id="originalPriceJPY"
                    type="number"
                    value={formData.originalPriceJPY}
                    onChange={(event) => updateField('originalPriceJPY', event.target.value)}
                  />
                </Field>
                <Field label="首发人民币价" htmlFor="originalPriceCNY">
                  <Input
                    id="originalPriceCNY"
                    type="number"
                    value={formData.originalPriceCNY}
                    onChange={(event) => updateField('originalPriceCNY', event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Field label="当前最低价（CNY）" htmlFor="currentPriceMinCNY">
                  <Input
                    id="currentPriceMinCNY"
                    type="number"
                    value={formData.currentPriceMinCNY}
                    onChange={(event) => updateField('currentPriceMinCNY', event.target.value)}
                  />
                </Field>
                <Field label="当前最高价（CNY）" htmlFor="currentPriceMaxCNY">
                  <Input
                    id="currentPriceMaxCNY"
                    type="number"
                    value={formData.currentPriceMaxCNY}
                    onChange={(event) => updateField('currentPriceMaxCNY', event.target.value)}
                  />
                </Field>
                <Field label="再版计划" htmlFor="reprintPlan">
                  <Input
                    id="reprintPlan"
                    value={formData.reprintPlan}
                    onChange={(event) => updateField('reprintPlan', event.target.value)}
                  />
                </Field>
                <Field label="再版日期" htmlFor="reprintDate">
                  <Input
                    id="reprintDate"
                    value={formData.reprintDate}
                    onChange={(event) => updateField('reprintDate', event.target.value)}
                    placeholder="2026-05"
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Field label="再版价格（JPY）" htmlFor="reprintPriceJPY">
                  <Input
                    id="reprintPriceJPY"
                    type="number"
                    value={formData.reprintPriceJPY}
                    onChange={(event) => updateField('reprintPriceJPY', event.target.value)}
                  />
                </Field>
                <Field label="状态">
                  <Select value={formData.status} onValueChange={(value) => updateField('status', value as FormState['status'])}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="released">已发售</SelectItem>
                      <SelectItem value="announced">已公布</SelectItem>
                      <SelectItem value="discontinued">已停产</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="审核状态">
                  <Select
                    value={formData.reviewStatus}
                    onValueChange={(value) => updateField('reviewStatus', value as FormState['reviewStatus'])}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="approved">已通过</SelectItem>
                      <SelectItem value="pending">待审核</SelectItem>
                      <SelectItem value="rejected">已拒绝</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="审核备注" htmlFor="reviewNote">
                  <Input
                    id="reviewNote"
                    value={formData.reviewNote}
                    onChange={(event) => updateField('reviewNote', event.target.value)}
                    placeholder="供审核与运营查看"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">规格与展示</h2>
              <div className="grid gap-4 md:grid-cols-4">
                <Field label="零件数" htmlFor="piecesCount">
                  <Input
                    id="piecesCount"
                    type="number"
                    value={formData.piecesCount}
                    onChange={(event) => updateField('piecesCount', event.target.value)}
                  />
                </Field>
                <Field label="板件数" htmlFor="runnerCount">
                  <Input
                    id="runnerCount"
                    type="number"
                    value={formData.runnerCount}
                    onChange={(event) => updateField('runnerCount', event.target.value)}
                  />
                </Field>
                <Field label="完成高度" htmlFor="height">
                  <Input
                    id="height"
                    value={formData.height}
                    onChange={(event) => updateField('height', event.target.value)}
                    placeholder="18cm"
                  />
                </Field>
                <Field label="重量" htmlFor="weight">
                  <Input
                    id="weight"
                    value={formData.weight}
                    onChange={(event) => updateField('weight', event.target.value)}
                    placeholder="420g"
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Field label="材质" htmlFor="material">
                  <Input
                    id="material"
                    value={formData.material}
                    onChange={(event) => updateField('material', event.target.value)}
                  />
                </Field>
                <Field label="盒装尺寸" htmlFor="boxDimensions">
                  <Input
                    id="boxDimensions"
                    value={formData.boxDimensions}
                    onChange={(event) => updateField('boxDimensions', event.target.value)}
                  />
                </Field>
                <Field label="适用年龄" htmlFor="ageRating">
                  <Input
                    id="ageRating"
                    value={formData.ageRating}
                    onChange={(event) => updateField('ageRating', event.target.value)}
                  />
                </Field>
                <Field label="涂装难度" htmlFor="paintDifficulty">
                  <Input
                    id="paintDifficulty"
                    value={formData.paintDifficulty}
                    onChange={(event) => updateField('paintDifficulty', event.target.value)}
                    placeholder="入门 / 中等 / 高"
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Field label="改造空间" htmlFor="customizationLevel">
                  <Input
                    id="customizationLevel"
                    value={formData.customizationLevel}
                    onChange={(event) => updateField('customizationLevel', event.target.value)}
                  />
                </Field>
                <Field label="拼装难度" htmlFor="assemblyDifficulty">
                  <Input
                    id="assemblyDifficulty"
                    value={formData.assemblyDifficulty}
                    onChange={(event) => updateField('assemblyDifficulty', event.target.value)}
                  />
                </Field>
                <Field label="流通类型" htmlFor="distributionType">
                  <Input
                    id="distributionType"
                    value={formData.distributionType}
                    onChange={(event) => updateField('distributionType', event.target.value)}
                    placeholder="常规 / PB / 会场限定"
                  />
                </Field>
                <Field label="稀有度" htmlFor="rarity">
                  <Input
                    id="rarity"
                    value={formData.rarity}
                    onChange={(event) => updateField('rarity', event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <Field label="标识类型" htmlFor="markingType">
                  <Input
                    id="markingType"
                    value={formData.markingType}
                    onChange={(event) => updateField('markingType', event.target.value)}
                    placeholder="水贴 / 干转 / 贴纸"
                  />
                </Field>
                <Field label="说明书链接" htmlFor="instructionManual">
                  <Input
                    id="instructionManual"
                    value={formData.instructionManual}
                    onChange={(event) => updateField('instructionManual', event.target.value)}
                    placeholder="https://official.example/manual.pdf"
                  />
                </Field>
                <Field label="零件清单链接" htmlFor="partsListUrl">
                  <Input
                    id="partsListUrl"
                    value={formData.partsListUrl}
                    onChange={(event) => updateField('partsListUrl', event.target.value)}
                    placeholder="https://official.example/parts-list"
                  />
                </Field>
                <Field label="盒绘链接" htmlFor="boxArtUrl">
                  <Input
                    id="boxArtUrl"
                    value={formData.boxArtUrl}
                    onChange={(event) => updateField('boxArtUrl', event.target.value)}
                    placeholder="https://official.example/box-art.jpg"
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <Field label="缩略图链接" htmlFor="thumbnail">
                  <Input
                    id="thumbnail"
                    value={formData.thumbnail}
                    onChange={(event) => updateField('thumbnail', event.target.value)}
                    placeholder="https://..."
                  />
                </Field>
                <Field label="图片列表" htmlFor="images">
                  <Input
                    id="images"
                    value={formData.images}
                    onChange={(event) => updateField('images', event.target.value)}
                    placeholder='JSON 字符串，例如 ["https://..."]'
                  />
                </Field>
                <Field label="标签" htmlFor="tags">
                  <Input
                    id="tags"
                    value={formData.tags}
                    onChange={(event) => updateField('tags', event.target.value)}
                    placeholder="逗号分隔标签"
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="规格说明" htmlFor="specifications">
                  <div className="space-y-2">
                    <Textarea
                      id="specifications"
                      value={formData.specifications}
                      onChange={(event) => updateField('specifications', event.target.value)}
                      placeholder='可直接填写文字摘要，或录入 JSON，例如 {"机体":"RX-78-2","材质":"PS"}'
                      className="min-h-28"
                    />
                    <p className="text-xs text-gray-500">
                      前台详情页同时支持普通文本和 JSON 规格对象展示。
                    </p>
                  </div>
                </Field>
                <Field label="详细描述" htmlFor="description">
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    placeholder="模型简介、版本区别、设定背景等"
                    className="min-h-28"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">运营标记</h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Switch
                    checked={formData.requiresBattery}
                    onCheckedChange={(value) => updateField('requiresBattery', Boolean(value))}
                  />
                  <span className="text-sm text-gray-700">需要电池</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox
                    checked={formData.inCollection}
                    onCheckedChange={(value) => updateField('inCollection', Boolean(value))}
                  />
                  <span className="text-sm text-gray-700">馆藏 / 自有收藏</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox
                    checked={formData.isFeatured}
                    onCheckedChange={(value) => updateField('isFeatured', Boolean(value))}
                  />
                  <span className="text-sm text-gray-700">首页推荐</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox
                    checked={formData.editorPick}
                    onCheckedChange={(value) => updateField('editorPick', Boolean(value))}
                  />
                  <span className="text-sm text-gray-700">编辑精选</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox
                    checked={formData.isLegendary}
                    onCheckedChange={(value) => updateField('isLegendary', Boolean(value))}
                  />
                  <span className="text-sm text-gray-700">传奇条目</span>
                </label>
              </div>
            </section>

            <DialogFooter className="bg-white">
              <Button type="submit" disabled={saving}>
                {saving ? '保存中...' : editingModel ? '保存修改' : '创建模型'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
