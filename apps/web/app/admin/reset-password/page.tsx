"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf, LockKeyhole } from "lucide-react";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không đặt lại được mật khẩu.");
      }

      setMessage(data.message);
      window.setTimeout(() => router.replace("/admin/login"), 1200);
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "Không đặt lại được mật khẩu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-field px-4 py-10 text-ink">
      <form className="w-full max-w-lg rounded-lg border border-emerald-100 bg-white p-6 shadow-soft" onSubmit={submit}>
        <Link href="/" className="inline-flex items-center gap-2 font-black text-leafDark">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf text-white">
            <Leaf size={21} />
          </span>
          Andat Global Admin
        </Link>
        <h1 className="mt-6 text-3xl font-black">Đặt lại mật khẩu</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Tạo mật khẩu mới cho tài khoản quản trị của bạn.</p>

        {error ? <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</div> : null}
        {message ? <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-bold text-leafDark">{message}</div> : null}

        <label className="mt-5 grid gap-2 text-sm font-bold">
          Mật khẩu mới
          <div className="flex items-center rounded-lg border border-emerald-100 px-4 py-3 focus-within:border-leaf">
            <LockKeyhole className="text-leaf" size={18} />
            <input className="w-full bg-transparent px-3 font-normal outline-none" minLength={8} required type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
        </label>

        <button className="mt-6 w-full rounded-full bg-leaf px-5 py-3.5 font-black text-white shadow-soft disabled:opacity-60" disabled={isSubmitting || !token} type="submit">
          {isSubmitting ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </button>

        {!token ? <p className="mt-3 text-sm font-bold text-red-600">Thiếu token đặt lại mật khẩu.</p> : null}
      </form>
    </main>
  );
}
