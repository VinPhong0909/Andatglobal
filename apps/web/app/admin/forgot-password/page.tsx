"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Leaf, Mail } from "lucide-react";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setResetLink("");
    setEmailSent(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không tạo được yêu cầu đặt lại mật khẩu.");
      }

      setMessage(data.message);
      setEmailSent(Boolean(data.emailSent));
      setResetLink(data.resetLink || "");
    } catch (forgotError) {
      setError(forgotError instanceof Error ? forgotError.message : "Không tạo được yêu cầu đặt lại mật khẩu.");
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
        <h1 className="mt-6 text-3xl font-black">Quên mật khẩu</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Nhập email admin để nhận liên kết đặt lại mật khẩu qua SMTP.
        </p>

        {error ? <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</div> : null}
        {message ? (
          <div className="mt-4 flex gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-bold text-leafDark">
            <CheckCircle2 className="mt-0.5 shrink-0" size={17} />
            <span>{message}</span>
          </div>
        ) : null}
        {emailSent ? (
          <p className="mt-3 rounded-lg border border-emerald-100 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
            Email đã được gửi tới hộp thư của bạn. Nếu không thấy, hãy kiểm tra thư rác hoặc cấu hình SMTP.
          </p>
        ) : null}
        {resetLink ? (
          <Link className="mt-3 block rounded-lg border border-orange-100 bg-orange-50 px-4 py-3 text-sm font-black text-citrus" href={resetLink}>
            Mở liên kết đặt lại mật khẩu để test
          </Link>
        ) : null}

        <label className="mt-5 grid gap-2 text-sm font-bold">
          Email admin
          <div className="flex items-center rounded-lg border border-emerald-100 px-4 py-3 focus-within:border-leaf">
            <Mail className="text-leaf" size={18} />
            <input className="w-full bg-transparent px-3 font-normal outline-none" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
        </label>

        <button className="mt-6 w-full rounded-full bg-leaf px-5 py-3.5 font-black text-white shadow-soft disabled:opacity-60" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Đang gửi email..." : "Gửi email đặt lại mật khẩu"}
        </button>

        <p className="mt-5 text-center text-sm font-bold">
          <Link className="text-leafDark" href="/admin/login">Quay lại đăng nhập</Link>
        </p>
      </form>
    </main>
  );
}
