import { useMemo, useState } from 'react';
import type { ActivityAction, ActivityEvent, UserAccount, VisitEvent } from '../types';
import {
  aggregateTraffic,
  toDayBucket,
  toMonthBucket,
  toWeekBucket,
  type TrafficPeriod,
} from '../services/analytics';
import { isFirebaseConfigured } from '../services/firebase';
import { BarChartSvg } from '../components/SimpleCharts';

interface AnalyticsViewProps {
  visits: VisitEvent[];
  activities: ActivityEvent[];
  accounts: UserAccount[];
  activeUid: string;
  isAdmin: boolean;
  onToggleAccountStatus: (uid: string) => void;
  onNavigateAdmin: () => void;
}

const ACTION_LABELS: Record<ActivityAction, string> = {
  register: 'Đăng ký tài khoản',
  login: 'Đăng nhập',
  logout: 'Đăng xuất',
  consent_accepted: 'Đồng ý Chính sách bảo mật',
  status_changed: 'Đổi trạng thái tài khoản',
  role_changed: 'Đổi vai trò tài khoản',
  account_deleted: 'Xóa tài khoản & dữ liệu',
  data_exported: 'Xuất dữ liệu JSON',
  goal_set: 'Thiết lập mục tiêu học',
  admin_action: 'Thao tác Quản trị Admin',
  grammar_done: 'Hoàn thành ngữ pháp',
  reading_done: 'Hoàn thành bài đọc',
  writing_saved: 'Lưu bài viết 方格纸',
  mock_completed: 'Nộp bài thi thử',
  level_switch: 'Chuyển cấp độ HSK',
};

