'use client'

import { useEffect, useState } from 'react'
import { Bell, Database, Globe, Save, Shield } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { toast } from 'sonner'

interface SettingsState {
  siteName: string
  siteDescription: string
  enableRegistration: boolean
  enableComments: boolean
  enableUploads: boolean
  maintenanceMode: boolean
  kitCount: number
  manufacturerCount: number
  imageCount: number
  contributorCount: number
}

export default function SettingsPage() {
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState<SettingsState>({
    siteName: '金屋藏胶',
    siteDescription: '社区共建的模型资料库',
    enableRegistration: true,
    enableComments: true,
    enableUploads: true,
    maintenanceMode: false,
    kitCount: 0,
    manufacturerCount: 0,
    imageCount: 0,
    contributorCount: 0,
  })

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch('/api/admin/settings')
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch settings')
        }
        setSettings((prev) => ({ ...prev, ...data.settings }))
      } catch (error) {
        console.error('Failed to fetch settings:', error)
        toast.error('读取系统设置失败')
      } finally {
        setLoading(false)
      }
    }

    void fetchSettings()
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || '保存设置失败')
        return
      }

      setSettings((prev) => ({ ...prev, ...data.settings }))
      toast.success('系统设置已保存')
    } catch (error) {
      console.error('Failed to save settings:', error)
      toast.error('保存设置失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">系统设置</h1>
        <p className="text-gray-500">维护前台站点名称、统计基线和后台运行开关。</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">
            <Globe className="mr-2 h-4 w-4" />
            基本设置
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="mr-2 h-4 w-4" />
            通知设置
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="mr-2 h-4 w-4" />
            安全设置
          </TabsTrigger>
          <TabsTrigger value="system">
            <Database className="mr-2 h-4 w-4" />
            系统维护
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>站点信息</CardTitle>
              <CardDescription>这些字段会直接影响前台展示文案。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteName">站点名称</Label>
                <Input id="siteName" value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} disabled={loading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription">站点描述</Label>
                <Input
                  id="siteDescription"
                  value={settings.siteDescription}
                  onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                  disabled={loading}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>功能开关</CardTitle>
              <CardDescription>控制前台可见能力，不需要改代码就能切换。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>开放注册</Label>
                  <p className="text-sm text-gray-500">是否允许新用户注册账号。</p>
                </div>
                <Switch checked={settings.enableRegistration} onCheckedChange={(checked) => setSettings({ ...settings, enableRegistration: checked })} disabled={loading} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>评论功能</Label>
                  <p className="text-sm text-gray-500">是否允许前台用户发表评论。</p>
                </div>
                <Switch checked={settings.enableComments} onCheckedChange={(checked) => setSettings({ ...settings, enableComments: checked })} disabled={loading} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>上传功能</Label>
                  <p className="text-sm text-gray-500">是否允许上传图片和投稿素材。</p>
                </div>
                <Switch checked={settings.enableUploads} onCheckedChange={(checked) => setSettings({ ...settings, enableUploads: checked })} disabled={loading} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>通知设置</CardTitle>
              <CardDescription>先保留占位，后续可接入邮件或站内通知。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">当前版本暂未接入通知通道。</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>安全设置</CardTitle>
              <CardDescription>当前使用后台账号登录鉴权，后续可继续扩展权限粒度。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">现阶段已启用后台接口鉴权和独立后台入口。</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>站点统计基线</CardTitle>
              <CardDescription>用于前台首页和概览页展示的基础统计。</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="kitCount">套件总数</Label>
                <Input id="kitCount" type="number" value={settings.kitCount} onChange={(e) => setSettings({ ...settings, kitCount: Number(e.target.value) })} disabled={loading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufacturerCount">厂商总数</Label>
                <Input
                  id="manufacturerCount"
                  type="number"
                  value={settings.manufacturerCount}
                  onChange={(e) => setSettings({ ...settings, manufacturerCount: Number(e.target.value) })}
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="imageCount">图片总数</Label>
                <Input id="imageCount" type="number" value={settings.imageCount} onChange={(e) => setSettings({ ...settings, imageCount: Number(e.target.value) })} disabled={loading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contributorCount">贡献者总数</Label>
                <Input
                  id="contributorCount"
                  type="number"
                  value={settings.contributorCount}
                  onChange={(e) => setSettings({ ...settings, contributorCount: Number(e.target.value) })}
                  disabled={loading}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>维护模式</CardTitle>
              <CardDescription>可先保存后台开关，后续再扩展前台拦截页面。</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-red-600">维护模式</Label>
                <p className="text-sm text-gray-500">开启后，前台后续可以切到维护提示页。</p>
              </div>
              <Switch checked={settings.maintenanceMode} onCheckedChange={(checked) => setSettings({ ...settings, maintenanceMode: checked })} disabled={loading} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving || loading}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? '保存中...' : '保存设置'}
        </Button>
      </div>
    </div>
  )
}
