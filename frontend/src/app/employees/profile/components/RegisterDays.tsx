// app/(or pages)/companies/page.tsx  أو أي مسار تستخدمه
"use client";

import axios from "axios";
import { useState, useMemo, useEffect } from "react";
import {
  FaBuilding,
  FaChevronDown,
  FaToggleOn,
  FaToggleOff,
  FaPlus,
  FaUserPlus,
  FaTimes,
  FaSave,
  FaCheckCircle,
  FaExclamationCircle,
  FaInfoCircle,
  FaCloudUploadAlt,
  FaTrash,
  FaRegStickyNote,
} from "react-icons/fa";

// ... existing types ...

interface RegisteredDriver {
  id: number;
  name: string;
  nameEN: string;
  Customercode: string;
}

// تعريف الواجهات (Types)
interface Action {
  type: "extra" | "deduction" | "advance" | "cover";
  reason?: string;
  amount: number;
}

interface DayData {
  checkin: boolean;
  checkout: boolean;
  actions: Action[];
  note: string;
}

interface Driver {
  id: number;
  driverId?: number;
  name: string;
  line: string;
  daysData: DayData[];
}

interface Company {
  id: string;
  Name: string;
  NameEN?: string;
  isActive: boolean;
  lines?: any[];
}

type PopupData =
  | null
  | { driverIndex: number; dayIndex: number; type: "note"; noteText: string }
  | {
      driverIndex: number;
      dayIndex: number;
      type: "extra" | "deduction" | "advance" | "cover";
      reason?: string;
      amount?: string;
    };

// دوال مساعدة
const calculateDayValue = (day: DayData): number => {
  let total = 0;
  if (day.checkin) total += 0.5;
  if (day.checkout) total += 0.5;
  return total;
};

const calculateDriverTotals = (daysData: DayData[]) => {
  let totalDays = 0;
  let totalMoney = 0;
  daysData.forEach((day) => {
    totalDays += calculateDayValue(day);
    day.actions.forEach((a) => {
      if (a.type === "extra") totalMoney += a.amount;
      if (a.type === "deduction") totalMoney -= a.amount;
      if (a.type === "advance") totalMoney -= a.amount;
      if (a.type === "cover") totalMoney += a.amount;
    });
  });
  return { totalDays: totalDays.toFixed(1), totalMoney };
};

