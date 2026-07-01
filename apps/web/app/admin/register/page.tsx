"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Leaf, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";

export default function AdminRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không tạo được tài khoản.");
      }

      setMessage(data.message || "Đã tạo tài khoản. Email duyệt quyền đã được gửi tới chủ hệ thống.");
      setPassword("");
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : "Không tạo được tài khoản.");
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
        <h1 className="mt-6 text-3xl font-black">Tạo tài khoản chờ duyệt</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Sau khi đăng ký, hệ thống sẽ gửi email đến chủ hệ thống. Chỉ khi chủ hệ thống bấm Accept thì tài khoản mới có role admin.
        </p>

        <div className="mt-4 flex gap-2 rounded-lg bg-orange-50 px-4 py-3 text-sm font-bold text-citrus">
          <ShieldCheck className="mt-0.5 shrink-0" size={17} />
          <span>Tài khoản không có role admin sẽ không thể đăng nhập vào trang quản trị.</span>
        </div>

        {error ? <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</div> : null}
        {message ? (
          <div className="mt-4 flex gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-bold text-leafDark">
            <CheckCircle2 className="mt-0.5 shrink-0" size={17} />
            <span>{message}</span>
          </div>
        ) : null}

        <label className="mt-5 grid gap-2 text-sm font-bold">
          Họ tên
          <div className="flex items-center rounded-lg border border-emerald-100 px-4 py-3 focus-within:border-leaf">
            <UserRound className="text-leaf" size={18} />
            <input className="w-full bg-transparent px-3 font-normal outline-none" required value={name} onChange={(event) => setName(event.target.value)} />
          </div>
        </label>
        <label className="mt-4 grid gap-2 text-sm font-bold">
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
          <span className="text-xs font-semibold text-slate-500">Tối thiểu 8 ký tự.</span>
        </label>

        <button className="mt-6 w-full rounded-full bg-leaf px-5 py-3.5 font-black text-white shadow-soft disabled:opacity-60" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu cấp quyền"}
        </button>

        <p className="mt-5 text-center text-sm font-bold text-slate-600">
          Đã được cấp quyền? <Link className="text-leafDark" href="/admin/login">Đăng nhập</Link>
        </p>
      </form>
    </main>
  );
}
