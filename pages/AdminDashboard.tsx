import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Course, Announcement, AttendanceRecord, AttendanceStatus, User, SystemSettings } from '../types';
import { getCourses, saveCourse, deleteCourse, getAnnouncements, saveAnnouncement, deleteAnnouncement, getAttendanceRecords, saveAttendanceRecord, getCategories, saveCategories, getSystemSettings, saveSystemSettings } from '../services/storageService';
import { Plus, Trash2, Edit2, Link as LinkIcon, Megaphone, MapPin, Check, X, UserCheck, Layers, Settings, Image as ImageIcon, Save } from 'lucide-react';
import { MOCK_USERS } from '../constants';

type Tab = 'courses' | 'announcements' | 'attendance' | 'settings';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('courses');
  
  // Courses State
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [currentCourse, setCurrentCourse] = useState<Partial<Course>>({});

  // Announcements State
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isEditingAnnouncement, setIsEditingAnnouncement] = useState(false);
  const [currentAnnouncement, setCurrentAnnouncement] = useState<Partial<Announcement>>({});

  // Attendance State
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedCourseForAttendance, setSelectedCourseForAttendance] = useState<Course | null>(null);

  // System Settings State
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(getSystemSettings());

  useEffect(() => {
    setCourses(getCourses());
    setCategories(getCategories());
    setAnnouncements(getAnnouncements());
    setAttendanceRecords(getAttendanceRecords());
    setSystemSettings(getSystemSettings());
  }, []);

  // --- Category Handlers ---
  const handleAddCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      const updated = [...categories, newCategory];
      setCategories(updated);
      saveCategories(updated);
      setNewCategory('');
    }
  };

  const handleDeleteCategory = (cat: string) => {
    if (confirm(`確定要刪除「${cat}」類別嗎？`)) {
      const updated = categories.filter(c => c !== cat);
      setCategories(updated);
      saveCategories(updated);
    }
  };

  // --- Course Handlers ---
  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const newCourse: Course = {
      id: currentCourse.id || Date.now().toString(),
      title: currentCourse.title!,
      description: currentCourse.description!,
      date: currentCourse.date!,
      startTime: currentCourse.startTime || '09:00',
      location: currentCourse.location!,
      locationLat: Number(currentCourse.locationLat) || undefined,
      locationLng: Number(currentCourse.locationLng) || undefined,
      category: currentCourse.category || categories[0],
      instructor: currentCourse.instructor!,
      imageUrl: currentCourse.imageUrl || `https://picsum.photos/seed/${Date.now()}/800/600`,
      capacity: Number(currentCourse.capacity) || 20,
      enrolledCount: currentCourse.enrolledCount || 0,
      tags: currentCourse.tags || [],
      googleFormUrl: currentCourse.googleFormUrl || ''
    };
    saveCourse(newCourse);
    setCourses(getCourses());
    setIsEditingCourse(false);
    setCurrentCourse({});
  };

  const handleDeleteCourse = (id: string) => {
    if (confirm('確定要刪除這個課程嗎？')) {
      deleteCourse(id);
      setCourses(getCourses());
    }
  };

  // --- Announcement Handlers ---
  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const newAnnouncement: Announcement = {
      id: currentAnnouncement.id || Date.now().toString(),
      title: currentAnnouncement.title!,
      content: currentAnnouncement.content!,
      date: new Date().toISOString().split('T')[0],
      authorName: '社工管理員',
      link: currentAnnouncement.link || ''
    };
    saveAnnouncement(newAnnouncement);
    setAnnouncements(getAnnouncements());
    setIsEditingAnnouncement(false);
    setCurrentAnnouncement({});
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (confirm('確定要刪除此公告嗎？')) {
      deleteAnnouncement(id);
      setAnnouncements(getAnnouncements());
    }
  };

  // --- Attendance Handlers ---
  const openAttendanceModal = (course: Course) => {
    setSelectedCourseForAttendance(course);
    setIsAttendanceModalOpen(true);
  };

  const handleManualAttendance = (studentId: string, status: AttendanceStatus) => {
    if (!selectedCourseForAttendance) return;
    
    // Check if record exists to preserve timestamp if we want, but usually manual overwrite uses current time or original time
    // Here we just upsert
    const existing = attendanceRecords.find(r => r.courseId === selectedCourseForAttendance.id && r.studentId === studentId);
    
    const record: AttendanceRecord = {
      id: existing?.id || Date.now().toString(),
      courseId: selectedCourseForAttendance.id,
      studentId: studentId,
      checkInTime: existing?.checkInTime || new Date().toISOString(),
      status: status,
      isManual: true
    };
    
    saveAttendanceRecord(record);
    setAttendanceRecords(getAttendanceRecords()); // refresh
  };

  // --- System Settings Handlers ---
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSystemSettings(systemSettings);
    alert('系統設定已儲存！');
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">社工管理後台</h1>
           <p className="text-gray-500">管理課程、發布公告與檢視簽到狀況</p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0 bg-white p-1 rounded-lg border border-gray-200 overflow-x-auto no-scrollbar">
           <button onClick={() => setActiveTab('courses')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'courses' ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}>課程管理</button>
           <button onClick={() => setActiveTab('announcements')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'announcements' ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}>公告發布</button>
           <button onClick={() => setActiveTab('attendance')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'attendance' ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}>簽到統計</button>
           <button onClick={() => setActiveTab('settings')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'settings' ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}>系統設定</button>
        </div>
      </div>

      {/* --- COURSES TAB --- */}
      {activeTab === 'courses' && (
        <>
          {/* Categories Management Section */}
          <Card className="mb-6 p-4 bg-gray-50 border-gray-200">
             <div className="flex items-center gap-2 mb-3">
               <Layers className="w-4 h-4 text-gray-600" />
               <h3 className="font-bold text-sm text-gray-800">課程類別管理</h3>
             </div>
             <div className="flex flex-wrap gap-2 items-center">
               {categories.map(cat => (
                 <span key={cat} className="bg-white border border-gray-200 px-3 py-1 rounded-full text-xs text-gray-700 flex items-center gap-1 group">
                   {cat}
                   <button onClick={() => handleDeleteCategory(cat)} className="text-gray-400 hover:text-red-500 hidden group-hover:block"><X className="w-3 h-3"/></button>
                 </span>
               ))}
               <div className="flex items-center gap-1 ml-2">
                 <input 
                    type="text" 
                    placeholder="新增類別..." 
                    className="text-xs p-1.5 rounded border border-gray-300 w-32"
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                 />
                 <button onClick={handleAddCategory} className="bg-gray-800 text-white p-1.5 rounded hover:bg-gray-700"><Plus className="w-3 h-3"/></button>
               </div>
             </div>
          </Card>

          <div className="flex justify-end mb-4">
            <button 
              onClick={() => { setCurrentCourse({}); setIsEditingCourse(true); }}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              新增課程
            </button>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             {/* ... Existing Course Table ... */}
             <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
               <div className="col-span-4">課程名稱</div>
               <div className="col-span-2 hidden md:block">講師</div>
               <div className="col-span-3">時間地點</div>
               <div className="col-span-1 text-center">GPS</div>
               <div className="col-span-2 text-right">操作</div>
             </div>
             <div className="divide-y divide-gray-100">
               {courses.map(course => (
                 <div key={course.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-gray-50 transition-colors">
                   <div className="col-span-4">
                     <div className="font-medium text-gray-900">{course.title}</div>
                     <div className="text-xs text-gray-500">{course.category}</div>
                   </div>
                   <div className="col-span-2 hidden md:block text-sm text-gray-600">{course.instructor}</div>
                   <div className="col-span-3 text-sm text-gray-600">
                      <div>{course.date} {course.startTime}</div>
                      <div className="text-xs text-gray-400">{course.location}</div>
                   </div>
                   <div className="col-span-1 text-center">
                      {course.locationLat ? <MapPin className="w-4 h-4 text-green-500 mx-auto" /> : <span className="text-gray-300">-</span>}
                   </div>
                   <div className="col-span-2 flex justify-end gap-2">
                     <button onClick={() => { setCurrentCourse(course); setIsEditingCourse(true); }} className="p-1.5 text-gray-500 hover:text-primary-600 rounded"><Edit2 className="w-4 h-4" /></button>
                     <button onClick={() => handleDeleteCourse(course.id)} className="p-1.5 text-gray-500 hover:text-red-600 rounded"><Trash2 className="w-4 h-4" /></button>
                   </div>
                 </div>
               ))}
             </div>
          </div>
        </>
      )}

      {/* --- ANNOUNCEMENTS TAB --- */}
      {activeTab === 'announcements' && (
        <>
           <div className="flex justify-end mb-4">
            <button 
              onClick={() => { setCurrentAnnouncement({}); setIsEditingAnnouncement(true); }}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-600 transition-colors"
            >
              <Megaphone className="w-4 h-4" />
              發布公告
            </button>
          </div>
          <div className="grid gap-4">
            {announcements.length === 0 && <p className="text-center text-gray-500 py-12">目前沒有公告。</p>}
            {announcements.map(a => (
              <Card key={a.id} className="p-4 flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{a.title}</h3>
                  <p className="text-gray-600 mt-1 whitespace-pre-wrap">{a.content}</p>
                  {a.link && (
                    <a href={a.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2">
                      <LinkIcon className="w-3 h-3" /> {a.link}
                    </a>
                  )}
                  <p className="text-xs text-gray-400 mt-2">{a.date} · {a.authorName}</p>
                </div>
                <button onClick={() => handleDeleteAnnouncement(a.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 className="w-5 h-5" /></button>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* --- ATTENDANCE TAB --- */}
      {activeTab === 'attendance' && (
         <div className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {courses.map(course => {
               const records = attendanceRecords.filter(r => r.courseId === course.id);
               const onTime = records.filter(r => r.status === AttendanceStatus.ON_TIME).length;
               const late = records.filter(r => r.status === AttendanceStatus.LATE).length;
               const absent = records.filter(r => r.status === AttendanceStatus.ABSENT || r.status === AttendanceStatus.LEAVE).length;
               
               const total = onTime + late + absent > 0 ? onTime + late + absent : 1; 
               const pOnTime = Math.round((onTime / total) * 100);
               const pLate = Math.round((late / total) * 100);
               const pAbsent = Math.round((absent / total) * 100);
               
               // Create Conic Gradient for Pie Chart
               // Green (OnTime) starts at 0% ends at pOnTime%
               // Yellow (Late) starts at pOnTime% ends at pOnTime+pLate%
               // Red (Absent) fills the rest
               const endOnTime = pOnTime;
               const endLate = pOnTime + pLate;
               
               const pieStyle = {
                 background: `conic-gradient(
                   #22c55e 0% ${endOnTime}%, 
                   #eab308 ${endOnTime}% ${endLate}%, 
                   #f87171 ${endLate}% 100%
                 )`
               };
               
               return (
                 <Card key={course.id} className="p-5 border-t-4 border-t-primary-500 flex flex-col h-full">
                   <div className="flex justify-between items-start mb-4">
                     <div>
                       <h3 className="font-bold text-gray-800 truncate pr-2" title={course.title}>{course.title}</h3>
                       <p className="text-xs text-gray-500">{course.date}</p>
                     </div>
                     <button 
                       onClick={() => openAttendanceModal(course)}
                       className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg text-sm flex items-center gap-1"
                       title="編輯/補登"
                     >
                       <Edit2 className="w-4 h-4" />
                     </button>
                   </div>
                   
                   {/* Visualization Chart: Pie Chart */}
                   <div className="flex items-center gap-6 mb-4">
                      <div className="w-24 h-24 rounded-full flex-shrink-0 relative" style={pieStyle}>
                         {/* Optional hole for donut chart effect if desired, removing for standard pie */}
                      </div>
                      <div className="text-xs space-y-1 text-gray-600 flex-1">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div>準時</div>
                           <span className="font-bold">{records.length > 0 ? pOnTime : 0}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500"></div>遲到</div>
                           <span className="font-bold">{records.length > 0 ? pLate : 0}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400"></div>缺席</div>
                           <span className="font-bold">{records.length > 0 ? pAbsent : 0}%</span>
                        </div>
                        <div className="pt-1 mt-1 border-t border-gray-100 text-gray-400 text-center">
                           總計: {records.length} 人
                        </div>
                      </div>
                   </div>

                   <div className="flex-1 space-y-2 max-h-40 overflow-y-auto border-t border-gray-100 pt-2">
                     {records.length > 0 ? records.map(r => {
                       const student = MOCK_USERS.find(u => u.id === r.studentId);
                       return (
                         <div key={r.id} className="flex justify-between items-center text-xs p-2 bg-gray-50 rounded">
                           <span>{student?.name || '未知學生'}</span>
                           <span className={`px-2 py-0.5 rounded-full flex items-center gap-1 ${
                             r.status === AttendanceStatus.ON_TIME ? 'bg-green-100 text-green-800' :
                             r.status === AttendanceStatus.LATE ? 'bg-yellow-100 text-yellow-800' :
                             'bg-red-100 text-red-800'
                           }`}>
                             {r.status}
                             {r.isManual && <span title="手動補登">*</span>}
                           </span>
                         </div>
                       )
                     }) : <p className="text-xs text-center text-gray-400 py-2">尚無簽到紀錄</p>}
                   </div>
                 </Card>
               );
             })}
           </div>
         </div>
      )}

      {/* --- SETTINGS TAB --- */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl mx-auto">
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
               <Settings className="w-6 h-6 text-gray-700" />
               <h2 className="text-xl font-bold text-gray-800">系統外觀設定</h2>
            </div>
            
            <form onSubmit={handleSaveSettings} className="space-y-6">
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">首頁主標題</label>
                  <input 
                    type="text" 
                    value={systemSettings.landingTitle}
                    onChange={(e) => setSystemSettings({...systemSettings, landingTitle: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500"
                    placeholder="例如：探索未來，從這裡開始。"
                  />
                  <p className="text-xs text-gray-500 mt-1">支援換行符號 (\n)</p>
               </div>

               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">首頁副標題</label>
                  <textarea 
                    rows={3}
                    value={systemSettings.landingSubtitle}
                    onChange={(e) => setSystemSettings({...systemSettings, landingSubtitle: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500"
                    placeholder="簡短描述平台的用途..."
                  />
               </div>

               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">首頁封面圖片網址</label>
                  <div className="flex gap-2">
                     <input 
                       type="text" 
                       value={systemSettings.landingImageUrl}
                       onChange={(e) => setSystemSettings({...systemSettings, landingImageUrl: e.target.value})}
                       className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500"
                       placeholder="https://..."
                     />
                  </div>
                  {systemSettings.landingImageUrl && (
                     <div className="mt-3 h-40 w-full rounded-lg bg-gray-100 overflow-hidden relative border border-gray-200">
                        <img src={systemSettings.landingImageUrl} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 left-0 bg-black/60 text-white text-xs px-2 py-1">預覽</div>
                     </div>
                  )}
               </div>

               <div className="pt-4 flex justify-end">
                  <button type="submit" className="bg-primary-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-primary-700 shadow-lg">
                     <Save className="w-4 h-4" />
                     儲存設定
                  </button>
               </div>
            </form>
          </Card>
        </div>
      )}

      {/* --- MODALS --- */}
      
      {/* Attendance Edit Modal */}
      {isAttendanceModalOpen && selectedCourseForAttendance && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center">
               <div>
                 <h2 className="text-xl font-bold">出席名單管理</h2>
                 <p className="text-sm text-gray-500">{selectedCourseForAttendance.title}</p>
               </div>
               <button onClick={() => setIsAttendanceModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-5 h-5"/></button>
             </div>
             <div className="p-6">
                <p className="text-sm text-gray-600 mb-4 bg-blue-50 p-3 rounded-lg border border-blue-100">
                   提示：社工可在此手動調整學生的出席狀態。這將覆蓋學生原本的簽到紀錄。
                </p>
                <div className="space-y-3">
                  {/* List all 'Students' mocked in the system */}
                  {MOCK_USERS.filter(u => u.role === 'STUDENT').map(student => {
                    const record = attendanceRecords.find(r => r.courseId === selectedCourseForAttendance.id && r.studentId === student.id);
                    const currentStatus = record ? record.status : '未簽到';

                    return (
                      <div key={student.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                               <img src={student.avatarUrl} alt="" className="w-full h-full object-cover"/>
                            </div>
                            <div>
                               <div className="font-bold text-gray-800">{student.name}</div>
                               <div className="text-xs text-gray-500">{currentStatus} {record?.checkInTime && `(${new Date(record.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})`}</div>
                            </div>
                         </div>
                         <select 
                           value={currentStatus === '未簽到' ? '' : currentStatus}
                           onChange={(e) => handleManualAttendance(student.id, e.target.value as AttendanceStatus)}
                           className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50 p-1"
                         >
                           <option value="" disabled>選擇狀態</option>
                           <option value={AttendanceStatus.ON_TIME}>{AttendanceStatus.ON_TIME}</option>
                           <option value={AttendanceStatus.LATE}>{AttendanceStatus.LATE}</option>
                           <option value={AttendanceStatus.LEAVE}>{AttendanceStatus.LEAVE}</option>
                           <option value={AttendanceStatus.ABSENT}>{AttendanceStatus.ABSENT}</option>
                         </select>
                      </div>
                    );
                  })}
                </div>
             </div>
           </div>
        </div>
      )}
      
      {/* Course Modal */}
      {isEditingCourse && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
             <div className="p-6 border-b border-gray-100">
               <h2 className="text-xl font-bold">{currentCourse.id ? '編輯課程' : '新增課程'}</h2>
             </div>
             <form onSubmit={handleSaveCourse} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                   <div className="col-span-2">
                     <label className="block text-sm font-medium text-gray-700 mb-1">課程名稱</label>
                     <input type="text" required value={currentCourse.title || ''} onChange={e => setCurrentCourse({...currentCourse, title: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   <div className="col-span-2">
                     <label className="block text-sm font-medium text-gray-700 mb-1">課程描述</label>
                     <textarea required rows={3} value={currentCourse.description || ''} onChange={e => setCurrentCourse({...currentCourse, description: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   
                   {/* Course Image URL Input */}
                   <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">課程圖片網址</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="https://..." 
                          value={currentCourse.imageUrl || ''} 
                          onChange={e => setCurrentCourse({...currentCourse, imageUrl: e.target.value})} 
                          className="w-full p-2 border border-gray-300 rounded-lg" 
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">若留空將自動產生隨機圖片。</p>
                   </div>

                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">類別</label>
                     <select value={currentCourse.category || categories[0]} onChange={e => setCurrentCourse({...currentCourse, category: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg">
                       {categories.map(c => <option key={c} value={c}>{c}</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                     <input type="date" required value={currentCourse.date || ''} onChange={e => setCurrentCourse({...currentCourse, date: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">開始時間</label>
                     <input type="time" required value={currentCourse.startTime || '09:00'} onChange={e => setCurrentCourse({...currentCourse, startTime: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">地點名稱</label>
                     <input type="text" required value={currentCourse.location || ''} onChange={e => setCurrentCourse({...currentCourse, location: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">經度 (Lng)</label>
                        <input type="number" step="0.0001" placeholder="121.xxx" value={currentCourse.locationLng || ''} onChange={e => setCurrentCourse({...currentCourse, locationLng: Number(e.target.value)})} className="w-full p-2 border border-gray-300 rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">緯度 (Lat)</label>
                        <input type="number" step="0.0001" placeholder="25.xxx" value={currentCourse.locationLat || ''} onChange={e => setCurrentCourse({...currentCourse, locationLat: Number(e.target.value)})} className="w-full p-2 border border-gray-300 rounded-lg" />
                      </div>
                   </div>
                   <div className="col-span-2 text-xs text-gray-400">
                     * 輸入經緯度後，學生才可使用 GPS 簽到功能。
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">講師</label>
                     <input type="text" required value={currentCourse.instructor || ''} onChange={e => setCurrentCourse({...currentCourse, instructor: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">名額</label>
                     <input type="number" required value={currentCourse.capacity || 20} onChange={e => setCurrentCourse({...currentCourse, capacity: Number(e.target.value)})} className="w-full p-2 border border-gray-300 rounded-lg" />
                   </div>
                   <div className="col-span-2">
                     <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <LinkIcon className="w-3 h-3"/> 報名連結 (Google Form)
                     </label>
                     <input 
                       type="url" 
                       placeholder="https://docs.google.com/forms/..."
                       value={currentCourse.googleFormUrl || ''} 
                       onChange={e => setCurrentCourse({...currentCourse, googleFormUrl: e.target.value})} 
                       className="w-full p-2 border border-gray-300 rounded-lg" 
                     />
                   </div>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsEditingCourse(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                  <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">儲存</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* Announcement Modal */}
      {isEditingAnnouncement && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">
             <div className="p-6 border-b border-gray-100">
               <h2 className="text-xl font-bold">發布新公告</h2>
             </div>
             <form onSubmit={handleSaveAnnouncement} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">標題</label>
                  <input type="text" required value={currentAnnouncement.title || ''} onChange={e => setCurrentAnnouncement({...currentAnnouncement, title: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">內容</label>
                  <textarea required rows={4} value={currentAnnouncement.content || ''} onChange={e => setCurrentAnnouncement({...currentAnnouncement, content: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">相關連結 (選填)</label>
                  <input type="url" placeholder="https://..." value={currentAnnouncement.link || ''} onChange={e => setCurrentAnnouncement({...currentAnnouncement, link: e.target.value})} className="w-full p-2 border border-gray-300 rounded-lg" />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsEditingAnnouncement(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                  <button type="submit" className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">發布</button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};