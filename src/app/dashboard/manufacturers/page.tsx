'use client'

import { useEffect, useState } from 'react'
import { Edit2, Loader2, Plus, Search, Trash2 } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'

interface Manufacturer {
  id: string
  slug: string
  name: string
  nameEn?: string | null
  country: string
  foundedYear?: number | null
  website?: string | null
  description?: string | null
  kitCount: number
  _count?: {
    models: number
  }
}

const emptyForm = {
  slug: '',
  name: '',
  nameEn: '',
  country: '',
  foundedYear: '',
  website: '',
  description: '',
  kitCount: '0',
}

async function requestManufacturers(page: number, search: string) {
  const response = await fetch(
    `/api/admin/manufacturers?page=${page}&limit=10&search=${encodeURIComponent(search)}`,
    { cache: 'no-store' }
  )
  return response.json()
}

export default function ManufacturersPage() {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingManufacturer, setEditingManufacturer] = useState<Manufacturer | null>(null)
  const [formData, setFormData] = useState(emptyForm)

  useEffect(() => {
    let cancelled = false

    requestManufacturers(page, search)
      .then((data) => {
        if (cancelled) return
        setManufacturers(data.manufacturers || [])
        setTotalPages(data.pagination?.totalPages || 1)
      })
      .catch((error) => {
        console.error('Failed to fetch manufacturers:', error)
        if (!cancelled) {
          toast.error('获取厂商列表失败')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [page, search])

  function resetForm() {
    setFormData(emptyForm)
    setEditingManufacturer(null)
  }

  function handleAdd() {
    resetForm()
    setDialogOpen(true)
  }

  function handleEdit(manufacturer: Manufacturer) {
    setEditingManufacturer(manufacturer)
    setFormData({
      slug: manufacturer.slug,
      name: manufacturer.name,
      nameEn: manufacturer.nameEn || '',
      country: manufacturer.country,
      foundedYear: manufacturer.foundedYear ? String(manufacturer.foundedYear) : '',
      website: manufacturer.website || '',
      description: manufacturer.description || '',
      kitCount: String(manufacturer.kitCount ?? 0),
    })
    setDialogOpen(true)
  }

  async function refreshManufacturers() {
    try {
      setLoading(true)
      const data = await requestManufacturers(page, search)
      setManufacturers(data.manufacturers || [])
      setTotalPages(data.pagination?.totalPages || 1)
    } catch (error) {
      console.error('Failed to fetch manufacturers:', error)
      toast.error('获取厂商列表失败')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)

    try {
      const payload = {
        slug: formData.slug.trim(),
        name: formData.name.trim(),
        nameEn: formData.nameEn.trim() || undefined,
        country: formData.country.trim(),
        foundedYear: formData.foundedYear ? Number(formData.foundedYear) : undefined,
        website: formData.website.trim() || '',
        description: formData.description.trim() || undefined,
        kitCount: Number(formData.kitCount || '0'),
      }

      const url = editingManufacturer
        ? `/api/admin/manufacturers/${editingManufacturer.id}`
        : '/api/admin/manufacturers'
      const method = editingManufacturer ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error || '保存厂商失败')
        return
      }

      toast.success(editingManufacturer ? '厂商信息已更新' : '厂商已创建')
      setDialogOpen(false)
      resetForm()
      await refreshManufacturers()
    } catch (error) {
      console.error('Failed to save manufacturer:', error)
      toast.error('保存厂商失败')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这个厂商吗？')) return

    try {
      const response = await fetch(`/api/admin/manufacturers/${id}`, { method: 'DELETE' })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || '删除厂商失败')
        return
      }

      toast.success('厂商已删除')
      await refreshManufacturers()
    } catch (error) {
      console.error('Failed to delete manufacturer:', error)
      toast.error('删除厂商失败')
    }
  }

  function handleSearchChange(value: string) {
    setLoading(true)
    setPage(1)
    setSearch(value)
  }

  function handlePrevPage() {
    if (page === 1) return
    setLoading(true)
    setPage((current) => Math.max(1, current - 1))
  }

  function handleNextPage() {
    if (page === totalPages) return
    setLoading(true)
    setPage((current) => Math.min(totalPages, current + 1))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">厂商管理</h1>
          <p className="text-gray-500">维护前台展示和模型录入所使用的厂商资料。</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          新增厂商
        </Button>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) resetForm()
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingManufacturer ? '编辑厂商' : '新增厂商'}</DialogTitle>
            <DialogDescription>
              填写厂商基础信息，前台资料页和后台录入页都会复用这些字段。
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(event) => setFormData({ ...formData, slug: event.target.value })}
                  placeholder="bandai"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">国家/地区</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(event) => setFormData({ ...formData, country: event.target.value })}
                  placeholder="日本"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">中文名称</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                  placeholder="万代"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nameEn">英文名称</Label>
                <Input
                  id="nameEn"
                  value={formData.nameEn}
                  onChange={(event) => setFormData({ ...formData, nameEn: event.target.value })}
                  placeholder="Bandai Spirits"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="foundedYear">成立年份</Label>
                <Input
                  id="foundedYear"
                  type="number"
                  value={formData.foundedYear}
                  onChange={(event) =>
                    setFormData({ ...formData, foundedYear: event.target.value })
                  }
                  placeholder="1950"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kitCount">套件数量</Label>
                <Input
                  id="kitCount"
                  type="number"
                  value={formData.kitCount}
                  onChange={(event) => setFormData({ ...formData, kitCount: event.target.value })}
                  min="0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">官网</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(event) => setFormData({ ...formData, website: event.target.value })}
                placeholder="https://example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">简介</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(event) =>
                  setFormData({ ...formData, description: event.target.value })
                }
                className="min-h-24 w-full rounded-lg border border-input px-3 py-2 text-sm outline-none"
                placeholder="可选，用于前台展示厂商品牌简介。"
              />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={saving}>
                {saving ? '保存中...' : editingManufacturer ? '保存修改' : '创建厂商'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="flex items-center gap-4">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="搜索厂商名称或 slug"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名称</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>国家/地区</TableHead>
              <TableHead>关联模型</TableHead>
              <TableHead>套件数量</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                </TableCell>
              </TableRow>
            ) : manufacturers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-gray-500">
                  暂无厂商数据
                </TableCell>
              </TableRow>
            ) : (
              manufacturers.map((manufacturer) => (
                <TableRow key={manufacturer.id}>
                  <TableCell className="font-medium">
                    <div>{manufacturer.name}</div>
                    {manufacturer.nameEn ? (
                      <div className="text-sm text-gray-400">{manufacturer.nameEn}</div>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{manufacturer.slug}</Badge>
                  </TableCell>
                  <TableCell>{manufacturer.country}</TableCell>
                  <TableCell>{manufacturer._count?.models ?? 0}</TableCell>
                  <TableCell>{manufacturer.kitCount}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(manufacturer)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(manufacturer.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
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
            <Button variant="outline" size="sm" onClick={handlePrevPage} disabled={page === 1}>
              上一页
            </Button>
            <span className="text-sm text-gray-500">
              第 {page} / {totalPages} 页
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={page === totalPages}
            >
              下一页
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
