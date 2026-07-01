"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Leaf, LockKeyhole, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [redirectTo, setRedirectTo] = useState("/admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRedirectTo(params.get("redirect") || "/admin");

    if (params.get("approved") === "1") {
      const approvedEmail = params.get("email");
      setNotice(approvedEmail ? `Đã duyệt quyền admin cho ${approvedEmail}.` : "Đã duyệt quyền admin.");
      if (approvedEmail) setEmail(approvedEmail);
    }

    if (params.get("approved") === "0") {
      setError(params.get("message") || "Không duyệt được tài khoản admin.");
    }
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không đăng nhập được.");
      }

      router.replace(redirectTo);
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Không đăng nhập được.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-field text-ink lg:grid-cols-[1fr_.92fr]">
      <section className="relative hidden overflow-hidden bg-emerald-950 lg:block">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&q=85"
          alt="Cánh đồng nông sản sạch"
        />
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(5,46,22,.92),rgba(15,122,53,.65))]" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/14 backdrop-blur">
            <Leaf size={28} />
          </div>
          <h1 className="mt-6 max-w-xl text-5xl font-black leading-tight">Quản trị marketplace nông sản sạch</h1>
          <p className="mt-4 max-w-lg leading-7 text-emerald-50">
            Chỉ tài khoản đã được chủ hệ thống accept và có role admin mới có thể đăng nhập.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <form className="w-full max-w-md rounded-lg border border-emerald-100 bg-white p-6 shadow-soft" onSubmit={submit}>
          <Link href="/" className="inline-flex items-center gap-2 font-black text-leafDark">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf text-white">
              <Leaf size={21} />
            </span>
            Andat Global Admin
          </Link>
          <h2 className="mt-6 text-3xl font-black">Đăng nhập admin</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Nếu tài khoản chưa được duyệt role admin, hệ thống sẽ không cho đăng nhập.
          </p>

          {notice ? (
            <div className="mt-4 flex gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-bold text-leafDark">
              <CheckCircle2 className="mt-0.5 shrink-0" size={17} />
              <span>{notice}</span>
            </div>
          ) : null}
          {error ? <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</div> : null}

          <label className="mt-5 grid gap-2 text-sm font-bold">
            Email
            <div className="flex items-center rounded-lg border border-emerald-100 px-4 py-3 focus-within:border-leaf">
              <Mail className="text-leaf" size={18} />
              <input className="w-full bg-transparent px-3 font-normal outline-none" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </label>
          <label className="mt-4 grid gap-2 text-sm font-bold">
            Mật khẩu
            <div className="flex items-center rounded-lg border border-emerald-100 px-4 py-3 focus-within:border-leaf">
              <LockKeyhole className="text-leaf" size={18} />
              <input className="w-full bg-transparent px-3 font-normal outline-none" minLength={8} required type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
          </label>

          <button className="mt-6 w-full rounded-full bg-leaf px-5 py-3.5 font-black text-white shadow-soft disabled:opacity-60" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-bold">
            <Link className="text-leafDark" href="/admin/register">Tạo tài khoản chờ duyệt</Link>
            <Link className="text-citrus" href="/admin/forgot-password">Quên mật khẩu?</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
