export enum UserRole {
  STUDENT = 'STUDENT',
  SOCIAL_WORKER = 'SOCIAL_WORKER'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  
  // Minimal Essential Fields
  isProfileCompleted?: boolean;
  schoolDetails?: string; // 校名/科系/年級
  phoneNumber?: string;
}

export interface SystemSettings {
  landingTitle: string;
  landingSubtitle: string;
  landingImageUrl: string;
  syncWebhookUrl?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string; 
  location: string;
  locationLat?: number; 
  locationLng?: number; 
  category: string; 
  instructor: string;
  imageUrl?: string;
  capacity: number;
  enrolledCount: number;
  tags: string[];
  googleFormUrl?: string;
}

export interface PassportEntry {
  id: string;
  studentId: string;
  courseId?: string; 
  title: string;
  content: string; 
  date: string;
  tags: string[];
  imageUrls: string[];
  isPublic: boolean; 
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  authorName: string;
  link?: string; 
}

export enum AttendanceStatus {
  ON_TIME = '準時',
  LATE = '遲到',
  LEAVE = '請假',
  ABSENT = '無故缺席'
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  studentId: string;
  checkInTime: string; 
  status: AttendanceStatus;
  isManual?: boolean; 
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}