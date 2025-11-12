import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { SystemInfo } from '../types';
import { toast } from 'sonner';
import { listSettings, upsertSetting } from '../../shared/api/settings';
import { me } from '../../shared/api/auth';
import { updateUser } from '../../shared/api/users';

const RECORD_KEY = 'record_info';
const FOOTER_TEXT_KEY = 'footer_text';
const FOOTER_LINK_KEY = 'footer_link';

export function SystemSettings() {
  const [formData, setFormData] = useState<SystemInfo>({
    recordInfo: '',
    adminPassword: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminId, setAdminId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [footer, setFooter] = useState({ text: '© 2024 Material You Navigation. All rights reserved.', link: '' });
  const [footerSaving, setFooterSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [settings, profile] = await Promise.all([listSettings(), me()]);
        const recordSetting = settings.find((item) => item.key === RECORD_KEY);
        setFormData({ recordInfo: recordSetting?.value || '', adminPassword: '' });
        setAdminId(profile.id);
        const footerText = settings.find((item) => item.key === FOOTER_TEXT_KEY)?.value;
        const footerLink = settings.find((item) => item.key === FOOTER_LINK_KEY)?.value;
        setFooter({
          text: footerText || '© 2024 Material You Navigation. All rights reserved.',
          link: footerLink || '',
        });
      } catch (error) {
        console.error(error);
        toast.error('加载系统信息失败');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (formData.adminPassword && formData.adminPassword !== confirmPassword) {
      toast.error('两次输入的密码不一致');
      return;
    }

    setLoading(true);
    try {
      await upsertSetting(RECORD_KEY, formData.recordInfo.trim());
      if (formData.adminPassword && adminId) {
        await updateUser(adminId, { password: formData.adminPassword });
      }
      toast.success('保存成功');
      setConfirmPassword('');
      setFormData((prev) => ({ ...prev, adminPassword: '' }));
    } catch (error) {
      console.error(error);
      toast.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecordInfo = async () => {
    setLoading(true);
    try {
      await upsertSetting(RECORD_KEY, formData.recordInfo.trim());
      toast.success('备案信息已保存');
    } catch (error) {
      console.error(error);
      toast.error('保存备案信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFooter = async () => {
    setFooterSaving(true);
    try {
      await Promise.all([
        upsertSetting(FOOTER_TEXT_KEY, footer.text.trim() || '© 2024 Material You Navigation. All rights reserved.'),
        upsertSetting(FOOTER_LINK_KEY, footer.link.trim() || null),
      ]);
      toast.success('页脚信息已保存');
    } catch (error) {
      console.error(error);
      toast.error('保存页脚失败');
    } finally {
      setFooterSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 
          className="mb-1"
          style={{ color: 'var(--md-sys-color-on-surface)' }}
        >
          系统设置
        </h2>
        <p style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          配置系统信息和安全设置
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
          <CardTitle style={{ color: 'var(--md-sys-color-on-surface)' }}>
            备案信息
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label 
              htmlFor="record-info"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              备案号
            </Label>
            <Input
              id="record-info"
              value={formData.recordInfo}
              onChange={(e) => setFormData({ ...formData, recordInfo: e.target.value })}
              placeholder="请输入备案号（选填）"
              className="h-11"
              style={{
                borderRadius: 'var(--radius-medium)',
                background: 'var(--md-sys-color-surface-container-highest)',
                border: '1px solid var(--md-sys-color-outline)',
              }}
              disabled={loading}
            />
            <p 
              className="text-sm"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              例如：京ICP备12345678号
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <Button 
              onClick={handleSaveRecordInfo}
              className="h-11 px-6 gap-2 transition-all hover:scale-105 border-0"
              style={{
                background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 16px rgba(37, 99, 235, 0.3)',
              }}
              disabled={loading}
            >
              保存备案
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card
        style={{
          background: 'var(--md-sys-color-surface-container-low)',
          borderRadius: 'var(--radius-large)',
          border: '1px solid var(--md-sys-color-outline-variant)',
          boxShadow: 'var(--elevation-1)',
        }}
      >
        <CardHeader>
          <CardTitle style={{ color: 'var(--md-sys-color-on-surface)' }}>
            页脚信息
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="footer-text"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              显示文本
            </Label>
            <Input
              id="footer-text"
              value={footer.text}
              onChange={(e) => setFooter((prev) => ({ ...prev, text: e.target.value }))}
              placeholder="© 2024 Material You Navigation. All rights reserved."
              className="h-11"
              style={{
                borderRadius: 'var(--radius-medium)',
                background: 'var(--md-sys-color-surface-container-highest)',
                border: '1px solid var(--md-sys-color-outline)',
              }}
              disabled={footerSaving}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="footer-link"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              跳转链接
            </Label>
            <Input
              id="footer-link"
              value={footer.link}
              onChange={(e) => setFooter((prev) => ({ ...prev, link: e.target.value }))}
              placeholder="https://example.com"
              className="h-11"
              style={{
                borderRadius: 'var(--radius-medium)',
                background: 'var(--md-sys-color-surface-container-highest)',
                border: '1px solid var(--md-sys-color-outline)',
              }}
              disabled={footerSaving}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              onClick={handleSaveFooter}
              className="h-11 px-6 gap-2 transition-all hover:scale-105 border-0"
              style={{
                background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-large)',
                boxShadow: '0 4px 16px rgba(37, 99, 235, 0.3)',
              }}
              disabled={footerSaving}
            >
              保存页脚
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card
        style={{
          background: 'var(--md-sys-color-surface-container-low)',
          borderRadius: 'var(--radius-large)',
          border: '1px solid var(--md-sys-color-outline-variant)',
          boxShadow: 'var(--elevation-1)',
        }}
      >
        <CardHeader>
          <CardTitle style={{ color: 'var(--md-sys-color-on-surface)' }}>
            管理员密码
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div 
            className="p-4 rounded-lg flex items-start gap-3"
            style={{
              background: 'linear-gradient(135deg, #FCE7F3 0%, #CFFAFE 100%)',
              border: '1px solid #F9A8D4',
            }}
          >
            <div 
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{
                background: 'linear-gradient(135deg, #EC4899 0%, #06B6D4 100%)',
                boxShadow: '0 2px 8px rgba(236, 72, 153, 0.3)',
              }}
            >
              <span style={{ color: '#FFFFFF', fontSize: '0.875rem' }}>
                ⓘ
              </span>
            </div>
            <p 
              className="text-sm"
              style={{ color: '#BE185D' }}
            >
              修改密码后需要重新登录。请确保记住新密码，避免无法访问管理后台。
            </p>
          </div>
          
          <div className="space-y-2">
            <Label 
              htmlFor="admin-password"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              新密码
            </Label>
            <Input
              id="admin-password"
              type="password"
              value={formData.adminPassword}
              onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
              placeholder="请输入新密码"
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
              htmlFor="confirm-password"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              确认密码
            </Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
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
