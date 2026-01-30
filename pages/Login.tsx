import React, { useState, useEffect } from 'react';
import { UserRole, SystemSettings } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Compass, Users, ArrowRight } from 'lucide-react';
import { getSystemSettings } from '../services/storageService';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [settings, setSettings] = useState<SystemSettings>(getSystemSettings());

  useEffect(() => {
    // Refresh settings in case they were updated
    setSettings(getSystemSettings());
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full grid md:grid-cols-2 overflow-hidden">
        
        {/* Left Side: Visual */}
        <div className="bg-primary-600 relative overflow-hidden flex flex-col justify-between p-8 md:p-12 text-white">
           {/* Background Image Overlay */}
           <div className="absolute inset-0 z-0">
              <img src={settings.landingImageUrl} className="w-full h-full object-cover opacity-20 mix-blend-overlay" alt="Cover" />
              <div className="absolute inset-0 bg-primary-900/40 mix-blend-multiply"></div>
           </div>

           <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none z-0">
             <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
               <path d="M0 0 L100 100 L0 100 Z" fill="white" />
             </svg>
           </div>
          
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center mb-6">
              <Compass className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 whitespace-pre-line">{settings.landingTitle}</h1>
            <p className="text-primary-100 leading-relaxed">
              {settings.landingSubtitle}
            </p>
          </div>

          <div className="relative z-10 mt-12">
            <div className="flex -space-x-3 mb-4">
              {[1,2,3,4].map(i => (
                <img key={i} className="w-10 h-10 rounded-full border-2 border-primary-600 bg-gray-200" src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i*123}`} alt="user" />
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-primary-600 bg-white flex items-center justify-center text-xs font-bold text-primary-600">
                +99
              </div>
            </div>
            <p className="text-sm text-primary-200">已有數百位同學開始了他們的旅程</p>
          </div>
        </div>

        {/* Right Side: Actions */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">歡迎回來</h2>
          
          <div className="space-y-4">
            <button 
              onClick={() => login(UserRole.STUDENT)}
              className="w-full group relative flex items-center justify-between p-4 border-2 border-gray-100 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <Compass className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800">我是學生</p>
                  <p className="text-xs text-gray-500">登入紀錄我的學習歷程</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors" />
            </button>

            <button 
              onClick={() => login(UserRole.SOCIAL_WORKER)}
              className="w-full group relative flex items-center justify-between p-4 border-2 border-gray-100 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-teal-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800">我是社工</p>
                  <p className="text-xs text-gray-500">管理課程與檢視學生狀況</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors" />
            </button>
          </div>

          <div className="mt-8 text-center text-xs text-gray-400">
            <p>這是一個示範應用程式 (Demo App)</p>
            <p className="mt-1">點擊上方按鈕即可模擬 Google 登入體驗</p>
          </div>
        </div>
      </div>
    </div>
  );
};