import { Course, PassportEntry, Announcement, AttendanceRecord, User, SystemSettings } from "../types";
import { INITIAL_COURSES, INITIAL_ENTRIES, INITIAL_ANNOUNCEMENTS, INITIAL_ATTENDANCE, DEFAULT_CATEGORIES, MOCK_USERS, DEFAULT_SYSTEM_SETTINGS } from "../constants";

const COURSES_KEY = 'cp_courses';
const ENTRIES_KEY = 'cp_entries';
const ANNOUNCEMENTS_KEY = 'cp_announcements';
const ATTENDANCE_KEY = 'cp_attendance';
const CATEGORIES_KEY = 'cp_categories';
const USERS_KEY = 'cp_users';
const SETTINGS_KEY = 'cp_settings';

// System Settings
export const getSystemSettings = (): SystemSettings => {
  const stored = localStorage.getItem(SETTINGS_KEY);
  return stored ? JSON.parse(stored) : DEFAULT_SYSTEM_SETTINGS;
};

export const saveSystemSettings = (settings: SystemSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

// Categories
export const getCategories = (): string[] => {
  const stored = localStorage.getItem(CATEGORIES_KEY);
  if (!stored) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }
  return JSON.parse(stored);
};

export const saveCategories = (categories: string[]) => {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
};

// Users (Simulating DB persistence for profile updates)
export const getUsers = (): User[] => {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    localStorage.setItem(USERS_KEY, JSON.stringify(MOCK_USERS));
    return MOCK_USERS;
  }
  return JSON.parse(stored);
};

export const saveUser = (updatedUser: User) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);
  if (index >= 0) {
    users[index] = updatedUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

// Courses
export const getCourses = (): Course[] => {
  const stored = localStorage.getItem(COURSES_KEY);
  if (!stored) {
    localStorage.setItem(COURSES_KEY, JSON.stringify(INITIAL_COURSES));
    return INITIAL_COURSES;
  }
  return JSON.parse(stored);
};

export const saveCourse = (course: Course) => {
  const courses = getCourses();
  const index = courses.findIndex(c => c.id === course.id);
  if (index >= 0) {
    courses[index] = course;
  } else {
    courses.push(course);
  }
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
};

export const deleteCourse = (id: string) => {
  const courses = getCourses().filter(c => c.id !== id);
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
};

// Passport Entries
export const getPassportEntries = (studentId?: string): PassportEntry[] => {
  const stored = localStorage.getItem(ENTRIES_KEY);
  let entries: PassportEntry[] = stored ? JSON.parse(stored) : INITIAL_ENTRIES;
  
  if (!stored) {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(INITIAL_ENTRIES));
  }

  if (studentId) {
    return entries.filter(e => e.studentId === studentId);
  }
  return entries;
};

export const savePassportEntry = (entry: PassportEntry) => {
  const stored = localStorage.getItem(ENTRIES_KEY);
  const entries: PassportEntry[] = stored ? JSON.parse(stored) : INITIAL_ENTRIES;
  
  const index = entries.findIndex(e => e.id === entry.id);
  if (index >= 0) {
    entries[index] = entry;
  } else {
    entries.unshift(entry);
  }
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
};

export const deletePassportEntry = (id: string) => {
  const stored = localStorage.getItem(ENTRIES_KEY);
  if (!stored) return;
  const entries: PassportEntry[] = JSON.parse(stored);
  const newEntries = entries.filter(e => e.id !== id);
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(newEntries));
};

// Announcements
export const getAnnouncements = (): Announcement[] => {
  const stored = localStorage.getItem(ANNOUNCEMENTS_KEY);
  if (!stored) {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(INITIAL_ANNOUNCEMENTS));
    return INITIAL_ANNOUNCEMENTS;
  }
  return JSON.parse(stored);
};

export const saveAnnouncement = (announcement: Announcement) => {
  const list = getAnnouncements();
  const index = list.findIndex(a => a.id === announcement.id);
  if (index >= 0) {
    list[index] = announcement;
  } else {
    list.unshift(announcement);
  }
  localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(list));
};

export const deleteAnnouncement = (id: string) => {
  const list = getAnnouncements().filter(a => a.id !== id);
  localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(list));
};

// Attendance
export const getAttendanceRecords = (courseId?: string): AttendanceRecord[] => {
  const stored = localStorage.getItem(ATTENDANCE_KEY);
  let list: AttendanceRecord[] = stored ? JSON.parse(stored) : INITIAL_ATTENDANCE;
  
  if (!stored) {
     localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(INITIAL_ATTENDANCE));
  }

  if (courseId) {
    return list.filter(a => a.courseId === courseId);
  }
  return list;
};

export const saveAttendanceRecord = (record: AttendanceRecord) => {
  const list = getAttendanceRecords();
  // Remove existing record for same student and course if any (overwrite)
  const filtered = list.filter(r => !(r.courseId === record.courseId && r.studentId === record.studentId));
  filtered.push(record);
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(filtered));
};

// Utils
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180; // φ, λ in radians
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // in metres
};