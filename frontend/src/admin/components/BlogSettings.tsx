import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BlogInfo } from '../types';
import { toast } from 'sonner';
import { listSettings, upsertSetting } from '../../shared/api/settings';

const BLOG_TITLE_KEY = 'blog_title';
const BLOG_DESC_KEY = 'blog_description';
const BLOG_URL_KEY = 'blog_url';

export function BlogSettings() {
  const [formData, setFormData] = useState<BlogInfo>({
    title: '',
    description: '',
    url: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const settings = await listSettings();
        const getValue = (key: string) => settings.find((item) => item.key === key)?.value || '';
        setFormData({
          title: getValue(BLOG_TITLE_KEY),
          description: getValue(BLOG_DESC_KEY),
          url: getValue(BLOG_URL_KEY),
        });
      } catch (error) {
        console.error(error);
        toast.error('加载 Blog 信息失败');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error('请输入网站标题');
      return;
    }
    setLoading(true);
    try {
      await Promise.all([
        upsertSetting(BLOG_TITLE_KEY, formData.title.trim()),
        upsertSetting(BLOG_DESC_KEY, formData.description.trim() || null),
        upsertSetting(BLOG_URL_KEY, formData.url.trim() || null),
      ]);
      toast.success('保存成功');
    } catch (error) {
      console.error(error);
      toast.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 
          className="mb-1"
          style={{ color: 'var(--md-sys-color-on-surface)' }}
        >
          Blog 信息
        </h2>
        <p style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          编辑网站的基本信息
        </p>
      </div>

      <Card
        style={{
          background: 'var(--md-sys-color-surface-container-low)',
          borderRadius: 'var(--radius-large)',
          border: '1px solid var(--md-sys-color-outline-variant)',
          boxShadow: 'var(--elevation-1)',
        }}
      >
        <CardHeader>
          <CardTitle 
            className="flex items-center gap-2"
            style={{ color: 'var(--md-sys-color-on-surface)' }}
          >
            基本信息
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label 
              htmlFor="blog-title"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              网站标题
            </Label>
            <Input
              id="blog-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="请输入网站标题"
              className="h-11"
              style={{
                borderRadius: 'var(--radius-medium)',
                background: 'var(--md-sys-color-surface-container-highest)',
                border: '1px solid var(--md-sys-color-outline)',
              }}
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label 
              htmlFor="blog-description"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              网站描述
            </Label>
            <Input
              id="blog-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="请输入网站描述"
              className="h-11"
              style={{
                borderRadius: 'var(--radius-medium)',
                background: 'var(--md-sys-color-surface-container-highest)',
                border: '1px solid var(--md-sys-color-outline)',
              }}
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label 
              htmlFor="blog-url"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              网站地址
            </Label>
            <Input
              id="blog-url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://example.com"
              className="h-11"
              style={{
                borderRadius: 'var(--radius-medium)',
                background: 'var(--md-sys-color-surface-container-highest)',
                border: '1px solid var(--md-sys-color-outline)',
              }}
              disabled={loading}
            />
          </div>
          
          <div className="flex justify-end pt-2">
            <Button 
              onClick={handleSave}
              className="h-11 px-6 gap-2 transition-all hover:scale-105 border-0"
              style={{
                background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 16px rgba(124, 58, 237, 0.3)',
              }}
              disabled={loading}
            >
              <Save className="w-5 h-5" />
              保存更改
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
