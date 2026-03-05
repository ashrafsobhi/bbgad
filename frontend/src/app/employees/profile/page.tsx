"use client";
import axios from "axios";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import { useRouter } from "next/navigation";
import ProfileDetails from "./components/ProfileDetails";
import CompanyRules from "./components/CompanyRules";
import Employees from "./components/Employees";
import Loading from "@/Loading";
import Drivers from "./components/Driver";
import Companies from "./components/Companies";
import RegisterDays from "./components/RegisterDays";
import { FaUser } from "react-icons/fa";

type Employee = {
  FullName: string;
  EmployeeCode: number;
  AnnualLeave?: number;
  data?: [];
  role: string;
};

type Tab =
  | "profile"
  | "rules"
  | "Employees"
  | "Drivers"
  | "Companies"
  | "RegisterDays";

export default function Profile() {
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee>();
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      router.push("/");
      return;
    }

    const fetchProfile = async () => {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        router.push("/");
        return;
      }

      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API}/api/employee/profile`,
          {
            headers: { accesstoken: accessToken },
          },
        );
        console.log(res.data.employee);
        setEmployee(res.data.employee);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (error.response?.data.message === "access token expired") {
            try {
              const refresh = await axios.post(
                `${process.env.NEXT_PUBLIC_API}/api/employee/refresh-token`,
                { refreshToken: localStorage.getItem("refreshToken") },
              );
              localStorage.setItem("accessToken", refresh.data.accessToken);
              // Retry fetching profile after token refresh
              await fetchProfile();
              return;
            } catch (refreshError) {
              localStorage.clear();
              router.push("/");
            }
          } else if (error.response?.data.message === "refresh token expired") {
            localStorage.clear();
            router.push("/");
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  return (
    <>
      {loading ? (
        <Loading /> // يظهر Loading أثناء جلب البيانات
      ) : (
        <>
          <Navbar activeTab={activeTab} onChangeTab={setActiveTab} role={employee?.role} />

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 border border-blue-50/50 overflow-hidden min-h-[60vh] flex flex-col">
              {activeTab === "profile" && (
                employee ? (
                  <ProfileDetails employee={employee} />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-20 h-20 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mb-4">
                      <FaUser size={40} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">تعذر تحميل بيانات الملف الشخصي</h2>
                    <p className="text-gray-500 max-w-xs">يرجى التحقق من اتصالك بالإنترنت أو إعادة تسجيل الدخول.</p>
                  </div>
                )
              )}
              {activeTab === "rules" && <CompanyRules />}
              {activeTab === "Drivers" && <Drivers />}
              {activeTab === "Companies" && <Companies />}
              {activeTab === "RegisterDays" && employee && (
                <RegisterDays role={employee.role} />
              )}
              {employee?.role === "admin" && activeTab === "Employees" && (
                <Employees employees={employee.data || []} />
              )}
            </div>
          </main>
        </>
      )}
    </>
  );
}
