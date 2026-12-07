import type { AppTab, UiLanguage } from '../types';

export const LANGUAGE_LABELS: Record<UiLanguage, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  ko: '한국어',
  ja: '日本語',
};

export interface UiDictionary {
  brandTitle: string;
  brandSub: string;
  searchPlaceholder: string;
  pinyinOn: string;
  pinyinOff: string;
  darkTheme: string;
  lightTheme: string;
  loginSignup: string;
  standardLabel: string;
  backButton: string;
  homeBreadcrumb: string;
  tabs: Record<AppTab, string>;
  overview: {
    todayQuests: string;
    upcoming7Days: string;
    examGoalTitle: string;
    chooseExamDate: string;
    daysLeft: string;
    examToday: string;
    examPassed: string;
    noExamDate: string;
    syllabusTitle: string;
    progressTitle: string;
    startMicroTest: string;
    retryMicroTest: string;
    passedBadge: string;
    failedBadge: string;
    pendingBadge: string;
    streakLabel: string;
    streakResetNotice: string;
    personalizeBtn: string;
    startWriting: string;
    openMock: string;
  };
  bubble: {
    title: string;
    daysShort: string;
    noDate: string;
    editGoal: string;
    saveGoal: string;
    close: string;
  };
  session: {
    warningTitle: string;
    warningDesc: string;
    continueBtn: string;
    logoutNowBtn: string;
  };
  profile: {
    title: string;
    subtitle: string;
    radarTitle: string;
    heatmapTitle: string;
    badgesTitle: string;
    reminderTitle: string;
  };
  auth: {
    title: string;
    loginTab: string;
    registerTab: string;
    rememberMe: string;
    loginBtn: string;
    registerBtn: string;
    logoutBtn: string;
  };
  admin: {
    title: string;
    tabOverview: string;
    tabLearners: string;
    tabCms: string;
    tabSettings: string;
  };
}

