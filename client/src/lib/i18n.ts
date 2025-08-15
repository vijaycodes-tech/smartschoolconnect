export interface Translations {
  [key: string]: string;
}

export const translations = {
  en: {
    studentDashboard: 'Student Dashboard',
    teacherDashboard: 'Teacher Dashboard',
    adminDashboard: 'Admin Dashboard',
    attendance: 'Attendance',
    assignments: 'Assignments',
    grades: 'Grades',
    messages: 'Messages',
    announcements: 'Announcements',
    welcome: 'Welcome back!',
    academicOverview: "Here's your academic overview.",
    manageClasses: 'Manage your classes and track student progress.',
    systemOverview: 'System overview and management controls.',
    signIn: 'Sign In',
    username: 'Username',
    password: 'Password',
    loginAs: 'Login as',
    language: 'Language',
    student: 'Student',
    teacher: 'Teacher',
    admin: 'Admin',
  },
  hi: {
    studentDashboard: 'छात्र डैशबोर्ड',
    teacherDashboard: 'शिक्षक डैशबोर्ड',
    adminDashboard: 'प्रशासक डैशबोर्ड',
    attendance: 'उपस्थिति',
    assignments: 'असाइनमेंट',
    grades: 'ग्रेड',
    messages: 'संदेश',
    announcements: 'घोषणाएं',
    welcome: 'वापसी पर स्वागत है!',
    academicOverview: 'यहाँ आपका शैक्षणिक अवलोकन है।',
    manageClasses: 'अपनी कक्षाओं का प्रबंधन करें और छात्र प्रगति को ट्रैक करें।',
    systemOverview: 'सिस्टम अवलोकन और प्रबंधन नियंत्रण।',
    signIn: 'साइन इन करें',
    username: 'उपयोगकर्ता नाम',
    password: 'पासवर्ड',
    loginAs: 'के रूप में लॉगिन करें',
    language: 'भाषा',
    student: 'छात्र',
    teacher: 'शिक्षक',
    admin: 'प्रशासक',
  },
  te: {
    studentDashboard: 'విద్యార్థి డాష్‌బోర్డ్',
    teacherDashboard: 'టీచర్ డాష్‌బోర్డ్',
    adminDashboard: 'అడ్మిన్ డాష్‌బోర్డ్',
    attendance: 'హాజరు',
    assignments: 'అసైన్‌మెంట్‌లు',
    grades: 'గ్రేడ్‌లు',
    messages: 'సందేశాలు',
    announcements: 'ప్రకటనలు',
    welcome: 'తిరిగి స్వాగతం!',
    academicOverview: 'ఇక్కడ మీ అకడమిక్ అవలోకనం ఉంది.',
    manageClasses: 'మీ తరగతులను నిర్వహించండి మరియు విద్యార్థి పురోగతిని ట్రాక్ చేయండి.',
    systemOverview: 'సిస్టమ్ అవలోకనం మరియు నిర్వహణ నియంత్రణలు.',
    signIn: 'సైన్ ইন్ చేయండి',
    username: 'వినియోగదారు పేరు',
    password: 'పాస్‌వర్డ్',
    loginAs: 'గా లాగిన్ చేయండి',
    language: 'భాష',
    student: 'విద్యార్థి',
    teacher: 'టీచర్',
    admin: 'అడ్మిన్',
  }
};

export function getTranslation(key: string, language: string = 'en'): string {
  const langTranslations = translations[language as keyof typeof translations] as Record<string, string> || {};
  const enTranslations = translations.en as Record<string, string>;
  return langTranslations[key] || enTranslations[key] || key;
}

export function getCurrentLanguage(): string {
  return localStorage.getItem('selectedLanguage') || 'en';
}

export function setCurrentLanguage(language: string): void {
  localStorage.setItem('selectedLanguage', language);
}
