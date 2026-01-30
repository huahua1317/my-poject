import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { PassportEntry, Course, Announcement, User } from '../types';
import { getPassportEntries, savePassportEntry, getCourses, getAnnouncements } from '../services/storageService';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Image as ImageIcon, X, Calendar, Tag, Quote, FileText, Megaphone, Download, AlertCircle, ExternalLink, Save, BookOpen } from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const [entries, setEntries] = useState<PassportEntry[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Profile Modal State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState<Partial<User>>({});
  
  // New Entry Form State
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasImage, setHasImage] = useState(false);

  useEffect(() => {
    if (user) {
      setEntries(getPassportEntries(user.id));
      setCourses(getCourses());
      setAnnouncements(getAnnouncements());

      // Check if profile is incomplete
      if (!user.isProfileCompleted) {
        setProfileForm({ 
          name: user.name,
          schoolDetails: '',
          phoneNumber: ''
        });
        setShowProfileModal(true);
      }
    }
  }, [user]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const updatedUser: User = {
      ...user,
      name: profileForm.name || user.name,
      schoolDetails: profileForm.schoolDetails || '',
      phoneNumber: profileForm.phoneNumber || '',
      isProfileCompleted: true
    };
    
    updateUserProfile(updatedUser);
    setShowProfileModal(false);
    alert('設定完成！歡迎開始使用生涯探索護照。');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!selectedCourseId || !hasImage || !title || !content) {
      alert("請完成所有必填欄位。");
      return;
    }

    const newEntry: PassportEntry = {
      id: Date.now().toString(),
      studentId: user.id,
      courseId: selectedCourseId,
      title,
      content,
      date: new Date().toISOString().split('T')[0],
      tags: ['學習紀錄'], 
      imageUrls: [`https://picsum.photos/seed/${Date.now()}/600/400`], 
      isPublic: true
    };

    savePassportEntry(newEntry);
    setEntries(getPassportEntries(user.id));
    
    setIsModalOpen(false);
    setTitle('');
    setContent('');
    setSelectedCourseId('');
    setHasImage(false);
  };

  const handleDownload = () => {
    if (entries.length === 0) return;
    
    let textContent = `【${user?.name} 的生涯探索護照】\n\n`;
    entries.forEach((e, index) => {
      const courseTitle = courses.find(c => c.id === e.courseId)?.title || '自主探索';
      textContent += `=== 第 ${index + 1} 篇: ${e.title} ===\n`;
      textContent += `日期: ${e.date}\n`;
      textContent += `課程: ${courseTitle}\n`;
      textContent += `內容:\n${e.content}\n\n`;
      textContent += `----------------------------\n\n`;
    });

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user?.name}_生涯護照_紀錄.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* --- SIMPLIFIED PROFILE MODAL --- */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-2xl p-0 overflow-hidden">
            <div className="p-6 bg-primary-600 text-white">
              <h2 className="text-xl font-bold">歡迎使用！請完善基本聯絡資訊</h2>
              <p className="text-primary-100 text-sm mt-1">僅用於社工聯繫，我們非常重視您的隱私。</p>
            </div>
            <form onSubmit={handleProfileSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">您的真實姓名</label>
                <input required type="text" value={profileForm.name || ''} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">學校 / 科系 / 年級</label>
                <input required type="text" placeholder="例：大安高工 / 電機科 / 二年級" value={profileForm.schoolDetails || ''} onChange={e => setProfileForm({...profileForm, schoolDetails: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">連絡電話</label>
                <input required type="tel" placeholder="例：0912-345-678" value={profileForm.phoneNumber || ''} onChange={e => setProfileForm({...profileForm, phoneNumber: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold hover:bg-primary-700 transition-all">
                  開始使用
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Announcements */}
      {announcements.length > 0 && (
        <Card className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-orange-100">
           <div className="flex items-center gap-2 mb-3 text-orange-700 font-bold">
             <Megaphone className="w-5 h-5" />
             <span>最新公告</span>
           </div>
           <div className="space-y-3">
             {announcements.slice(0, 2).map(a => (
               <div key={a.id} className="bg-white/60 p-3 rounded-lg border border-orange-100/50">
                 <div className="flex justify-between items-start">
                   <h4 className="font-bold text-gray-800 text-sm">{a.title}</h4>
                   <span className="text-xs text-gray-500">{a.date}</span>
                 </div>
                 <p className="text-sm text-gray-600 mt-1">{a.content}</p>
                 {a.link && (
                   <a href={a.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 font-medium mt-2 hover:underline">
                     <ExternalLink className="w-3 h-3" /> 相關連結
                   </a>
                 )}
               </div>
             ))}
           </div>
        </Card>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">你好，{user?.name} 👋</h1>
          <p className="text-gray-500 mt-1">累積了 {entries.length} 篇成長足跡</p>
        </div>
        <div className="flex gap-2">
          {entries.length > 0 && (
             <button onClick={handleDownload} className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-4 py-3 rounded-full font-medium shadow-sm flex items-center gap-2">
               <Download className="w-4 h-4" /> 匯出文字檔
             </button>
          )}
          <button onClick={() => setIsModalOpen(true)} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-full font-medium shadow-lg flex items-center gap-2 transition-all">
            <Plus className="w-5 h-5" /> 寫新護照
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {entries.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600">目前還沒有紀錄</h3>
              <p className="text-gray-400 mt-1">參加課程後，點擊「寫新護照」留下你的心得吧！</p>
            </div>
          ) : (
            entries.map(entry => (
              <Card key={entry.id} className="p-0">
                <div className="flex flex-col md:flex-row">
                  {entry.imageUrls.length > 0 && (
                    <div className="md:w-1/3 h-40 md:h-auto overflow-hidden">
                      <img src={entry.imageUrls[0]} className="w-full h-full object-cover" alt="" />
                    </div>
                  )}
                  <div className="p-6 flex-1">
                    <div className="flex items-center gap-2 mb-2 text-xs text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>{entry.date}</span>
                      <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-medium">
                        {courses.find(c => c.id === entry.courseId)?.title || '課程活動'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{entry.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 whitespace-pre-wrap">{entry.content}</p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-6">
           <Card className="p-6 bg-white border-primary-100">
             <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
               <AlertCircle className="w-5 h-5 text-primary-500" />
               個人資訊預覽
             </h3>
             <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-400 block text-xs">姓名</span>
                  <span className="text-gray-700 font-medium">{user?.name}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs">就讀學校/科系</span>
                  <span className="text-gray-700 font-medium">{user?.schoolDetails || '未填寫'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs">聯絡電話</span>
                  <span className="text-gray-700 font-medium">{user?.phoneNumber || '未填寫'}</span>
                </div>
             </div>
           </Card>

           <div className="sticky top-24">
             <h3 className="font-bold text-gray-800 mb-4 px-1">最新課程推薦</h3>
             <div className="space-y-4">
               {courses.slice(0, 2).map(course => (
                 <div key={course.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="h-20 rounded-lg bg-gray-100 mb-3 overflow-hidden">
                       <img src={course.imageUrl} className="w-full h-full object-cover" alt="" />
                    </div>
                    <h4 className="font-bold text-xs text-gray-800 truncate">{course.title}</h4>
                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{course.location}</p>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>

      {/* New Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl shadow-2xl p-0 animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-800">寫下你的探索心得</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">關聯課程</label>
                <select required value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)} className="w-full p-2.5 border rounded-lg bg-white">
                  <option value="">請選擇一個課程</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">標題</label>
                <input type="text" required placeholder="例如：在課程中我發現..." value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">反思心得</label>
                <textarea required rows={5} placeholder="分享你的收穫、觀察或任何想法..." value={content} onChange={e => setContent(e.target.value)} className="w-full p-2.5 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">上傳活動照片 (模擬)</label>
                <div onClick={() => setHasImage(true)} className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all cursor-pointer ${hasImage ? 'border-green-500 bg-green-50' : 'border-gray-200 text-gray-400 hover:border-primary-300'}`}>
                   {hasImage ? (
                     <div className="flex items-center gap-2 text-green-600 font-bold"><CheckCircle className="w-5 h-5" /> 照片已就緒</div>
                   ) : (
                     <>
                       <ImageIcon className="w-8 h-8 mb-2" />
                       <p className="text-xs">點擊上傳一張今日最有感觸的照片</p>
                     </>
                   )}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-500">取消</button>
                <button type="submit" className="px-8 py-2 bg-primary-600 text-white rounded-lg font-bold shadow-lg hover:bg-primary-700">儲存護照</button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

const CheckCircle: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);