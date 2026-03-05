"use client";

import { useState, useMemo, useDeferredValue, useEffect } from "react";
import FilterComponent from "./componentsEmployees/FilterComponent";
import EmployeeGridCard from "./componentsEmployees/EmployeeGridCard";
import EmployeeListItem from "./componentsEmployees/EmployeeListItem";
import EmployeeDetailsModal from "./componentsEmployees/EmployeeDetailsModal";
import { FaUserPlus, FaTrashAlt, FaEdit, FaTimes, FaPlus, FaSave } from "react-icons/fa";
import axios from "axios";

// Re-defining interfaces because they were lost in the previous SearchReplace
interface PersonalInformation {
  FullName?: string;
  NationalIDNumber?: string;
  DateOfBirth?: string;
  Gender?: string;
  Nationality?: string;
  Religion?: string;
  MaritalStatus?: string;
  PersonalPhoto?: string;
}

interface Address {
  Governorate?: string;
  Area?: string;
  DetailedAddress?: string;
  PhoneNumbers?: string[];
}

interface EducationalQualification {
  Qualification?: string;
  Specialization?: string;
  University?: string;
  GraduationYear?: string;
}

interface JobInformation {
  EmployeeCode?: string;
  Department?: string;
  JobTitle?: string;
  WorkLocation?: string;
  HiringDate?: string;
  EmploymentStatus?: string;
  DirectManagers?: string[];
}

interface WorkSchedule {
  StartTime?: string;
  EndTime?: string;
  TimeOff?: string[];
  SickLeave?: string;
  AnnualLeave?: string;
}

interface Accounts {
  SocialInsuranceNumber?: string;
  AccountHolderName?: string;
  BankName?: string;
  BankAccountNumber?: string;
  Documents?: unknown[];
  Salary?: string;
}

interface Contact {
  Relationship?: string;
  PersonName?: string;
  PhoneNumber?: string;
  Address?: string;
}

interface Account {
  email?: string;
}

export interface Employee {
  id?: string;
  PersonalInformation?: PersonalInformation;
  Address?: Address;
  EducationalQualifications?: EducationalQualification;
  JobInformation?: JobInformation;
  WorkSchedule?: WorkSchedule;
  Accounts?: Accounts;
  Contacts?: Contact;
  Account?: Account;
}

interface EmployeesProps {
  employees: Employee[] | null | undefined;
}

