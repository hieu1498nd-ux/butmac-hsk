import { useRef, useState } from 'react';
import { HeatmapSvg, RadarChartSvg } from '../components/SimpleCharts';
import { computeSkillRadar } from '../utils/streak';
import type { HskLevel, StudyStore } from '../types';

interface ProfileViewProps {
  store: StudyStore;
  activeLevel: HskLevel;
  userName: string;
  onImportStore: (next: StudyStore) => void;
  onResetTodayGoal?: () => void;
}

export function ProfileView({
  store,
  activeLevel,
  userName,
  onImportStore,
}: ProfileViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const radarPoints = computeSkillRadar(store, activeLevel);

  const totalAttempts = store.mockAttempts.length;
  const passedMocks = store.mockAttempts.filter((m) => m.scorePercent >= 60).length;

  const badges = [
    {
      id: 'first-step',
      seal: '初',
      title: 'Khởi hành',
      desc: 'Hoàn thành ngày học đầu tiên',
      earned: store.streak.xp > 0,
    },
    {
      id: 'streak-3',
      seal: '恒',
      title: 'Ngọn lửa bền bỉ',
      desc: 'Đạt chuỗi 3 ngày học liên tiếp',
      earned: store.streak.longest >= 3,
    },
    {
      id: 'streak-7',
      seal: '鼎',
      title: 'Tuần lễ vàng',
      desc: 'Giữ chuỗi 7 ngày không gián đoạn',
      earned: store.streak.longest >= 7,
    },
    {
      id: 'mock-pass',
      seal: '甲',
      title: 'Vượt vũ môn',
      desc: 'Đỗ ít nhất 1 đề thi thử HSK',
      earned: passedMocks >= 1,
    },
    {
      id: 'writer',
      seal: '墨',
      title: 'Bút Mặc thành thạo',
      desc: 'Lưu tối thiểu 5 bài luyện viết',
      earned: store.savedWritings.length >= 5,
    },
    {
      id: 'xp-500',
      seal: '勤',
      title: 'Chăm chỉ 500 XP',
      desc: 'Tích lũy từ 500 điểm kinh nghiệm',
      earned: store.streak.xp >= 500,
    },
  ];

  const retentionPrompt = (() => {
    if (store.streak.missedResetFlag) {
      return 'Bạn vừa lỡ 1 ngày học nên chuỗi đã bắt đầu lại. Chỉ cần 15 phút hôm nay để lấy lại phong độ!';
    }
    if (store.streak.current === 0) {
      return 'Hoàn thành 100% nhiệm vụ hôm nay để kích hoạt ngày Streak đầu tiên và nhận +50 XP!';
    }
    return `Tuyệt vời ${userName}! Bạn đang giữ chuỗi ${store.streak.current} ngày. Duy trì thêm hôm nay để tiến gần kỷ lục ${Math.max(
      store.streak.longest,
      store.streak.current + 1
    )} ngày.`;
  })();

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as StudyStore;
      if (!parsed || typeof parsed !== 'object' || !parsed.vocabMastery) {
        setMsg('Tệp sao lưu không hợp lệ. Vui lòng chọn đúng tệp JSON đã xuất từ Bút Mặc HSK.');
        return;
      }
      onImportStore(parsed);
      setMsg('Đã khôi phục toàn bộ tiến độ học tập thành công!');
    } catch {
      setMsg('Không thể đọc tệp JSON này.');
    }
  };

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="section-head">
          <div>
            <span className="eyebrow">Hồ sơ học viên & Thành tích</span>
            <h2>{userName}</h2>
          </div>
          <div className="row-wrap">
            <span className="pill-stat">Chuỗi hiện tại: {store.streak.current} ngày</span>
            <span className="pill-stat">Kỷ lục: {store.streak.longest} ngày</span>
            <span className="pill-stat">{store.streak.xp} XP</span>
          </div>
        </div>
        <div className="callout-soft" style={{ marginTop: 12 }}>
          <strong>Nhắc nhở cá nhân hóa:</strong> {retentionPrompt}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <RadarChartSvg
            title={`Biểu đồ Radar 5 kỹ năng — HSK ${activeLevel}`}
            points={radarPoints}
          />
        </div>
        <div className="card">
          <HeatmapSvg
            title="Biểu đồ nhiệt lịch sử học tập (12 tuần gần nhất)"
            activityDates={store.streak.activityDates}
            days={84}
          />
          <div className="row-wrap" style={{ marginTop: 12 }}>
            <span className="muted small">Tổng bài thi thử: {totalAttempts}</span>
            <span className="muted small">· Đỗ: {passedMocks}</span>
            <span className="muted small">· Bài viết đã lưu: {store.savedWritings.length}</span>
          </div>
        </div>
      </div>

      <section className="stack-md" aria-labelledby="badges-heading">
        <div className="section-head">
          <div>
            <span className="eyebrow">Huy hiệu thành tích</span>
            <h3 id="badges-heading" style={{ margin: '4px 0 0' }}>Bộ sưu tập của bạn</h3>
          </div>
        </div>
        <div className="grid-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`badge-card ${b.earned ? 'is-earned' : 'is-locked'}`}
            >
              <div className="brand-seal" aria-hidden="true">{b.seal}</div>
              <div>
                <strong>{b.title}</strong>
                <p className="muted small">{b.desc}</p>
                <span className="badge-status">
                  {b.earned ? '✓ Đã đạt' : 'Chưa mở khóa'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="card">
        <div className="section-head">
          <div>
            <span className="eyebrow">Sao lưu dữ liệu học tập</span>
            <h3>Xuất & Khôi phục tiến độ</h3>
          </div>
          <div className="row-wrap">
            <button
              type="button"
              className="btn"
              onClick={() => {
                const json = JSON.stringify(store, null, 2);
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `butmac-hsk-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setMsg('Đã tải xuống tệp sao lưu tiến độ.');
              }}
            >
              Xuất sao lưu JSON
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fileRef.current?.click()}
            >
              Nhập sao lưu JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleFileImport}
            />
          </div>
        </div>
        {msg && <p className="muted small" style={{ marginTop: 8 }}>{msg}</p>}
      </div>
    </div>
  );
}
