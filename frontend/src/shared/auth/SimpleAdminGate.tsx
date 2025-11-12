import { useEffect, useState } from 'react';
import { login, me } from '../api/auth';
import { Login } from '../../admin/components/Login';

interface LoginPayload {
  username: string;
  password: string;
}

export default function SimpleAdminGate({ children }: { children: JSX.Element }) {
  const [state, setState] = useState<'loading' | 'login' | 'ok'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    me()
      .then((u) => {
        setState(u?.is_admin ? 'ok' : 'login');
      })
      .catch(() => setState('login'));
  }, []);

  const handleLogin = async ({ username, password }: LoginPayload) => {
    setSubmitting(true);
    setError(null);
    try {
      await login(username, password);
      const u = await me();
      if (u?.is_admin) {
        setState('ok');
      } else {
        setError('非管理员账号，无法进入后台');
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || '登录失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (state === 'loading') {
    return <div style={{ padding: 24, textAlign: 'center' }}>正在校验身份…</div>;
  }

  if (state === 'ok') {
    return children;
  }

  return <Login onSubmit={handleLogin} loading={submitting} error={error} />;
}