export function AnalyticsView({
  visits,
  activities,
  accounts,
  activeUid,
  isAdmin,
  onToggleAccountStatus,
  onNavigateAdmin,
}: AnalyticsViewProps) {
  const [period, setPeriod] = useState<TrafficPeriod>('daily');
  const [activityFilter, setActivityFilter] = useState<'all' | 'auth' | 'study'>('all');

  const scopedVisits = useMemo(
    () => (isAdmin ? visits : visits.filter((v) => v.uid === activeUid)),
    [visits, isAdmin, activeUid]
  );
  const scopedActivities = useMemo(
    () => (isAdmin ? activities : activities.filter((a) => a.uid === activeUid)),
    [activities, isAdmin, activeUid]
  );

  const now = new Date();
  const todayKey = toDayBucket(now);
  const weekKey = toWeekBucket(now);
  const monthKey = toMonthBucket(now);

  const visitsToday = scopedVisits.filter((v) => v.day === todayKey).length;
  const visitsWeek = scopedVisits.filter((v) => v.week === weekKey).length;
  const visitsMonth = scopedVisits.filter((v) => v.month === monthKey).length;
  const uniqueMonth = new Set(scopedVisits.filter((v) => v.month === monthKey).map((v) => v.uid)).size;

  const buckets = useMemo(() => aggregateTraffic(scopedVisits, period, now), [scopedVisits, period]);

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'all') return scopedActivities;
    if (activityFilter === 'auth') {
      return scopedActivities.filter((a) =>
        [
          'register',
          'login',
          'logout',
          'consent_accepted',
          'status_changed',
          'role_changed',
          'account_deleted',
          'data_exported',
          'admin_action',
        ].includes(a.action)
      );
    }
    return scopedActivities.filter((a) =>
      [
        'goal_set',
        'grammar_done',
        'reading_done',
        'writing_saved',
        'mock_completed',
        'level_switch',
      ].includes(a.action)
    );
  }, [scopedActivities, activityFilter]);

  const firebaseConnected = isFirebaseConfigured();

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>
            {isAdmin
              ? 'Kiểm soát lượng truy cập & Hoạt động tài khoản'
              : 'Nhật ký học tập & Hoạt động cá nhân'}
          </h1>
          <p className="page-meta">
            {firebaseConnected
              ? 'Đang ghi nhận thực tế và đồng bộ lên Cloud Firestore.'
              : 'Đang hiển thị số liệu truy cập và nhật ký hoạt động thực tế ghi nhận trên trình duyệt này (không dùng số liệu giả lập).'}
          </p>
        </div>
      </div>

      <section className="band stack-md" aria-labelledby="traffic-heading">
        <div className="row-between">
          <h2 id="traffic-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
            Thống kê lượng truy cập theo ngày / tuần / tháng
          </h2>
          <div className="row" role="tablist" aria-label="Chọn chu kỳ thống kê truy cập">
            {(
              [
                { id: 'daily', label: 'Hằng ngày (14 ngày)' },
                { id: 'weekly', label: 'Hằng tuần (8 tuần)' },
                { id: 'monthly', label: 'Hằng tháng (6 tháng)' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={period === item.id}
                className={`btn btn-sm ${period === item.id ? 'btn-primary' : ''}`}
                onClick={() => setPeriod(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <dl className="spec-grid">
          <div>
            <dt>Lượt truy cập hôm nay ({todayKey})</dt>
            <dd>{visitsToday} lượt</dd>
          </div>
          <div>
            <dt>Lượt truy cập tuần này ({weekKey})</dt>
            <dd>{visitsWeek} lượt</dd>
          </div>
          <div>
            <dt>Lượt truy cập tháng này ({monthKey})</dt>
            <dd>{visitsMonth} lượt</dd>
          </div>
          <div>
            <dt>Tài khoản/phiên duy nhất trong tháng</dt>
            <dd>{uniqueMonth}</dd>
          </div>
        </dl>

        <BarChartSvg
          title={`Biểu đồ lượt truy cập ${period}`}
          unit="lượt"
          accent="seal"
          data={buckets.map((b) => ({
            key: b.key,
            label: b.label,
            value: b.visits,
            sublabel: `${b.uniqueUsers} tài khoản/phiên`,
          }))}
        />

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mốc thời gian</th>
                <th>Số lượt truy cập</th>
                <th>Tài khoản / phiên duy nhất</th>
              </tr>
            </thead>
            <tbody>
              {[...buckets].reverse().slice(0, 8).map((b) => (
                <tr key={b.key}>
                  <td>{b.key}</td>
                  <td>
                    <strong>{b.visits}</strong>
                  </td>
                  <td>{b.uniqueUsers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="band stack-md" aria-labelledby="accounts-control-heading">
        <div className="row-between">
          <h2 id="accounts-control-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
            Danh sách &amp; Kiểm soát tài khoản ({accounts.length})
          </h2>
          {isAdmin && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onNavigateAdmin}>
              Mở trang Quản trị Admin đầy đủ
            </button>
          )}
        </div>

        {!isAdmin ? (
          <div className="notice">
            Danh sách và quyền khóa/mở khóa tài khoản chỉ hiển thị cho <strong>Quản trị viên (Admin)</strong> theo nguyên tắc phân quyền bảo vệ dữ liệu cá nhân (Luật 91/2025/QH15).
          </div>
        ) : accounts.length === 0 ? (
          <p className="page-meta" style={{ margin: 0 }}>
            Chưa có tài khoản nào đăng ký trên trình duyệt này. Vào mục <strong>Tài khoản</strong> để tạo tài khoản học tập.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Học viên</th>
                  <th>Phương thức</th>
                  <th>Chính sách bảo mật</th>
                  <th>Phiên đăng nhập</th>
                  <th>Trạng thái</th>
                  <th>Điều khiển</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.uid}>
                    <td>
                      <strong>{acc.displayName}</strong>
                      <div className="page-meta" style={{ margin: 0 }}>
                        {acc.email}
                      </div>
                    </td>
                    <td>{acc.provider.toUpperCase()}</td>
                    <td>
                      <span className="tag tag-jade">Đã đồng ý</span>
                      <div className="page-meta" style={{ margin: '2px 0 0' }}>
                        {acc.privacyConsentVersion} ·{' '}
                        {new Date(acc.privacyConsentAt).toLocaleDateString('vi-VN')}
                      </div>
                    </td>
                    <td>
                      {acc.loginCount} lượt
                      <div className="page-meta" style={{ margin: 0 }}>
                        Gần nhất: {new Date(acc.lastLoginAt).toLocaleString('vi-VN')}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`tag ${acc.status === 'active' ? 'tag-jade' : 'tag-seal'}`}
                      >
                        {acc.status === 'active' ? 'Đang hoạt động' : 'Đang tạm khóa'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onToggleAccountStatus(acc.uid)}
                      >
                        {acc.status === 'active' ? 'Tạm khóa' : 'Mở khóa'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="band stack-md" aria-labelledby="activity-log-heading">
        <div className="row-between">
          <h2 id="activity-log-heading" style={{ margin: 0, fontSize: '1.12rem' }}>
            Nhật ký hoạt động tài khoản ({filteredActivities.length})
          </h2>
          <div className="row" role="group" aria-label="Lọc nhật ký hoạt động">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'auth', label: 'Xác thực & Bảo mật' },
                { id: 'study', label: 'Học tập & Thi thử' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${activityFilter === f.id ? 'btn-primary' : ''}`}
                aria-pressed={activityFilter === f.id}
                onClick={() => setActivityFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <p className="page-meta" style={{ margin: 0 }}>
            Chưa có sự kiện nào trong nhóm lọc này.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Tài khoản</th>
                  <th>Hành động</th>
                  <th>Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivities.slice(0, 30).map((ev) => (
                  <tr key={ev.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {new Date(ev.timestamp).toLocaleString('vi-VN')}
                    </td>
                    <td>{ev.displayName}</td>
                    <td>
                      <span className="tag">{ACTION_LABELS[ev.action]}</span>
                    </td>
                    <td>{ev.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
