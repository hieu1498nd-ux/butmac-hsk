import { useMemo, useState } from 'react';
import type {
  ActivityEvent,
  AppTab,
  UserAccount,
  UserRole,
  VisitEvent,
} from '../types';
import {
  changeAccountPassword,
  DEFAULT_ADMIN_UID,
  deleteAccountAndData,
  isAdminAccount,
  registerLocalAccount,
  updateAccountRole,
} from '../services/auth';
import { aggregateTraffic, computeStudyScore, toDayBucket, toMonthBucket } from '../services/analytics';
import { loadStoreForUid } from '../utils/storage';
import { MOCK_EXAMS_HSK2, MOCK_EXAMS_HSK3 } from '../data/mocks';
import { HSK2_TOTAL_WORDS } from '../data/vocabLoader';
import { BarChartSvg } from '../components/SimpleCharts';

interface AdminViewProps {
  activeAccount: UserAccount | null;
  accounts: UserAccount[];
  visits: VisitEvent[];
  activities: ActivityEvent[];
  onRefreshAccounts: (next: UserAccount[], auditDetail: string, action?: ActivityEvent['action']) => void;
  onToggleAccountStatus: (uid: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export function AdminView({
  activeAccount,
  accounts,
  visits,
  activities,
  onRefreshAccounts,
  onToggleAccountStatus,
  onNavigate,
}: AdminViewProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('learner');
  const [adminPassNew, setAdminPassNew] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pendingDeleteUid, setPendingDeleteUid] = useState<string | null>(null);

  const isAdmin = isAdminAccount(activeAccount);
  const now = new Date();
  const todayKey = toDayBucket(now);
  const monthKey = toMonthBucket(now);

  const dailyBuckets = useMemo(() => aggregateTraffic(visits, 'daily', now), [visits]);

  const enrichedAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts
      .filter((a) => {
        if (roleFilter !== 'all' && a.role !== roleFilter) return false;
        if (!q) return true;
        return (
          a.displayName.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.uid.toLowerCase().includes(q)
        );
      })
      .map((acc) => {
        const st = loadStoreForUid(acc.uid);
        const score = computeStudyScore(st);
        return { acc, score, store: st };
      });
  }, [accounts, search, roleFilter]);

  if (!isAdmin) {
    return (
      <div className="stack-lg">
        <div className="page-head">
          <div>
            <h1>Khu vực Quản trị Website (Admin Only)</h1>
            <p className="page-meta">
              Trang này được bảo vệ theo cơ chế phân quyền vai trò (RBAC) trên butmachsk.vercel.app.
            </p>
          </div>
        </div>
        <section className="band stack-md">
          <div className="notice notice-err">
            <strong>Quyền truy cập bị từ chối:</strong> Chỉ tài khoản có vai trò{' '}
            <strong>Quản trị viên (ADMIN)</strong> mới được phép quản lý người dùng, xuất dữ liệu kiểm toán và cấu hình website.
          </div>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('auth')}>
              Đăng nhập tài khoản Quản trị viên
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('overview')}>
              Quay về Tổng quan
            </button>
          </div>
        </section>
      </div>
    );
  }

  const totalLearners = accounts.filter((a) => a.role === 'learner').length;
  const totalAdmins = accounts.filter((a) => a.role === 'admin').length;
  const suspendedCount = accounts.filter((a) => a.status === 'suspended').length;
  const visitsToday = visits.filter((v) => v.day === todayKey).length;
  const visitsMonth = visits.filter((v) => v.month === monthKey).length;

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const created = await registerLocalAccount({
        displayName: newName,
        email: newEmail,
        password: newPass,
        consentAccepted: true,
        termsAccepted: true,
        ageConfirmed: true,
        role: newRole,
        autoSignIn: false,
      });
      const updated = [created, ...accounts];
      onRefreshAccounts(
        updated,
        `Admin tạo mới tài khoản ${created.email} (vai trò: ${created.role.toUpperCase()})`,
        'admin_action'
      );
      setNewName('');
      setNewEmail('');
      setNewPass('');
      setFeedback({
        kind: 'ok',
        text: `Đã tạo tài khoản ${created.displayName} (${created.email}) với vai trò ${created.role.toUpperCase()}.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể tạo tài khoản.',
      });
    }
  };

  const handleRoleToggle = (acc: UserAccount) => {
    const nextRole: UserRole = acc.role === 'admin' ? 'learner' : 'admin';
    const updated = updateAccountRole(acc.uid, nextRole);
    onRefreshAccounts(
      updated,
      `Đổi vai trò tài khoản ${acc.email} → ${nextRole.toUpperCase()}`,
      'role_changed'
    );
    setFeedback({
      kind: 'ok',
      text: `Đã chuyển vai trò của ${acc.displayName} thành ${nextRole === 'admin' ? 'Quản trị viên' : 'Học viên'}.`,
    });
  };

  const handleDeleteUser = (acc: UserAccount) => {
    try {
      const updated = deleteAccountAndData(acc.uid);
      setPendingDeleteUid(null);
      onRefreshAccounts(
        updated,
        `Admin xóa vĩnh viễn tài khoản & dữ liệu của ${acc.email}`,
        'account_deleted'
      );
      setFeedback({
        kind: 'ok',
        text: `Đã xóa vĩnh viễn tài khoản ${acc.email} cùng toàn bộ dữ liệu học tập cục bộ.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể xóa tài khoản.',
      });
    }
  };

  const handleExportUserJson = (acc: UserAccount) => {
    const payload = {
      exportedBy: activeAccount?.email,
      exportedAt: new Date().toISOString(),
      account: { ...acc, passwordHash: '[REDACTED]' },
      studyData: loadStoreForUid(acc.uid),
      activities: activities.filter((a) => a.uid === acc.uid),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `butmachsk-user-${acc.uid}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onRefreshAccounts(accounts, `Admin xuất hồ sơ dữ liệu JSON của ${acc.email}`, 'data_exported');
  };

  const handleExportSystemReport = () => {
    const payload = {
      domain: 'https://butmachsk.vercel.app',
      exportedAt: new Date().toISOString(),
      exportedBy: activeAccount?.email,
      summary: {
        totalAccounts: accounts.length,
        totalAdmins,
        totalLearners,
        suspendedCount,
        visitsToday,
        visitsMonth,
        totalWords: HSK2_TOTAL_WORDS,
        mockExamsHsk3: MOCK_EXAMS_HSK3.length,
        mockExamsHsk2: MOCK_EXAMS_HSK2.length,
      },
      accounts: accounts.map((a) => ({ ...a, passwordHash: '[REDACTED]' })),
      recentActivities: activities.slice(0, 100),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `butmachsk-admin-report-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onRefreshAccounts(accounts, 'Admin xuất báo cáo tổng hợp hệ thống JSON', 'data_exported');
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccount) return;
    setFeedback(null);
    try {
      const updated = await changeAccountPassword(activeAccount.uid, adminPassNew);
      onRefreshAccounts(updated, `Admin đổi mật khẩu đăng nhập cho ${activeAccount.email}`, 'admin_action');
      setAdminPassNew('');
      setFeedback({ kind: 'ok', text: 'Đã cập nhật mật khẩu Quản trị viên thành công (đã băm SHA-256).' });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không thể đổi mật khẩu.',
      });
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <div className="row" style={{ marginBottom: 4 }}>
            <span className="tag tag-seal">QUẢN TRỊ HỆ THỐNG</span>
            <span className="tag">butmachsk.vercel.app</span>
          </div>
          <h1>Bảng Quản trị Website &amp; Dữ liệu Người dùng</h1>
          <p className="page-meta">
            Đang đăng nhập quyền Admin: <strong>{activeAccount?.displayName}</strong> ({activeAccount?.email}).
          </p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={handleExportSystemReport}>
            Xuất báo cáo quản trị (JSON)
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('analytics')}>
            Xem thống kê truy cập chi tiết
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`notice ${feedback.kind === 'ok' ? 'notice-ok' : 'notice-err'}`} role="status">
          {feedback.text}
        </div>
      )}

      {/* System KPI Overview */}
      <section className="band stack-md" aria-label="Tổng quan vận hành hệ thống">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Tổng quan hệ thống &amp; Học liệu</h2>
        <dl className="spec-grid">
          <div>
            <dt>Tổng tài khoản</dt>
            <dd>
              {accounts.length} ({totalAdmins} Admin · {totalLearners} Học viên)
            </dd>
          </div>
          <div>
            <dt>Tài khoản đang khóa</dt>
            <dd>{suspendedCount}</dd>
          </div>
          <div>
            <dt>Lượt truy cập hôm nay / tháng</dt>
            <dd>
              {visitsToday} / {visitsMonth} lượt
            </dd>
          </div>
          <div>
            <dt>Kho dữ liệu học tập</dt>
            <dd>
              {HSK2_TOTAL_WORDS.toLocaleString('vi-VN')} từ · {MOCK_EXAMS_HSK3.length + MOCK_EXAMS_HSK2.length} đề thi thử
            </dd>
          </div>
        </dl>

        <BarChartSvg
          title="Lưu lượng truy cập 14 ngày gần nhất (butmachsk.vercel.app)"
          unit="lượt"
          accent="jade"
          data={dailyBuckets.map((b) => ({
            key: b.key,
            label: b.label,
            value: b.visits,
            sublabel: `${b.uniqueUsers} phiên`,
          }))}
        />
      </section>

      {/* User Data Management Table */}
      <section className="band stack-md" aria-labelledby="admin-users-heading">
        <div className="row-between">
          <h2 id="admin-users-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Quản lý tài khoản &amp; Dữ liệu học viên ({enrichedAccounts.length}/{accounts.length})
          </h2>
          <div className="row">
            <input
              type="search"
              className="input"
              style={{ minWidth: 220 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, email hoặc UID..."
              aria-label="Tìm kiếm tài khoản người dùng"
            />
            <select
              className="select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
              aria-label="Lọc theo vai trò"
            >
              <option value="all">Tất cả vai trò</option>
              <option value="admin">Quản trị viên (Admin)</option>
              <option value="learner">Học viên (Learner)</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tài khoản</th>
                <th>Vai trò</th>
                <th>Tiến độ học &amp; Thi thử</th>
                <th>Đồng ý pháp lý</th>
                <th>Trạng thái</th>
                <th>Hành động quản trị</th>
              </tr>
            </thead>
            <tbody>
              {enrichedAccounts.map(({ acc, score }) => {
                const isRoot = acc.uid === DEFAULT_ADMIN_UID;
                return (
                  <tr key={acc.uid}>
                    <td>
                      <strong>{acc.displayName}</strong>{' '}
                      {isRoot && <span className="tag tag-seal">Root</span>}
                      <div className="page-meta" style={{ margin: 0 }}>
                        {acc.email} · {acc.provider.toUpperCase()}
                      </div>
                      <div className="page-meta" style={{ margin: 0, fontSize: '0.78rem' }}>
                        Đăng nhập: {acc.loginCount} lượt · Gần nhất:{' '}
                        {new Date(acc.lastLoginAt).toLocaleString('vi-VN')}
                      </div>
                    </td>
                    <td>
                      <span className={`tag ${acc.role === 'admin' ? 'tag-seal' : 'tag-slate'}`}>
                        {acc.role === 'admin' ? 'ADMIN' : 'Học viên'}
                      </span>
                    </td>
                    <td>
                      <div>
                        <strong>{score.totalPoints} điểm</strong> · {score.vocabMastered} từ thuộc
                      </div>
                      <div className="page-meta" style={{ margin: 0 }}>
                        Viết {score.writingsSaved} bài · Thi {score.mockCount} lượt (TB {score.avgMockScore}%)
                      </div>
                    </td>
                    <td>
                      <span className="tag tag-jade">{acc.privacyConsentVersion}</span>
                      <div className="page-meta" style={{ margin: '2px 0 0', fontSize: '0.78rem' }}>
                        {new Date(acc.privacyConsentAt).toLocaleDateString('vi-VN')} ·{' '}
                        {acc.marketingOptIn ? 'Nhận tin' : 'Chỉ thiết yếu'}
                      </div>
                    </td>
                    <td>
                      <span className={`tag ${acc.status === 'active' ? 'tag-jade' : 'tag-seal'}`}>
                        {acc.status === 'active' ? 'Hoạt động' : 'Tạm khóa'}
                      </span>
                    </td>
                    <td>
                      <div className="row" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleExportUserJson(acc)}
                        >
                          Xuất JSON
                        </button>
                        {!isRoot && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => onToggleAccountStatus(acc.uid)}
                            >
                              {acc.status === 'active' ? 'Khóa' : 'Mở khóa'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => handleRoleToggle(acc)}
                            >
                              {acc.role === 'admin' ? 'Hạ Học viên' : 'Cấp Admin'}
                            </button>
                            {pendingDeleteUid === acc.uid ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-primary"
                                  onClick={() => handleDeleteUser(acc)}
                                >
                                  Xác nhận xóa
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm"
                                  onClick={() => setPendingDeleteUid(null)}
                                >
                                  Hủy
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => setPendingDeleteUid(acc.uid)}
                              >
                                Xóa
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Admin Tools: Create Account & Change Admin Password */}
      <div className="split-equal">
        <section className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Tạo tài khoản mới (Học viên / Cộng tác viên Admin)</h2>
          <form className="stack-sm" onSubmit={handleCreateAccount}>
            <div className="field">
              <label htmlFor="admin-new-name">Tên hiển thị</label>
              <input
                id="admin-new-name"
                type="text"
                className="input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Lan Anh"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="admin-new-email">Email</label>
              <input
                id="admin-new-email"
                type="email"
                className="input"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="hocvien@gmail.com"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="admin-new-pass">Mật khẩu khởi tạo (≥8 ký tự gồm chữ &amp; số)</label>
              <input
                id="admin-new-pass"
                type="text"
                className="input"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Ví dụ: ButMac2026!"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="admin-new-role">Vai trò</label>
              <select
                id="admin-new-role"
                className="select"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
              >
                <option value="learner">Học viên (Learner)</option>
                <option value="admin">Quản trị viên (Admin)</option>
              </select>
            </div>
            <div>
              <button type="submit" className="btn btn-primary btn-sm">
                Tạo tài khoản
              </button>
            </div>
          </form>
        </section>

        <section className="band stack-md">
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Bảo mật tài khoản Quản trị viên</h2>
          <p className="page-meta" style={{ margin: 0 }}>
            Khuyến nghị đổi mật khẩu mặc định ngay sau lần đăng nhập đầu tiên. Mật khẩu được băm bằng SHA-256 kèm mã muối riêng.
          </p>
          <form className="stack-sm" onSubmit={handleChangeAdminPassword}>
            <div className="field">
              <label htmlFor="admin-pass-change">Mật khẩu Admin mới (≥8 ký tự gồm chữ &amp; số)</label>
              <input
                id="admin-pass-change"
                type="password"
                className="input"
                value={adminPassNew}
                onChange={(e) => setAdminPassNew(e.target.value)}
                placeholder="Nhập mật khẩu mới mạnh hơn..."
                required
              />
            </div>
            <div>
              <button type="submit" className="btn btn-jade btn-sm">
                Cập nhật mật khẩu Admin
              </button>
            </div>
          </form>

          <div className="notice" style={{ marginTop: 'auto' }}>
            <strong>Tuân thủ pháp lý:</strong> Mọi thao tác quản trị (cấp quyền, khóa, xuất dữ liệu, xóa tài khoản) đều được lưu vết trong Nhật ký Kiểm toán bên dưới.
          </div>

          <details style={{ paddingTop: 8, borderTop: '1px solid var(--rule)' }}>
            <summary style={{ cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
              Tùy chọn nâng cao (Quản trị viên): Nối cửa sổ OAuth Google/Apple qua Firebase
            </summary>
            <p className="page-meta" style={{ margin: '6px 0 0' }}>
              Mặc định học viên vào thẳng bằng nhập Gmail / Apple ID 1 bước. Nếu muốn bật thêm cửa sổ popup OAuth đồng bộ Cloud Firestore, thêm 4 biến <code>VITE_FIREBASE_API_KEY</code>, <code>VITE_FIREBASE_AUTH_DOMAIN</code>, <code>VITE_FIREBASE_PROJECT_ID</code>, <code>VITE_FIREBASE_APP_ID</code> trên Vercel và bật Google/Apple trong Firebase Console.
            </p>
          </details>
        </section>
      </div>

      {/* Audit Log */}
      <section className="band stack-md" aria-labelledby="admin-audit-heading">
        <h2 id="admin-audit-heading" style={{ margin: 0, fontSize: '1.08rem' }}>
          Nhật ký kiểm toán hệ thống ({activities.length} sự kiện gần nhất)
        </h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Tài khoản</th>
                <th>Loại sự kiện</th>
                <th>Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {activities.slice(0, 25).map((ev) => (
                <tr key={ev.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(ev.timestamp).toLocaleString('vi-VN')}
                  </td>
                  <td>{ev.displayName}</td>
                  <td>
                    <span className="tag">{ev.action}</span>
                  </td>
                  <td>{ev.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
