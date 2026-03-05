"use client";

import axios from "axios";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaEnvelope, FaLock, FaEyeSlash, FaEye } from "react-icons/fa";
import Image from "next/image";

// الرابط المباشر للباك إند عبر البروكسي لضمان عدم حدوث Network Error
const API_BASE_URL = "https://148.230.112.246/proxy/4000";

export default function Login() {
  const router = useRouter();

  const [account, setAccount] = useState<{ email: string; password: string }>({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ email: string; password: string }>({
    email: "",
    password: "",
  });

  useEffect(() => {
    const checkAuth = async () => {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (!accessToken) return;

      try {
        await axios.get(`${API_BASE_URL}/api/employee/profile`, {
          headers: { accessToken },
        });
        router.replace("/employees/profile");
      } catch (err: unknown) {
        console.log("Auth Check Error:", err);
        if (!refreshToken) {
          localStorage.clear();
          return;
        }

        try {
          const res = await axios.post(
            `${API_BASE_URL}/api/employee/refresh-token`,
            { refreshToken }
          );

          if (res?.data?.accessToken) {
            localStorage.setItem("accessToken", res.data.accessToken);
            router.replace("/employees/profile");
          } else {
            localStorage.clear();
          }
        } catch (refreshErr: unknown) {
          console.log("Refresh Token Error:", refreshErr);
          localStorage.clear();
        }
      }
    };

    checkAuth();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAccount((prev) => ({ ...prev, [name]: value }));

    if (name === "email" || name === "password") {
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    if (!account.email) {
      newErrors.email = "البريد الإلكتروني مطلوب";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(account.email)) {
      newErrors.email = "البريد الإلكتروني غير صالح";
      isValid = false;
    }

    if (!account.password) {
      newErrors.password = "كلمة المرور مطلوبة";
      isValid = false;
    } else if (account.password.length < 6) {
      newErrors.password = "كلمة المرور قصيرة جداً (على الأقل 6 أحرف)";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/employee/login`,
        account,
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true // للسماح بتبادل البيانات عبر البروكسي
        }
      );

      if (response.data.accessToken) {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);
        router.replace("/employees/profile");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          // في حال فشل الاتصال تماماً (Network Error)
          alert("لا يمكن الاتصال بالسيرفر. تأكد من تشغيل الـ Backend على منفذ 4000");
        } else {
          const status = error.response.status;
          if (status === 401) {
            setErrors((prev) => ({
              ...prev,
              password: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
            }));
          } else if (status === 404) {
            setErrors((prev) => ({ ...prev, email: "المستخدم غير موجود" }));
          } else {
            alert("خطأ من السيرفر: " + (error.response.data?.message || status));
          }
        }
      } else {
        alert("حدث خطأ غير متوقع");
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="h-2 bg-blue-600"></div>

          <div className="p-8 md:p-10">
            <div className="text-center mb-10">
              <Image
                src="/LOGOBLUEBIRD.png"
                alt="Blue Bird logo"
                width={220}
                height={80}
                priority
                className="mx-auto h-auto w-auto mb-6"
              />

              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                تسجيل الدخول
              </h1>
              <p className="text-gray-600 text-sm">
                مرحباً بعودتك! يرجى إدخال بيانات حسابك
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <FaEnvelope className="text-blue-500" /> البريد الإلكتروني
                  </span>
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={account.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border rounded-xl text-sm text-gray-800 border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="example@bluebird.com"
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 font-medium">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <FaLock className="text-blue-500" /> كلمة المرور
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={account.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border rounded-xl text-sm text-gray-800 border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 font-medium">{errors.password}</p>
                )}

                <div className="mt-3 text-left">
                  <Link href="/reset-password" title="استعادة كلمة المرور" className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
                    نسيت كلمة المرور؟
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all disabled:opacity-50 disabled:shadow-none"
              >
                {loading ? "جاري التحقق..." : "تسجيل الدخول"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}