const getActionStyle = (type: Action["type"]): string => {
  switch (type) {
    case "extra":
      return "bg-green-100 text-green-800";
    case "deduction":
      return "bg-red-100 text-red-800";
    case "advance":
      return "bg-orange-100 text-orange-800";
    case "cover":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getActionIcon = (type: Action["type"]): string => {
  switch (type) {
    case "extra":
      return "🟢";
    case "deduction":
      return "🔴";
    case "advance":
      return "🟠";
    case "cover":
      return "🔵";
    default:
      return "⚪";
  }
};

// ... existing helper functions ...

function AddDriverModal({ 
  isOpen, 
  onClose, 
  onSuccess,
  companies = []
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSuccess: () => void;
  companies?: Company[];
}) {
  const [name, setName] = useState("");
  const [nameEN, setNameEN] = useState("");
  const [Customercode, setCustomercode] = useState("");
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<number[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const toggleCompany = (companyId: number) => {
    setSelectedCompanyIds(prev =>
      prev.includes(companyId)
        ? prev.filter(id => id !== companyId)
        : [...prev, companyId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API}/api/driver/register-driver`, {
        name,
        nameEN,
        Customercode,
        companyIds: selectedCompanyIds,
      });
      onSuccess();
      onClose();
      setName("");
      setNameEN("");
      setCustomercode("");
      setSelectedCompanyIds([]);
    } catch (err: any) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إضافة السائق");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-200 overflow-visible">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-black text-gray-900">إضافة سائق جديد</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <FaTimes size={20} className="text-gray-500" />
          </button>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">الاسم بالعربي *</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">الاسم بالإنجليزي *</label>
            <input 
              type="text" 
              value={nameEN} 
              onChange={(e) => setNameEN(e.target.value)} 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">كود العميل *</label>
            <input 
              type="text" 
              value={Customercode} 
              onChange={(e) => setCustomercode(e.target.value)} 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" 
              required 
            />
          </div>

          <div className="relative">
            <label className="block text-sm font-bold text-gray-700 mb-1">الشركات التابع لها (اختياري)</label>
            <div 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="min-h-[52px] w-full px-4 py-2 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-blue-500 transition cursor-pointer bg-white flex flex-wrap gap-2 items-center"
            >
              {selectedCompanyIds.length === 0 ? (
                <span className="text-gray-400 text-sm">اختر الشركات...</span>
              ) : (
                selectedCompanyIds.map(id => {
                  const comp = companies.find(c => Number(c.id) === id);
                  return (
                    <span 
                      key={id} 
                      className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100"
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
                        <FaTimes size={10} />
                      </button>
                    </span>
                  );
                })
              )}
              <div className="mr-auto text-gray-400">
                <FaChevronDown size={14} className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`} />
              </div>
            </div>

            {isDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-48 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-2 space-y-1">
                    {companies.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">لا توجد شركات مسجلة</div>
                    ) : (
                      companies.map((company) => {
                        const isSelected = selectedCompanyIds.includes(Number(company.id));
                        return (
                          <div
                            key={company.id}
                            onClick={() => toggleCompany(Number(company.id))}
                            className={`flex items-center justify-between px-4 py-2.5 rounded-lg cursor-pointer transition-colors text-sm ${
                              isSelected ? "bg-blue-50 text-blue-700 font-bold" : "hover:bg-gray-50 text-gray-700"
                            }`}
                          >
                            <span>{company.Name}</span>
                            {isSelected && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              type="submit" 
              disabled={isSubmitting} 
              className="flex-1 py-3.5 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
            >
              {isSubmitting ? "جاري الحفظ..." : <><FaSave /> حفظ السائق</>}
            </button>
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 py-3.5 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===== CompanyRegister component =====
function CompanyRegister({
  companyId,
  companyName,
  month,
  disabled = false,
  registeredDrivers = [],
  onRefreshDrivers,
  initialLines = [],
  allCompanies = [],
}: {
  companyId: string;
  companyName: string;
  month: number;
  disabled?: boolean;
  registeredDrivers?: RegisteredDriver[];
  onRefreshDrivers: () => void;
  initialLines?: any[];
  allCompanies?: Company[];
}) {
  const [viewMonth, setViewMonth] = useState(month);
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();

  const weekDays = [
    "الأحد",
    "الاثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string>("");
  const [newDriverLine, setNewDriverLine] = useState("");
  const [popup, setPopup] = useState<PopupData>(null);
  const [showAddDriverModal, setShowAddDriverModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  
  // حفظ الخطوط المستخدمة مسبقاً
  const [availableLines, setAvailableLines] = useState<string[]>([]);
  const [activeDriverIndex, setActiveDriverIndex] = useState<number | null>(null);

  // إظهار التنبيهات وإخفاؤها
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // جلب البيانات المسجلة مسبقاً عند التحميل
  useEffect(() => {
    const fetchSavedRegistration = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API}/api/registration/get-registration`, {
          params: { companyId, month: viewMonth, year: viewYear }
        });
        if (res.data.drivers) {
          setDrivers(res.data.drivers);
          setLastSaved(new Date());
          if (res.data.drivers.length > 0) setActiveDriverIndex(0);
        }
      } catch (err) {
        console.error("Failed to fetch saved registration:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSavedRegistration();
  }, [companyId, viewMonth, viewYear]);

  // خاصية الحفظ التلقائي (Auto-save)
  useEffect(() => {
    if (drivers.length === 0 || disabled) return;

    const timer = setTimeout(() => {
      saveToDatabase(true); // الحفظ بصمت (بدون تنبيهات)
    }, 3000); // حفظ بعد 3 ثوانٍ من آخر تعديل

    return () => clearTimeout(timer);
  }, [drivers]);

  useEffect(() => {
    // استخراج الخطوط الفريدة من السائقين الحاليين والخطوط القادمة من السيرفر
    const currentLines = drivers.map(d => d.line).filter(Boolean);
    const serverLines = initialLines.map(l => l.Name).filter(Boolean);
    setAvailableLines(prev => Array.from(new Set([...prev, ...currentLines, ...serverLines])));
  }, [drivers, initialLines]);

  const createDefaultDaysData = (): DayData[] =>
    Array.from({ length: daysInMonth }, () => ({
      checkin: false,
      checkout: false,
      actions: [],
      note: "",
    }));

  const addDriver = () => {
    if (disabled) return;
    const regDriver = registeredDrivers.find(d => String(d.id) === selectedDriverId);
    if (!regDriver || !newDriverLine.trim()) return;
    
    const newDriver: Driver = {
      id: Date.now() + Math.random(),
      driverId: regDriver.id, // Store the actual driver ID
      name: regDriver.name,
      line: newDriverLine,
      daysData: createDefaultDaysData(),
    };
    setDrivers((prev) => {
      const next = [...prev, newDriver];
      setActiveDriverIndex(next.length - 1);
      return next;
    });
    setSelectedDriverId("");
    setNewDriverLine("");
    
    // إضافة الخط للقائمة المتاحة إذا لم يكن موجوداً
    if (!availableLines.includes(newDriverLine)) {
      setAvailableLines(prev => [...prev, newDriverLine]);
    }
  };

  const saveToDatabase = async (isSilent = false) => {
    try {
      setIsSaving(true);
      await axios.post(`${process.env.NEXT_PUBLIC_API}/api/registration/save-registration`, {
        companyId,
        month: viewMonth,
        year: viewYear,
        drivers
      });
      setLastSaved(new Date());
      if (!isSilent) showToast("تم حفظ البيانات بنجاح", "success");
    } catch (err) {
      console.error("Save error:", err);
      if (!isSilent) showToast("حدث خطأ أثناء حفظ البيانات", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCheck = (
    driverIndex: number,
    dayIndex: number,
    type: "checkin" | "checkout",
  ) => {
    if (disabled) return;
    setDrivers((prev) =>
      prev.map((driver, idx) =>
        idx !== driverIndex
          ? driver
          : {
              ...driver,
              daysData: driver.daysData.map((day, dIdx) =>
                dIdx !== dayIndex ? day : { ...day, [type]: !day[type] },
              ),
            },
      ),
    );
  };

  const openPopup = (
    driverIndex: number,
    dayIndex: number,
    type: "extra" | "deduction" | "advance" | "cover" | "note",
  ) => {
    if (disabled) return;
    if (type === "note") {
      setPopup({
        driverIndex,
        dayIndex,
        type: "note",
        noteText: drivers[driverIndex]?.daysData[dayIndex]?.note || "",
      });
      return;
    }

    setPopup({
      driverIndex,
      dayIndex,
      type,
      reason: type === "cover" ? "تغطية للمكتب" : "",
      amount: "",
    });
  };

  const saveAction = () => {
    if (disabled) return;
    if (!popup || popup.type === "note") return;
    setDrivers((prev) =>
      prev.map((driver, idx) =>
        idx !== popup.driverIndex
          ? driver
          : {
              ...driver,
              daysData: driver.daysData.map((day, dIdx) =>
                dIdx !== popup.dayIndex
                  ? day
                  : {
                      ...day,
                      actions: [
                        ...day.actions,
                        {
                          type: popup.type,
                          reason: popup.reason,
                          amount: Number(popup.amount) || 0,
                        },
                      ],
                    },
              ),
            },
      ),
    );
    setPopup(null);
  };

  const saveNote = () => {
    if (disabled) return;
    if (!popup || popup.type !== "note") return;
    setDrivers((prev) =>
      prev.map((driver, idx) =>
        idx !== popup.driverIndex
          ? driver
          : {
              ...driver,
              daysData: driver.daysData.map((day, dIdx) =>
                dIdx !== popup.dayIndex
                  ? day
                  : { ...day, note: popup.noteText || "" },
              ),
            },
      ),
    );
    setPopup(null);
  };

  const grandTotals = useMemo(() => {
    let totalDays = 0;
    let totalMoney = 0;
    drivers.forEach((driver) => {
      const driverTotals = calculateDriverTotals(driver.daysData);
      totalDays += parseFloat(driverTotals.totalDays);
      totalMoney += driverTotals.totalMoney;
    });
    return { totalDays: totalDays.toFixed(1), totalMoney };
  }, [drivers]);

  const removeDriver = (driverId: number) => {
    if (disabled) return;
    setDrivers((prev) => {
      const idx = prev.findIndex(d => d.id === driverId);
      const next = prev.filter((d) => d.id !== driverId);
      if (next.length === 0) {
        setActiveDriverIndex(null);
      } else if (activeDriverIndex !== null) {
        const newIndex = Math.max(0, Math.min(activeDriverIndex, next.length - 1, idx));
        setActiveDriverIndex(newIndex);
      }
      return next;
    });
  };

  return (
    <div className="p-6 font-sans bg-white rounded-3xl" dir="rtl">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-[300] flex items-center gap-2 px-6 py-3 rounded-2xl shadow-2xl animate-in slide-in-from-top-4 duration-300 ${
          toast.type === "success" ? "bg-emerald-500 text-white" : 
          toast.type === "error" ? "bg-rose-500 text-white" : "bg-blue-500 text-white"
        }`}>
          {toast.type === "success" ? <FaCheckCircle /> : toast.type === "error" ? <FaExclamationCircle /> : <FaInfoCircle />}
          <span className="font-bold">{toast.message}</span>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            {companyName}
            <span className="text-blue-600 bg-blue-50 px-3 py-1 rounded-xl text-sm font-bold">شهر {viewMonth} - {viewYear}</span>
          </h3>
          {lastSaved && (
            <p className="text-xs text-gray-400 mt-1 font-medium">
              آخر حفظ: {lastSaved.toLocaleTimeString("ar-EG")}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMonth(m => (m === 1 ? 12 : m - 1))}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 font-bold"
            disabled={disabled}
            title="الشهر السابق"
          >
            ◀
          </button>
          <select
            value={viewMonth}
            onChange={(e) => setViewMonth(parseInt(e.target.value))}
            className="h-10 px-3 bg-white border border-gray-200 rounded-xl text-sm font-bold"
            disabled={disabled}
            title="اختيار الشهر"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                شهر {m}
              </option>
            ))}
          </select>
          <select
            value={viewYear}
            onChange={(e) => setViewYear(parseInt(e.target.value))}
            className="h-10 px-3 bg-white border border-gray-200 rounded-xl text-sm font-bold"
            disabled={disabled}
            title="اختيار السنة"
          >
            {Array.from({ length: 6 }, (_, i) => viewYear - 3 + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={() => setViewMonth(m => (m === 12 ? 1 : m + 1))}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 font-bold"
            disabled={disabled}
            title="الشهر التالي"
          >
            ▶
          </button>
        </div>
        {disabled && (
          <span className="bg-gray-100 text-gray-500 px-4 py-1.5 rounded-xl text-sm font-bold border border-gray-200">
            عرض فقط
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
          <p className="text-blue-600 text-xs font-black mb-1 uppercase tracking-wider">إجمالي الأيام</p>
          <p className="text-2xl font-black text-blue-900">{grandTotals.totalDays}</p>
        </div>
        <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
          <p className="text-emerald-600 text-xs font-black mb-1 uppercase tracking-wider">صافي المبلغ</p>
          <p className="text-2xl font-black text-emerald-900">{grandTotals.totalMoney.toLocaleString()} <span className="text-sm">ج</span></p>
        </div>
        {!disabled && (
          <div className="flex items-center">
            <button
              onClick={() => saveToDatabase()}
              disabled={isSaving}
              className={`w-full flex items-center justify-center gap-3 h-full px-6 py-4 rounded-2xl text-white font-black transition-all shadow-lg hover:shadow-xl active:scale-95 ${
                isSaving ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isSaving ? (
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <FaCloudUploadAlt className="text-xl" />
              )}
              {isSaving ? "جاري الحفظ..." : "حفظ يدوي"}
            </button>
          </div>
        )}
      </div>

      <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 mb-8">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[240px]">
            <label className="block text-sm font-black text-gray-700 mb-2">اختر السائق</label>
            <div className="flex gap-2">
              <select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                disabled={disabled}
                className="flex-1 h-12 px-4 bg-white border border-gray-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50"
              >
                <option value="">اختر سائقاً من القائمة...</option>
                {registeredDrivers.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.Customercode})</option>
                ))}
              </select>
              <button
                onClick={() => setShowAddDriverModal(true)}
                disabled={disabled}
                className="w-12 h-12 flex items-center justify-center bg-white text-blue-600 border border-gray-200 rounded-xl hover:bg-blue-50 transition-all shadow-sm"
              >
                <FaUserPlus size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 min-w-[240px]">
            <label className="block text-sm font-black text-gray-700 mb-2">اسم الخط</label>
            <input
              type="text"
              list={`lines-list-${companyName}`}
              placeholder="اكتب اسم الخط هنا..."
              value={newDriverLine}
              onChange={(e) => setNewDriverLine(e.target.value)}
              disabled={disabled}
              className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50"
            />
            <datalist id={`lines-list-${companyName}`}>
              {availableLines.map((line, idx) => (
                <option key={idx} value={line} />
              ))}
            </datalist>
          </div>

          <button
            onClick={addDriver}
            disabled={disabled || !selectedDriverId || !newDriverLine.trim()}
            className="px-8 h-12 bg-gray-900 text-white rounded-xl font-black text-sm shadow-lg hover:bg-black transition-all disabled:opacity-30 flex items-center gap-2"
          >
            <FaPlus /> إضافة للجدول
          </button>
        </div>
      </div>

      <AddDriverModal 
        isOpen={showAddDriverModal} 
        onClose={() => setShowAddDriverModal(false)} 
        onSuccess={onRefreshDrivers} 
        companies={allCompanies}
      />

      {/* تبويبات السائقين */}
      {drivers.length > 0 && (
        <div className="mb-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {drivers.map((d, i) => {
              const active = i === activeDriverIndex;
              return (
                <button
                  key={d.id}
                  onClick={() => setActiveDriverIndex(i)}
                  className={`flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-2xl border transition-all ${
                    active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                  title={`${d.name} - ${d.line}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-black text-xs">{d.name.charAt(0)}</span>
                  <span className="font-bold">{d.name}</span>
                  <span className={`text-xs ${active ? "text-white/80" : "text-gray-500"}`}>{d.line}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-gray-100 shadow-xl shadow-blue-900/5 bg-white relative">
        <table className="w-full border-collapse min-w-[1600px] text-right">
          <thead className="sticky top-0 z-20 bg-white/70 backdrop-blur-md">
            <tr>
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const date = new Date(viewYear, viewMonth - 1, day);
                const dayName = weekDays[date.getDay()];
                const isWeekend = date.getDay() === 5; // الجمعة
                return (
                  <th key={i} className={`p-3 text-center border-l border-gray-100 min-w-[120px] ${isWeekend ? "bg-rose-50/50 text-rose-600" : "bg-gray-50/50 text-gray-600"}`}>
                    <div className="text-sm font-bold">{day}</div>
                    <div className="text-[10px] font-bold uppercase tracking-widest">{dayName}</div>
                  </th>
                );
              })}
              
              <th className="p-4 bg-gray-50/50 font-bold text-gray-500 text-xs min-w-[150px] text-center">الإجمالي</th>
              <th className="p-4 bg-gray-50/50 font-bold text-gray-500 text-xs w-20 text-center">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(activeDriverIndex !== null ? [drivers[activeDriverIndex]] : []).map((driver, driverIndexLocal) => {
              const driverIndex = activeDriverIndex as number;
              const driverTotals = calculateDriverTotals(driver.daysData);
              return (
                <tr key={driver.id} className="group hover:bg-blue-50/30 transition-colors duration-150">
                  {driver.daysData.map((day, dayIndex) => (
                    <td key={dayIndex} className="p-3 border-l border-gray-100 align-top">
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-1">
                          <button
                            onClick={() => toggleCheck(driverIndex, dayIndex, "checkin")}
                            disabled={disabled}
                            className={`flex-1 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                              day.checkin ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                            }`}
                          >
                            ذهاب
                          </button>
                          <button
                            onClick={() => toggleCheck(driverIndex, dayIndex, "checkout")}
                            disabled={disabled}
                            className={`flex-1 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                              day.checkout ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                            }`}
                          >
                            عودة
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-1">
                          <button onClick={() => openPopup(driverIndex, dayIndex, "extra")} disabled={disabled} className="text-[9px] font-bold py-1 px-1 bg-white border border-gray-100 rounded-md hover:border-blue-300 hover:text-blue-600 transition-all">إضافي</button>
                          <button onClick={() => openPopup(driverIndex, dayIndex, "deduction")} disabled={disabled} className="text-[9px] font-bold py-1 px-1 bg-white border border-gray-100 rounded-md hover:border-rose-300 hover:text-rose-600 transition-all">خصم</button>
                          <button onClick={() => openPopup(driverIndex, dayIndex, "advance")} disabled={disabled} className="text-[9px] font-bold py-1 px-1 bg-white border border-gray-100 rounded-md hover:border-amber-300 hover:text-amber-600 transition-all">سلفة</button>
                          <button onClick={() => openPopup(driverIndex, dayIndex, "cover")} disabled={disabled} className="text-[9px] font-bold py-1 px-1 bg-white border border-gray-100 rounded-md hover:border-indigo-300 hover:text-indigo-600 transition-all">تغطية</button>
                        </div>

                        <button onClick={() => openPopup(driverIndex, dayIndex, "note")} disabled={disabled} className={`text-[9px] font-bold py-1 px-2 rounded-md flex items-center justify-center gap-1 transition-all ${day.note ? "bg-amber-100 text-amber-700" : "bg-gray-50 text-gray-400 hover:bg-gray-100"}`}>
                          <FaRegStickyNote size={10} /> ملاحظة
                        </button>

                        {day.actions.length > 0 && (
                          <div className="space-y-1 mt-1">
                            {day.actions.map((a, i) => (
                              <div key={i} className={`text-[9px] px-2 py-1 rounded-md font-bold flex items-center justify-between ${getActionStyle(a.type)}`}>
                                <span>{getActionIcon(a.type)} {a.amount}ج</span>
                                <span className="opacity-60 text-[8px] truncate max-w-[40px]">{a.reason}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {day.note && (
                          <div className="text-[9px] p-1.5 bg-amber-50 text-amber-800 rounded-md border border-amber-100 font-medium italic">
                            {day.note}
                          </div>
                        )}

                        <div className="mt-auto pt-2 border-t border-gray-50 flex justify-between items-center">
                          <span className="text-[10px] font-black text-gray-900">{calculateDayValue(day)}</span>
                          <span className="text-[8px] text-gray-400 font-bold">يوم</span>
                        </div>
                      </div>
                    </td>
                  ))}

                  <td className="p-4 bg-gray-50/50">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase">الأيام</span>
                        <span className="text-sm font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">{driverTotals.totalDays}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase">الصافي</span>
                        <span className="text-sm font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">{driverTotals.totalMoney}ج</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 text-center">
                    <button
                      onClick={() => removeDriver(driver.id)}
                      disabled={disabled}
                      className="p-3 text-gray-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all disabled:opacity-0"
                    >
                      <FaTrash size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-50/50 font-bold text-gray-700">
            <tr>
              {Array.from({ length: daysInMonth }, (_, i) => (
                <td key={i} className="p-3 border-l border-gray-100"></td>
              ))}
              <td className="p-6">
                <div className="space-y-1 text-center">
                  <div className="text-xs text-blue-500 font-bold uppercase tracking-widest">إجمالي الأيام</div>
                  <div className="text-lg font-black">{grandTotals.totalDays}</div>
                  <div className="text-xs text-emerald-500 font-bold uppercase tracking-widest mt-2">إجمالي الصافي</div>
                  <div className="text-lg font-black">{grandTotals.totalMoney.toLocaleString()} ج</div>
                </div>
              </td>
              <td className="p-6"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Popups Modernized */}
      {!disabled && popup && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md flex justify-center items-center z-[400] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className={`p-6 text-white ${popup.type === 'note' ? 'bg-amber-500' : 'bg-blue-600'}`}>
              <div className="flex justify-between items-center">
                <h4 className="text-xl font-black flex items-center gap-2">
                  {popup.type === 'note' ? <FaRegStickyNote /> : <FaPlus />}
                  {popup.type === 'note' ? 'إضافة ملاحظة' : 'إضافة عملية'}
                </h4>
                <button onClick={() => setPopup(null)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                  <FaTimes />
                </button>
              </div>
              <p className="text-white/80 text-xs font-bold mt-1">للسائق: {drivers[popup.driverIndex].name} - يوم: {popup.dayIndex + 1}</p>
            </div>
            
            <div className="p-8 space-y-4">
              {popup.type === "note" ? (
                <textarea
                  autoFocus
                  placeholder="اكتب ملاحظتك هنا بكل تفصيل..."
                  value={popup.noteText}
                  onChange={(e) => setPopup({ ...popup, noteText: e.target.value })}
                  className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold min-h-[120px] focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                />
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">السبب أو الوصف</label>
                    <input
                      autoFocus
                      placeholder="لماذا تمت هذه العملية؟"
                      value={popup.reason}
                      disabled={popup.type === "cover"}
                      onChange={(e) => setPopup({ ...popup, reason: e.target.value })}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">المبلغ بالجنيه</label>
                    <input
                      placeholder="0.00"
                      type="number"
                      value={popup.amount}
                      onChange={(e) => setPopup({ ...popup, amount: e.target.value })}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-black text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </>
              )}
              
              <div className="flex gap-3 pt-4">
                <button
                  onClick={popup.type === 'note' ? saveNote : saveAction}
                  className={`flex-1 py-4 rounded-2xl text-white font-black shadow-lg transition-all active:scale-95 ${
                    popup.type === 'note' ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
                  }`}
                >
                  حفظ البيانات
                </button>
                <button
                  onClick={() => setPopup(null)}
                  className="px-6 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== الصفحة الرئيسية (CompaniesPage) =====
export default function RegisterDays({role}: {role: string}) {
  const API_BASE = process.env.NEXT_PUBLIC_API;
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filterActive, setFilterActive] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [registeredDrivers, setRegisteredDrivers] = useState<RegisteredDriver[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchRegisteredDrivers = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/driver/get-drivers`);
      setRegisteredDrivers(res.data.drivers || []);
    } catch (err) {
      console.error("Failed to fetch drivers:", err);
      setRegisteredDrivers([]);
      setLoadError("تعذر جلب قائمة السائقين: مشكلة اتصال بقاعدة البيانات.");
    }
  };

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const response = await axios.get<{ companies: Company[] }>(
          `${API_BASE}/api/companies/get-companies`,
        );
        setCompanies(response.data.companies || []);
        setLoadError(null);
      } catch (error) {
        console.error("Failed to fetch companies", error);
        setCompanies([]);
        setLoadError("تعذر جلب بيانات الشركات: مشكلة اتصال بقاعدة البيانات.");
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
    fetchRegisteredDrivers();
  }, []);

  const toggleCompanyActive = async (
    companyId: string,
    currentActive: boolean,
  ) => {
    try {
      // نرسل القيمة المطلوبة للسيرفر (نفضّل الاعتماد على response من السيرفر)
      const res = await axios.put(
        `${API_BASE}/api/companies/update-company/${companyId}`,
        {
          isActive: !currentActive,
        },
      );

      // نحدّث الشركة في الـ state اعتماداً على القيمة الجديدة
      setCompanies((prev) =>
        prev.map((c) =>
          c.id === companyId ? { ...c, isActive: !currentActive } : c,
        ),
      );

      console.log("Updated company status to:", !currentActive);
    } catch (error) {
      console.error("فشل تحديث حالة الشركة", error);
    }
  };

  const filteredCompanies = useMemo(() => {
    if (!Array.isArray(companies)) return [];
    return companies.filter((company) => {
      if (!company) return false;
      const matchesSearch =
        (company.Name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.NameEN?.toLowerCase() || "").includes(
          searchTerm.toLowerCase(),
        );
      if (!matchesSearch) return false;
      if (filterActive === "active") return company.isActive === true;
      if (filterActive === "inactive") return company.isActive === false;
      return true;
    });
  }, [companies, filterActive, searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <FaBuilding className="text-blue-600" />
          سجل حضور الشركات
        </h1>
        {loadError && (
          <div className="mb-4 p-3 rounded-xl border text-sm font-bold bg-amber-50 text-amber-800 border-amber-200">
            {loadError}
          </div>
        )}
        <p className="text-gray-600 mb-6">
          اضغط على اسم الشركة لعرض جدول الحضور والانصراف
        </p>

        <div className="mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="font-medium text-gray-700">الشهر:</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="border border-gray-300 rounded-lg px-4 py-2 bg-white"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  شهر {m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="font-medium text-gray-700">الحالة:</label>
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value as any)}
              className="border border-gray-300 rounded-lg px-4 py-2 bg-white"
            >
              <option value="all">الكل</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="بحث باسم الشركة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-10 text-gray-500">
              جارٍ التحميل...
            </div>
          ) : (
            filteredCompanies.map((company) => (
              <details
                key={company.id}
                className={`bg-white rounded-xl shadow-sm border border-gray-200 open:shadow-lg transition-all ${!company.isActive ? "opacity-50 grayscale" : ""}`}
              >
                <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                  <div className="flex items-center gap-3">
                    <FaBuilding className="text-blue-500" />
                    <div>
                      <span className="font-bold text-gray-800">
                        {company.Name}
                      </span>
                      {company.NameEN && (
                        <span className="text-sm text-gray-500 mr-2">
                          ({company.NameEN})
                        </span>
                      )}
                      <span
                        className={`mr-3 text-xs px-2 py-0.5 rounded ${company.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {company.isActive ? "نشط" : "غير نشط"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {role === "admin" && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleCompanyActive(company.id, company.isActive);
                        }}
                        className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${company.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                      >
                        {company.isActive ? <FaToggleOn /> : <FaToggleOff />}
                        {company.isActive ? "إلغاء التفعيل" : "تفعيل"}
                      </button>
                    )}
                    <FaChevronDown className="text-gray-400 transition-transform duration-200 group-open:rotate-180" />
                  </div>
                </summary>

                <div className="border-t border-gray-100">
                  <CompanyRegister
                    companyId={company.id}
                    companyName={company.Name}
                    month={selectedMonth}
                    disabled={!company.isActive}
                    registeredDrivers={registeredDrivers}
                    onRefreshDrivers={fetchRegisteredDrivers}
                    initialLines={company.lines}
                    allCompanies={companies}
                  />
                </div>
              </details>
            ))
          )}

          {filteredCompanies.length === 0 && !loading && (
            <div className="text-center py-10 text-gray-500">
              لا توجد شركات تطابق معايير البحث
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
