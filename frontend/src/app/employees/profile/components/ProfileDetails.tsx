import { FaUser, FaIdCard, FaCalendar, FaEnvelope, FaBriefcase, FaPhone, FaMapMarkerAlt, FaGraduationCap } from "react-icons/fa";

type Employee = {
  FullName: string;
  EmployeeCode: number;
  AnnualLeave?: number;
  email: string;
  role: string;
  PersonalInformation?: string; // It's stored as JSON string in DB but parsed by axios if handled correctly, or remains string
  JobInformation?: string;
};

export default function ProfileDetails({ employee }: { employee: any }) {
  // Parse JSON if needed
  const personalInfo = typeof employee.PersonalInformation === 'string' 
    ? JSON.parse(employee.PersonalInformation) 
    : employee.PersonalInformation;
    
  const jobInfo = typeof employee.JobInformation === 'string'
    ? JSON.parse(employee.JobInformation)
    : employee.JobInformation;

  return (
    <div className="w-full" dir="rtl">
      {/* Header Profile Section */}
      <div className="relative h-32 bg-linear-to-r from-blue-600 to-indigo-700">
        <div className="absolute -bottom-12 right-8 flex items-end gap-6">
          <div className="w-24 h-24 rounded-3xl bg-white p-1.5 shadow-xl">
            <div className="w-full h-full rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl">
              <FaUser />
            </div>
          </div>
          <div className="mb-2">
            <h2 className="text-2xl font-black text-white drop-shadow-md">
              {employee.FullName}
            </h2>
            <p className="text-blue-100 font-medium opacity-90">
              {jobInfo?.JobTitle || (employee.role === 'admin' ? 'مدير النظام' : 'موظف')}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-20 p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info Cards */}
          <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <FaIdCard size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-0.5">كود الموظف</p>
              <p className="text-lg font-black text-gray-900">{employee.EmployeeCode}</p>
            </div>
          </div>

          <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <FaCalendar size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-0.5">رصيد الإجازات</p>
              <p className="text-lg font-black text-gray-900">{employee.AnnualLeave ?? 0} يوم</p>
            </div>
          </div>

          <div className="bg-indigo-50/50 rounded-2xl p-6 border border-indigo-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <FaEnvelope size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-0.5">البريد الإلكتروني</p>
              <p className="text-lg font-black text-gray-900 truncate max-w-[180px]">{employee.email}</p>
            </div>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2 mb-4">
              <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
              المعلومات الشخصية
            </h3>
            <div className="bg-white rounded-2xl border border-gray-100 p-2 space-y-1">
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaIdCard className="text-blue-500" />
                  <span className="font-bold">الرقم القومي</span>
                </div>
                <span className="font-black text-gray-900">{personalInfo?.NationalIDNumber || 'غير متوفر'}</span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaCalendar className="text-blue-500" />
                  <span className="font-bold">تاريخ الميلاد</span>
                </div>
                <span className="font-black text-gray-900">{personalInfo?.DateOfBirth || 'غير متوفر'}</span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaMapMarkerAlt className="text-blue-500" />
                  <span className="font-bold">العنوان</span>
                </div>
                <span className="font-black text-gray-900 text-left">{employee.Address ? (typeof employee.Address === 'string' ? JSON.parse(employee.Address).City : employee.Address.City) : 'غير متوفر'}</span>
              </div>
            </div>
          </div>

          {/* Job Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2 mb-4">
              <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
              المعلومات الوظيفية
            </h3>
            <div className="bg-white rounded-2xl border border-gray-100 p-2 space-y-1">
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaBriefcase className="text-indigo-500" />
                  <span className="font-bold">القسم</span>
                </div>
                <span className="font-black text-gray-900">{jobInfo?.Department || 'غير متوفر'}</span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaCalendar className="text-indigo-500" />
                  <span className="font-bold">تاريخ التعيين</span>
                </div>
                <span className="font-black text-gray-900">{jobInfo?.DateOfJoining || 'غير متوفر'}</span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 text-gray-600">
                  <FaGraduationCap className="text-indigo-500" />
                  <span className="font-bold">المؤهل الدراسي</span>
                </div>
                <span className="font-black text-gray-900">{employee.EducationalQualifications ? (typeof employee.EducationalQualifications === 'string' ? JSON.parse(employee.EducationalQualifications).Degree : employee.EducationalQualifications.Degree) : 'غير متوفر'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

