import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Course, AttendanceRecord, AttendanceStatus } from '../types';
import { getCourses, calculateDistance, saveAttendanceRecord, getAttendanceRecords, getCategories } from '../services/storageService';
import { MapPin, Calendar, Users, Search, ExternalLink, Map, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const CourseHub: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [checkingInId, setCheckingInId] = useState<string | null>(null);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    setCourses(getCourses());
    setCategories(getCategories());
    if (user) {
      const records = getAttendanceRecords();
      const userRecords = records.filter(r => r.studentId === user.id);
      const map: Record<string, AttendanceStatus> = {};
      userRecords.forEach(r => map[r.courseId] = r.status);
      setAttendanceMap(map);
    }
  }, [user]);

  const filteredCourses = courses.filter(c => {
    const matchesSearch = c.title.includes(searchTerm) || c.description.includes(searchTerm);
    const matchesCategory = selectedCategory === '全部' || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Check if course is "Active" (Today)
  const isCourseActive = (course: Course) => {
    const today = new Date().toISOString().split('T')[0];
    return course.date === today;
  };

  const handleCheckIn = async (course: Course) => {
    if (!user) return;
    if (!course.locationLat || !course.locationLng) {
      alert("此課程未設定 GPS 座標，無法使用簽到功能。");
      return;
    }

    setCheckingInId(course.id);

    if (!navigator.geolocation) {
       alert("您的瀏覽器不支援地理位置功能。");
       setCheckingInId(null);
       return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const dist = calculateDistance(
          position.coords.latitude,
          position.coords.longitude,
          course.locationLat!,
          course.locationLng!
        );

        const MAX_DISTANCE = 50; // Strict 50 meters

        // Allow check-in within 50 meters
        if (dist <= MAX_DISTANCE) {
          const now = new Date();
          const courseDate = new Date(course.date + 'T' + (course.startTime || '09:00'));
          // Late threshold: 15 minutes after start
          const lateThreshold = new Date(courseDate.getTime() + 15 * 60000);
          
          let status = AttendanceStatus.ON_TIME;
          if (now > lateThreshold) {
            status = AttendanceStatus.LATE;
          }

          const record: AttendanceRecord = {
            id: Date.now().toString(),
            courseId: course.id,
            studentId: user.id,
            checkInTime: now.toISOString(),
            status: status
          };
          
          saveAttendanceRecord(record);
          setAttendanceMap(prev => ({...prev, [course.id]: status}));
          alert(`簽到成功！狀態：${status}\n(誤差 ${Math.round(dist)} 公尺)`);
        } else {
          alert(`簽到失敗：您距離上課地點 ${Math.round(dist)} 公尺。\n請進入 50 公尺範圍內再試。`);
        }
        setCheckingInId(null);
      },
      (error) => {
        console.error(error);
        alert("無法獲取您的位置，請確認已授權 GPS 權限。");
        setCheckingInId(null);
      }
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">探索精彩課程</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          參加多元的生涯探索活動，發掘你的潛能與熱情。每一個體驗都是未來的一塊拼圖。
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto no-scrollbar">
          <button 
            onClick={() => setSelectedCategory('全部')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === '全部' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
          >
            全部
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="relative w-full md:w-64">
          <input 
            type="text" 
            placeholder="搜尋課程..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map(course => {
          const attendanceStatus = attendanceMap[course.id];
          const isActive = isCourseActive(course);
          
          return (
            <Card key={course.id} hover className="flex flex-col h-full">
              <div className="h-48 relative overflow-hidden bg-gray-200">
                <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-700">
                  {course.category}
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{course.title}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">{course.description}</p>
                
                <div className="space-y-2 text-sm text-gray-600 mb-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary-500" />
                    <span>{course.date} {course.startTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary-500" />
                    <span>{course.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary-500" />
                    <span>剩餘名額: {course.capacity - course.enrolledCount} / {course.capacity}</span>
                  </div>
                </div>

                <div className="space-y-2 mt-auto">
                  {course.googleFormUrl ? (
                    <a 
                      href={course.googleFormUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <span>查看詳情 & 報名</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <button 
                      disabled
                      className="w-full py-2.5 rounded-lg bg-gray-100 text-gray-400 font-medium cursor-not-allowed"
                    >
                      尚未開放報名
                    </button>
                  )}

                  {/* GPS Check-in Button - Only visible if Active and Has GPS */}
                  {attendanceStatus ? (
                    <div className={`w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 ${
                      attendanceStatus === AttendanceStatus.ON_TIME ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      <CheckCircle className="w-4 h-4" />
                      已簽到：{attendanceStatus}
                    </div>
                  ) : (
                     // Logic: Only show check-in if it's "Active" (Today) AND has GPS coordinates
                     isActive && course.locationLat && course.locationLng ? (
                       <button
                         onClick={() => handleCheckIn(course)}
                         disabled={!!checkingInId}
                         className="w-full py-2.5 rounded-lg border-2 border-primary-600 text-primary-600 font-medium hover:bg-primary-50 transition-colors flex items-center justify-center gap-2"
                       >
                         {checkingInId === course.id ? (
                           <span>定位中...</span>
                         ) : (
                           <>
                             <Map className="w-4 h-4" />
                             <span>GPS 課程簽到</span>
                           </>
                         )}
                       </button>
                     ) : (
                       // If not active, or no GPS, don't show button (or show disabled state for clarity if desired, but request said 'no button')
                       isActive && (!course.locationLat || !course.locationLng) ? (
                         <div className="text-center text-xs text-gray-400 py-2">
                           此課程未開放 GPS 簽到
                         </div>
                       ) : null
                     )
                  )}
                  
                  {!isActive && (
                     <div className="text-center text-xs text-gray-400 py-1 flex items-center justify-center gap-1">
                       <Clock className="w-3 h-3" /> 非簽到時段
                     </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}

        {filteredCourses.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500">沒有找到符合條件的課程。</p>
          </div>
        )}
      </div>
    </div>
  );
};