export default function Employees({ employees }: EmployeesProps) {
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    status: "",
  });
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState<string>("personal");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [localEmployees, setLocalEmployees] = useState<Employee[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (employees) setLocalEmployees(employees);
  }, [employees]);

  const fetchEmployees = async () => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API}/api/employee/profile`, {
        headers: { accesstoken: accessToken }
      });
      if (res.data.employee?.data) {
        setLocalEmployees(res.data.employee.data);
      }
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    }
  };

  // Simplified form state for basic fields
  const [formEmployee, setFormEmployee] = useState({
    FullName: "",
    email: "",
    password: "",
    EmployeeCode: "",
    NationalIDNumber: "",
    role: "employee",
    Department: "",
    JobTitle: ""
  });

  useEffect(() => {
    if (editingEmployee) {
      setFormEmployee({
        FullName: editingEmployee.PersonalInformation?.FullName || "",
        email: editingEmployee.Account?.email || "",
        password: "", // Keep password blank for edits
        EmployeeCode: editingEmployee.JobInformation?.EmployeeCode || "",
        NationalIDNumber: editingEmployee.PersonalInformation?.NationalIDNumber || "",
        role: (editingEmployee as any).role || "employee",
        Department: editingEmployee.JobInformation?.Department || "",
        JobTitle: editingEmployee.JobInformation?.JobTitle || ""
      });
    } else {
      setFormEmployee({
        FullName: "",
        email: "",
        password: "",
        EmployeeCode: "",
        NationalIDNumber: "",
        role: "employee",
        Department: "",
        JobTitle: ""
      });
    }
  }, [editingEmployee]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormEmployee(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        FullName: formEmployee.FullName,
        email: formEmployee.email,
        password: formEmployee.password || undefined,
        EmployeeCode: formEmployee.EmployeeCode,
        NationalIDNumber: formEmployee.NationalIDNumber,
        role: formEmployee.role,
        PersonalInformation: {
          FullName: formEmployee.FullName,
          NationalIDNumber: formEmployee.NationalIDNumber
        },
        JobInformation: {
          EmployeeCode: formEmployee.EmployeeCode,
          Department: formEmployee.Department,
          JobTitle: formEmployee.JobTitle,
          role: formEmployee.role
        }
      };

      if (editingEmployee?.id) {
        await axios.put(`${process.env.NEXT_PUBLIC_API}/api/employee/update-employee/${editingEmployee.id}`, payload);
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_API}/api/employee/register-employee`, {
          Account: { email: formEmployee.email, password: formEmployee.password },
          PersonalInformation: payload.PersonalInformation,
          JobInformation: payload.JobInformation
        });
      }
      setShowForm(false);
      fetchEmployees();
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API}/api/employee/delete-employee/${id}`);
      setShowDeleteConfirm(null);
      fetchEmployees();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const filteredEmployees = useMemo(() => {
    let result = localEmployees;
    const search = (filters.search ?? "").trim().toLowerCase();
    if (search) {
      result = result.filter((emp) => {
        const code = `${emp?.JobInformation?.EmployeeCode ?? ""}`.toLowerCase();
        const name = `${emp?.PersonalInformation?.FullName ?? ""}`.toLowerCase();
        return code.includes(search) || name.includes(search);
      });
    }
    if (filters.department) {
      result = result.filter(emp => emp?.JobInformation?.Department === filters.department);
    }
    return result;
  }, [localEmployees, filters]);

  return (
    <div className="p-6" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-black text-gray-900">إدارة الموظفين</h1>
        <button
          onClick={() => { setEditingEmployee(null); setShowForm(true); }}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
        >
          <FaUserPlus />
          إضافة موظف
        </button>
      </div>

      <FilterComponent 
        filters={filters} 
        onFilterChange={(e) => setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }))} 
        onClearFilters={() => setFilters({ search: "", department: "", status: "" })}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filteredCount={filteredEmployees.length}
        totalCount={localEmployees.length}
      />

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {filteredEmployees.map((emp, idx) => (
            <div key={(emp as any).id || idx} className="bg-white rounded-3xl border border-gray-100 p-6 hover:shadow-xl transition-all group relative">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-bold">
                  {emp.PersonalInformation?.FullName?.charAt(0) || "U"}
                </div>
                <div>
                  <h3 className="font-black text-gray-900">{emp.PersonalInformation?.FullName}</h3>
                  <p className="text-sm text-gray-500 font-bold">{emp.JobInformation?.JobTitle} - {emp.JobInformation?.Department}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => { setSelectedEmployee(emp); setActiveTab("personal"); }}
                  className="flex-1 py-2 bg-gray-50 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition-all"
                >
                  التفاصيل
                </button>
                <button
                  onClick={() => { setEditingEmployee(emp); setShowForm(true); }}
                  className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all"
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => setShowDeleteConfirm((emp as any).id)}
                  className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all"
                >
                  <FaTrashAlt />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-3xl border border-gray-100 bg-white">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="p-4 font-black text-gray-900">الموظف</th>
                <th className="p-4 font-black text-gray-900">الكود</th>
                <th className="p-4 font-black text-gray-900">القسم</th>
                <th className="p-4 font-black text-gray-900 text-center">العمليات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEmployees.map((emp, idx) => (
                <tr key={(emp as any).id || idx} className="hover:bg-blue-50/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        {emp.PersonalInformation?.FullName?.charAt(0) || "U"}
                      </div>
                      <span className="font-bold text-gray-900">{emp.PersonalInformation?.FullName}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600 font-bold">{emp.JobInformation?.EmployeeCode}</td>
                  <td className="p-4 text-gray-600 font-bold">{emp.JobInformation?.Department}</td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => { setSelectedEmployee(emp); setActiveTab("personal"); }}
                        className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg font-bold hover:bg-gray-100 transition-all"
                      >
                        تفاصيل
                      </button>
                      <button
                        onClick={() => { setEditingEmployee(emp); setShowForm(true); }}
                        className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm((emp as any).id)}
                        className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selectedEmployee && (
        <EmployeeDetailsModal
          employee={selectedEmployee}
          isOpen={!!selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-gray-900">
                {editingEmployee ? "تعديل بيانات موظف" : "إضافة موظف جديد"}
              </h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <FaTimes size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">الاسم الكامل</label>
                  <input type="text" name="FullName" value={formEmployee.FullName} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">البريد الإلكتروني</label>
                  <input type="email" name="email" value={formEmployee.email} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" required />
                </div>
                {!editingEmployee && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">كلمة المرور</label>
                    <input type="password" name="password" value={formEmployee.password} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" required />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">كود الموظف</label>
                  <input type="text" name="EmployeeCode" value={formEmployee.EmployeeCode} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">الرقم القومي</label>
                  <input type="text" name="NationalIDNumber" value={formEmployee.NationalIDNumber} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">القسم</label>
                  <input type="text" name="Department" value={formEmployee.Department} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">المسمى الوظيفي</label>
                  <input type="text" name="JobTitle" value={formEmployee.JobTitle} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">الصلاحية</label>
                  <select name="role" value={formEmployee.role} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500">
                    <option value="employee">موظف</option>
                    <option value="admin">مدير نظام</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-6 border-t">
                <button type="submit" disabled={isSubmitting} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2">
                  {isSubmitting ? "جاري الحفظ..." : <><FaSave /> حفظ البيانات</>}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center">
            <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaTrashAlt size={32} />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">تأكيد الحذف</h3>
            <p className="text-gray-600 mb-8">هل أنت متأكد من حذف هذا الموظف نهائياً؟ لا يمكن التراجع عن هذا القرار.</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setShowDeleteConfirm(null)} className="py-3.5 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200">تراجع</button>
              <button onClick={() => handleDeleteEmployee(showDeleteConfirm)} className="py-3.5 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 shadow-lg shadow-red-100">نعم، حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
