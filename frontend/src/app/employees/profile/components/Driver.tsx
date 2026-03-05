"use client";
import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import axios from "axios";
import Loading from "@/Loading";
import { FaUser, FaPlus, FaSearch, FaFileAlt, FaSave, FaEdit, FaTrashAlt, FaTimes, FaChevronDown } from "react-icons/fa";

type Company = {
  id: number;
  Name: string;
};

type Driver = {
  id?: number;
  name: string;
  nameEN: string;
  Customercode: string;
  companies?: Company[];
};

export default function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [driver, setDriver] = useState<Driver>({
    name: "",
    nameEN: "",
    Customercode: "",
    companies: [],
  });
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  // Fetch all drivers and companies
  useEffect(() => {
    fetchDrivers();
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API}/api/companies/get-companies`,
      );
      setCompanies(res.data.companies || []);
    } catch (err) {
      console.error("Failed to fetch companies for dropdown:", err);
    }
  };

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API}/api/driver/get-drivers`,
      );
      setDrivers(res.data.drivers || []);
      setError(null);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        console.error("Failed to fetch drivers:", err);
        setError(
          err.response?.data?.message || "حدث خطأ في جلب بيانات السائقين",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Register/update driver
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (!driver.name.trim() || !driver.nameEN.trim() || !driver.Customercode.trim()) {
        setError("يرجى ملء جميع الحقول المطلوبة");
        setIsSubmitting(false);
        return;
      }

      const payload = {
        ...driver,
        companyIds: selectedCompanyIds,
      };

      if (editingId) {
        await axios.put(
          `${process.env.NEXT_PUBLIC_API}/api/driver/update-driver/${editingId}`,
          payload,
        );
        setSuccessMessage("تم تحديث بيانات السائق بنجاح");
      } else {
        await axios.post(
          `${process.env.NEXT_PUBLIC_API}/api/driver/register-driver`,
          payload,
        );
        setSuccessMessage("تم إضافة السائق بنجاح");
      }

      await fetchDrivers();
      resetForm();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        console.error("Failed to save driver:", err);
        setError(err.response?.data?.message || "حدث خطأ في حفظ البيانات");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete driver
  const handleDelete = async (id: number) => {
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API}/api/driver/delete-driver/${id}`,
      );
      setSuccessMessage("تم حذف السائق بنجاح");
      setShowDeleteConfirm(null);
      fetchDrivers();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      setError("حدث خطأ أثناء حذف السائق");
    }
  };

  // Start editing
  const startEdit = (drv: Driver) => {
    setDriver({
      name: drv.name,
      nameEN: drv.nameEN,
      Customercode: drv.Customercode,
      companies: drv.companies,
    });
    setSelectedCompanyIds(drv.companies?.map(c => c.id) || []);
    setEditingId(drv.id || null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset form
  const resetForm = () => {
    setDriver({
      name: "",
      nameEN: "",
      Customercode: "",
      companies: [],
    });
    setSelectedCompanyIds([]);
    setShowForm(false);
    setEditingId(null);
    setError(null);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDriver((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCompanySelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const options = Array.from(e.target.selectedOptions);
    const values = options.map(option => parseInt(option.value));
    setSelectedCompanyIds(values);
  };

  const toggleCompany = (companyId: number) => {
    setSelectedCompanyIds(prev =>
      prev.includes(companyId)
        ? prev.filter(id => id !== companyId)
        : [...prev, companyId]
    );
  };

  // Filter drivers by search term
  const filteredDrivers = drivers.filter((driver) => {
    const name = driver.name || "";
    const nameEN = driver.nameEN || "";
    const customerCode = driver.Customercode || "";
    return (
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      nameEN.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customerCode.toString().includes(searchTerm)
    );
  });

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FaUser className="w-8 h-8 text-blue-600" />
            إدارة السائقين
          </h1>
          <p className="text-gray-600 mt-2">
            قم بإدارة وتنظيم بيانات السائقين المسجلين في النظام
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            {successMessage}
          </div>
        )}

        {/* Form Card */}
        <div
          className={`bg-white rounded-xl shadow-sm border ${showForm ? "mb-6" : "mb-8"}`}
        >
          <div className="p-6">
            <div className="mb-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">
                {editingId ? "تعديل بيانات السائق" : "إضافة سائق جديد"}
              </h3>
              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FaPlus className="w-4 h-4" />
                  إضافة سائق
                </button>
              )}
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Driver Name (Arabic) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      اسم السائق بالعربي *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={driver.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      placeholder="أدخل اسم السائق بالعربي"
                      required
                    />
                  </div>

                  {/* Driver Name (English) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      اسم السائق بالإنجليزية *
                    </label>
                    <input
                      type="text"
                      name="nameEN"
                      value={driver.nameEN}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      placeholder="أدخل اسم السائق بالإنجليزية"
                      required
                    />
                  </div>

                  {/* Customer Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      كود العميل *
                    </label>
                    <input
                      type="text"
                      name="Customercode"
                      value={driver.Customercode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      placeholder="أدخل كود العميل"
                      required
                    />
                  </div>

                  {/* اختيار الشركات */}
                  <div className="md:col-span-2 relative">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      الشركات التابع لها (اختياري)
                    </label>
                    
                    {/* الحقل الظاهري (Select Box) */}
                    <div 
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="min-h-[52px] w-full px-4 py-2 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition cursor-pointer bg-white flex flex-wrap gap-2 items-center"
                    >
                      {selectedCompanyIds.length === 0 ? (
                        <span className="text-gray-400">اختر الشركات...</span>
                      ) : (
                        selectedCompanyIds.map(id => {
                          const comp = companies.find(c => c.id === id);
                          return (
                            <span 
                              key={id} 
                              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-bold border border-blue-100 group"
                            >
                              {comp?.Name}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCompany(id);
                                }}
                                className="hover:text-red-500 transition-colors"
                              >
                                <FaTimes size={12} />
                              </button>
                            </span>
                          );
                        })
                      )}
                      <div className="mr-auto text-gray-400">
                        <FaChevronDown className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`} />
                      </div>
                    </div>

                    {/* قائمة الخيارات المنسدلة */}
                    {isDropdownOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setIsDropdownOpen(false)} 
                        />
                        <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                          {companies.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">لا توجد شركات مسجلة</div>
                          ) : (
                            <div className="p-2 space-y-1">
                              {companies.map((company) => {
                                const isSelected = selectedCompanyIds.includes(company.id);
                                return (
                                  <div
                                    key={company.id}
                                    onClick={() => toggleCompany(company.id)}
                                    className={`flex items-center justify-between px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                                      isSelected 
                                        ? "bg-blue-50 text-blue-700 font-bold" 
                                        : "hover:bg-gray-50 text-gray-700"
                                    }`}
                                  >
                                    <span>{company.Name}</span>
                                    {isSelected && (
                                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        جاري الحفظ...
                      </>
                    ) : (
                      <>
                        <FaSave className="w-4 h-4" />
                        حفظ
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Drivers List Card */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6">
            {/* Search and Stats */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  قائمة السائقين
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                  إجمالي السائقين: {drivers.length}
                </p>
              </div>

              <div className="relative w-full md:w-auto">
                <FaSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ابحث باسم السائق أو كود العميل..."
                  className="w-full md:w-80 py-3 pr-10 pl-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Drivers Table */}
            {filteredDrivers.length === 0 ? (
              <div className="text-center py-12">
                <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchTerm
                    ? "لا توجد نتائج للبحث"
                    : "لا يوجد سائقون مسجلون بعد"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                        #
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                        اسم السائق (عربي)
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                        اسم السائق (إنجليزي)
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                        كود العميل
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                        الشركات
                      </th>
                      <th className="py-3 px-4 text-center text-sm font-semibold text-gray-900">
                        العمليات
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredDrivers.map((driver, index) => (
                      <tr key={driver.id || index} className="hover:bg-gray-50">
                        <td className="py-4 px-4 text-sm text-gray-600">
                          {index + 1}
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-medium text-gray-900">
                            {driver.name}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-medium text-gray-900">
                            {driver.nameEN}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-medium text-gray-900">
                            {driver.Customercode}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1">
                            {driver.companies?.map((company) => (
                              <span key={company.id} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs">
                                {company.Name}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => startEdit(driver)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="تعديل"
                            >
                              <FaEdit size={18} />
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(driver.id || null)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="حذف"
                            >
                              <FaTrashAlt size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="mt-8 text-sm text-gray-500">
          <p>• جميع الحقول مطلوبة وملزمة</p>
          <p>• كود العميل يجب أن يكون فريداً ولا يتكرر</p>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaTrashAlt size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">تأكيد الحذف</h3>
              <p className="text-gray-600 mb-6">هل أنت متأكد من رغبتك في حذف هذا السائق؟ لا يمكن التراجع عن هذا الإجراء.</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => handleDelete(showDeleteConfirm)}
                  className="px-4 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-lg shadow-red-100"
                >
                  حذف نهائي
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