export const TRANSLATIONS: Record<UiLanguage, UiDictionary> = {
  vi: {
    brandTitle: 'Bút Mặc HSK',
    brandSub: 'butmachsk.vercel.app',
    searchPlaceholder: 'Tìm chữ Hán, pinyin, nghĩa (/)...',
    pinyinOn: 'Phiên âm: Bật',
    pinyinOff: 'Phiên âm: Tắt',
    darkTheme: 'Tối',
    lightTheme: 'Sáng',
    loginSignup: 'Đăng nhập / Đăng ký',
    standardLabel: 'Chuẩn thi',
    backButton: '← Quay lại',
    homeBreadcrumb: 'Trang chủ',
    tabs: {
      overview: 'Tổng quan',
      vocab: 'Từ vựng',
      grammar: 'Ngữ pháp',
      reading: 'Đọc hiểu',
      writing: 'Luyện viết',
      speaking: 'Nghe & Nói',
      mock: 'Thi thử',
      profile: 'Hồ sơ & Thành tích',
      ranking: 'Xếp hạng',
      analytics: 'Nhật ký học',
      progress: 'Tiến độ',
      admin: 'Quản trị Admin',
      auth: 'Tài khoản',
      privacy: 'Chính sách bảo mật',
    },
    overview: {
      todayQuests: 'Việc cần làm hôm nay',
      upcoming7Days: 'Lịch trình 7 ngày tới',
      examGoalTitle: 'Ngày thi mục tiêu',
      chooseExamDate: 'Chọn ngày dự thi cho cấp',
      daysLeft: 'ngày nữa đến kỳ thi',
      examToday: 'Hôm nay là ngày thi! Hãy giữ bình tĩnh và làm bài thật tự tin.',
      examPassed: 'Ngày thi đã qua. Hãy chọn mốc ngày thi mới để tiếp tục giữ nhịp ôn luyện.',
      noExamDate: 'Chưa đặt ngày thi cho cấp độ này. Chọn ngày dự kiến để hệ thống đếm ngược đồng hành cùng bạn.',
      syllabusTitle: 'Thông số chuẩn',
      progressTitle: 'Tiến độ của bạn',
      startMicroTest: 'Làm bài test',
      retryMicroTest: 'Làm lại (<70%)',
      passedBadge: 'Đạt ≥70%',
      failedBadge: 'Chưa đạt',
      pendingBadge: 'Chưa làm',
      streakLabel: 'Chuỗi ngày học',
      streakResetNotice: 'Bạn đã bỏ lỡ một ngày học nên chuỗi đã quay về 0. Hãy bắt đầu lại chặng tuần này thật vững vàng nhé!',
      personalizeBtn: 'Cá nhân hóa lộ trình',
      startWriting: 'Luyện viết ngay',
      openMock: 'Vào phòng thi thử',
    },
    bubble: {
      title: 'Mục tiêu học tập nhanh',
      daysShort: 'ngày',
      noDate: 'Chưa đặt ngày',
      editGoal: 'Điều chỉnh mục tiêu',
      saveGoal: 'Lưu mục tiêu',
      close: 'Đóng',
    },
    session: {
      warningTitle: 'Cảnh báo hết phiên làm việc',
      warningDesc: 'Bạn không thao tác trong thời gian dài. Để bảo vệ tài khoản, hệ thống sẽ tự động đăng xuất sau:',
      continueBtn: 'Tiếp tục học',
      logoutNowBtn: 'Đăng xuất ngay',
    },
    profile: {
      title: 'Hồ sơ & Thành tích cá nhân',
      subtitle: 'Theo dõi chuỗi ngày học, biểu đồ 5 kỹ năng và duy trì thói quen mỗi ngày.',
      radarTitle: 'Biểu đồ Radar 5 kỹ năng',
      heatmapTitle: 'Lịch sử chuyên cần (12 tuần)',
      badgesTitle: 'Huy hiệu thành tích',
      reminderTitle: 'Lời nhắc dành riêng cho bạn',
    },
    auth: {
      title: 'Tài khoản học viên — butmachsk.vercel.app',
      loginTab: 'Đăng nhập',
      registerTab: 'Đăng ký mới',
      rememberMe: 'Ghi nhớ đăng nhập trên thiết bị này',
      loginBtn: 'Đăng nhập',
      registerBtn: 'Tạo tài khoản & Bắt đầu học',
      logoutBtn: 'Đăng xuất an toàn',
    },
    admin: {
      title: 'Bảng Điều Khiển Quản Trị (/admin)',
      tabOverview: 'Tổng quan số liệu',
      tabLearners: 'Quản lý học viên',
      tabCms: 'Quản lý nội dung (CMS)',
      tabSettings: 'Cài đặt hệ thống',
    },
  },
  en: {
    brandTitle: 'But Mac HSK',
    brandSub: 'butmachsk.vercel.app',
    searchPlaceholder: 'Search Hanzi, pinyin, meaning (/)...',
    pinyinOn: 'Pinyin: On',
    pinyinOff: 'Pinyin: Off',
    darkTheme: 'Dark',
    lightTheme: 'Light',
    loginSignup: 'Sign In / Sign Up',
    standardLabel: 'Standard',
    backButton: '← Back',
    homeBreadcrumb: 'Home',
    tabs: {
      overview: 'Overview',
      vocab: 'Vocabulary',
      grammar: 'Grammar',
      reading: 'Reading',
      writing: 'Writing',
      speaking: 'Listening & Speaking',
      mock: 'Mock Exams',
      profile: 'Profile & Badges',
      ranking: 'Leaderboard',
      analytics: 'Activity Log',
      progress: 'Progress',
      admin: 'Admin Dashboard',
      auth: 'Account',
      privacy: 'Privacy Policy',
    },
    overview: {
      todayQuests: "Today's Daily Quests",
      upcoming7Days: 'Next 7-Day Roadmap',
      examGoalTitle: 'Target Exam Date',
      chooseExamDate: 'Select exam date for',
      daysLeft: 'days until exam',
      examToday: 'Exam day is today! Stay calm and do your best.',
      examPassed: 'Exam date has passed. Set a new target date to keep your momentum.',
      noExamDate: 'No exam date set for this level yet. Pick a date to start your countdown.',
      syllabusTitle: 'Official Standard Specs',
      progressTitle: 'Your Progress',
      startMicroTest: 'Start Micro-Test',
      retryMicroTest: 'Retry (<70%)',
      passedBadge: 'Passed ≥70%',
      failedBadge: 'Needs Retry',
      pendingBadge: 'Pending',
      streakLabel: 'Study Streak',
      streakResetNotice: 'You missed a day and your streak reset to 0. Let us restart this week strong!',
      personalizeBtn: 'Personalize Roadmap',
      startWriting: 'Practice Writing',
      openMock: 'Open Mock Room',
    },
    bubble: {
      title: 'Quick Study Goal',
      daysShort: 'days',
      noDate: 'No date set',
      editGoal: 'Adjust Study Goal',
      saveGoal: 'Save Goal',
      close: 'Close',
    },
    session: {
      warningTitle: 'Session Timeout Warning',
      warningDesc: 'You have been idle. For account security, you will be signed out automatically in:',
      continueBtn: 'Continue Session',
      logoutNowBtn: 'Sign Out Now',
    },
    profile: {
      title: 'Profile & Achievements',
      subtitle: 'Track your daily streak, 5-skill radar, and learning consistency.',
      radarTitle: '5-Skill Radar Chart',
      heatmapTitle: 'Study Consistency Heatmap (12 Weeks)',
      badgesTitle: 'Achievement Badges',
      reminderTitle: 'Personalized Motivation',
    },
    auth: {
      title: 'Learner Account — butmachsk.vercel.app',
      loginTab: 'Sign In',
      registerTab: 'Create Account',
      rememberMe: 'Remember me on this device',
      loginBtn: 'Sign In',
      registerBtn: 'Create Account & Start',
      logoutBtn: 'Sign Out Safely',
    },
    admin: {
      title: 'Admin Control Center (/admin)',
      tabOverview: 'Metrics Overview',
      tabLearners: 'Learner Management',
      tabCms: 'Content CMS',
      tabSettings: 'System Settings',
    },
  },
  ko: {
    brandTitle: '붓막 HSK',
    brandSub: 'butmachsk.vercel.app',
    searchPlaceholder: '한자, 병음, 뜻 검색 (/)...',
    pinyinOn: '병음: 켜짐',
    pinyinOff: '병음: 꺼짐',
    darkTheme: '다크',
    lightTheme: '라이트',
    loginSignup: '로그인 / 회원가입',
    standardLabel: '시험 기준',
    backButton: '← 뒤로',
    homeBreadcrumb: '홈',
    tabs: {
      overview: '개요',
      vocab: '단어',
      grammar: '문법',
      reading: '독해',
      writing: '쓰기',
      speaking: '듣기 & 말하기',
      mock: '모의고사',
      profile: '프로필 & 성취',
      ranking: '랭킹',
      analytics: '활동 기록',
      progress: '진도',
      admin: '관리자 패널',
      auth: '계정',
      privacy: '개인정보 처리방침',
    },
    overview: {
      todayQuests: '오늘의 학습 퀘스트',
      upcoming7Days: '향후 7일 학습 일정',
      examGoalTitle: '목표 시험일',
      chooseExamDate: '시험 날짜 선택',
      daysLeft: '일 남음',
      examToday: '오늘이 시험일입니다! 차분하게 실력을 발휘하세요.',
      examPassed: '설정한 시험일이 지났습니다. 새 목표일을 설정해 보세요.',
      noExamDate: '이 급수의 시험일이 아직 설정되지 않았습니다.',
      syllabusTitle: '공식 시험 기준',
      progressTitle: '학습 진도',
      startMicroTest: '미니 테스트',
      retryMicroTest: '재도전 (<70%)',
      passedBadge: '통과 ≥70%',
      failedBadge: '재시험 필요',
      pendingBadge: '미완료',
      streakLabel: '연속 학습',
      streakResetNotice: '하루 학습을 놓쳐 연속 기록이 0일로 초기화되었습니다. 이번 주를 다시 시작해요!',
      personalizeBtn: '맞춤 로드맵 설정',
      startWriting: '쓰기 연습',
      openMock: '모의고사 입장',
    },
    bubble: {
      title: '빠른 학습 목표',
      daysShort: '일',
      noDate: '날짜 미설정',
      editGoal: '목표 수정',
      saveGoal: '목표 저장',
      close: '닫기',
    },
    session: {
      warningTitle: '세션 만료 경고',
      warningDesc: '장시간 활동이 없어 보안을 위해 곧 자동 로그아웃됩니다:',
      continueBtn: '계속 학습하기',
      logoutNowBtn: '지금 로그아웃',
    },
    profile: {
      title: '프로필 & 성취 기록',
      subtitle: '연속 학습 일수와 5대 영역 레이더 차트를 확인하세요.',
      radarTitle: '5대 영역 레이더 차트',
      heatmapTitle: '학습 잔디 히트맵 (12주)',
      badgesTitle: '획득 배지',
      reminderTitle: '맞춤 학습 리마인더',
    },
    auth: {
      title: '학습자 계정 — butmachsk.vercel.app',
      loginTab: '로그인',
      registerTab: '회원가입',
      rememberMe: '로그인 상태 유지',
      loginBtn: '로그인',
      registerBtn: '가입하고 시작하기',
      logoutBtn: '안전하게 로그아웃',
    },
    admin: {
      title: '관리자 대시보드 (/admin)',
      tabOverview: '지표 개요',
      tabLearners: '학습자 관리',
      tabCms: '콘텐츠 CMS',
      tabSettings: '시스템 설정',
    },
  },
  ja: {
    brandTitle: '筆墨 HSK',
    brandSub: 'butmachsk.vercel.app',
    searchPlaceholder: '漢字・ピンイン・意味を検索 (/)...',
    pinyinOn: 'ピンイン: 表示',
    pinyinOff: 'ピンイン: 非表示',
    darkTheme: 'ダーク',
    lightTheme: 'ライト',
    loginSignup: 'ログイン / 登録',
    standardLabel: '試験基準',
    backButton: '← 戻る',
    homeBreadcrumb: 'ホーム',
    tabs: {
      overview: '概要',
      vocab: '語彙',
      grammar: '文法',
      reading: '読解',
      writing: '作文',
      speaking: '聴解・会話',
      mock: '模擬試験',
      profile: '実績プロフィール',
      ranking: 'ランキング',
      analytics: '学習ログ',
      progress: '進捗',
      admin: '管理者画面',
      auth: 'アカウント',
      privacy: 'プライバシーポリシー',
    },
    overview: {
      todayQuests: '今日の学習クエスト',
      upcoming7Days: '今後7日間の予定',
      examGoalTitle: '目標試験日',
      chooseExamDate: '試験日を選択',
      daysLeft: '日後',
      examToday: '今日は試験当日です！落ち着いて実力を発揮しましょう。',
      examPassed: '試験日を過ぎました。新しい目標日を設定しましょう。',
      noExamDate: 'この級の試験日はまだ設定されていません。',
      syllabusTitle: '公式試験基準',
      progressTitle: '学習の進捗',
      startMicroTest: 'ミニテスト',
      retryMicroTest: '再挑戦 (<70%)',
      passedBadge: '合格 ≥70%',
      failedBadge: '要復習',
      pendingBadge: '未完了',
      streakLabel: '連続学習',
      streakResetNotice: '1日未達成のため連続記録が0にリセットされました。今週から再スタートしましょう！',
      personalizeBtn: '学習プラン設定',
      startWriting: '作文練習へ',
      openMock: '模擬試験へ',
    },
    bubble: {
      title: 'クイック目標設定',
      daysShort: '日',
      noDate: '未設定',
      editGoal: '目標を調整',
      saveGoal: '保存する',
      close: '閉じる',
    },
    session: {
      warningTitle: 'セッション終了の警告',
      warningDesc: '一定時間操作がないため、セキュリティ保護のため自動ログアウトします：',
      continueBtn: '学習を続ける',
      logoutNowBtn: '今すぐログアウト',
    },
    profile: {
      title: 'プロフィール・実績',
      subtitle: '連続記録、5技能レーダーチャート、学習ヒートマップを確認できます。',
      radarTitle: '5技能レーダーチャート',
      heatmapTitle: '学習ヒートマップ（12週間）',
      badgesTitle: '獲得バッジ',
      reminderTitle: 'あなたへのメッセージ',
    },
    auth: {
      title: '学習者アカウント — butmachsk.vercel.app',
      loginTab: 'ログイン',
      registerTab: '新規登録',
      rememberMe: 'ログイン状態を保持する',
      loginBtn: 'ログイン',
      registerBtn: '登録して学習を始める',
      logoutBtn: 'ログアウト',
    },
    admin: {
      title: '管理者ダッシュボード (/admin)',
      tabOverview: '統計サマリー',
      tabLearners: '学習者管理',
      tabCms: 'コンテンツ CMS',
      tabSettings: 'システム設定',
    },
  },
};
