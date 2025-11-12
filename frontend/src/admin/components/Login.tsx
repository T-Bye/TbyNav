import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";

interface LoginProps {
  onSubmit: (payload: { username: string; password: string }) => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

export function Login({ onSubmit, loading = false, error }: LoginProps) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({ username, password });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, #FEFEFE 0%, #F0F9FF 40%, #FDF2F8 100%)",
      }}
    >
      <Card
        className="w-full max-w-md"
        style={{
          background: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 32px rgba(124, 58, 237, 0.15)",
          borderRadius: "var(--radius-extra-large)",
          border: "1px solid rgba(255, 255, 255, 0.8)",
        }}
      >
        <CardHeader className="space-y-6 text-center pt-12 pb-6">
          <div
            className="mx-auto w-20 h-20 flex items-center justify-center relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)",
              borderRadius: "var(--radius-extra-large)",
              boxShadow: "0 8px 24px rgba(124, 58, 237, 0.3)",
            }}
          >
            <Lock
              className="w-10 h-10 relative z-10"
              style={{
                color: "#FFFFFF",
              }}
            />
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4) 0%, transparent 70%)",
              }}
            />
          </div>
          <div>
            <CardTitle className="mb-2">后台管理系统</CardTitle>
            <CardDescription>请输入管理员账号与密码</CardDescription>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="username"
                style={{ color: "var(--md-sys-color-on-surface)" }}
              >
                用户名/邮箱
              </Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                style={{
                  borderRadius: "var(--radius-small)",
                  background: "var(--md-sys-color-surface-container-highest)",
                  border: "1px solid var(--md-sys-color-outline)",
                }}
                disabled={loading}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                style={{ color: "var(--md-sys-color-on-surface)" }}
              >
                密码
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入管理员密码"
                  className="pr-12"
                  style={{
                    borderRadius: "var(--radius-small)",
                    background: "var(--md-sys-color-surface-container-highest)",
                    border: "1px solid var(--md-sys-color-outline)",
                  }}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-black/5 transition-colors"
                  style={{
                    color: "var(--md-sys-color-on-surface-variant)",
                  }}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="text-sm text-red-500 text-center"
                style={{ minHeight: 20 }}
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 border-0 transition-all hover:scale-[1.02]"
              style={{
                background: "linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)",
                color: "#FFFFFF",
                borderRadius: "var(--radius-large)",
                boxShadow: "0 4px 16px rgba(124, 58, 237, 0.4)",
              }}
              disabled={!username.trim() || !password.trim() || loading}
            >
              {loading ? "登录中..." : "登录"}
            </Button>

            <p
              className="text-center"
              style={{
                color: "var(--md-sys-color-on-surface-variant)",
              }}
            >
              默认账号：admin / admin123
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
