import { useMemo, useState } from 'react';
import { BarChartSvg } from '../components/SimpleCharts';
import {
  ADMIN_ACCOUNT_UID,
  changeAdminPasswordViaApi,
  deleteAccountAndData,
  isAdminAccount,
  loadSystemSettings,
  registerLocalAccount,
  saveSystemSettings,
  updateAccountRole,
} from '../services/auth';
import { aggregateTraffic, computeStudyScore, toDayBucket } from '../services/analytics';
import {
  deleteCmsItem,
  getMergedGrammar,
  getMergedMocks,
  getMergedReading,
  getMergedSpeaking,
  loadCmsOverrides,
  upsertCmsGrammar,
  upsertCmsMockQuestion,
  upsertCmsReading,
  upsertCmsSpeaking,
  upsertCmsVocab,
} from '../services/cms';
import type {
  ActivityEvent,
  AppTab,
  HskLevel,
  SystemSettings,
  UserAccount,
  UserRole,
  VisitEvent,
} from '../types';
import { loadStoreForUid } from '../utils/storage';

interface AdminViewProps {
  activeAccount: UserAccount | null;
  accounts: UserAccount[];
  visits: VisitEvent[];
  activities: ActivityEvent[];
  onRefreshAccounts: (
    next: UserAccount[],
    auditDetail: string,
    action?: ActivityEvent['action']
  ) => void;
  onToggleAccountStatus: (uid: string) => void;
  onNavigate: (tab: AppTab) => void;
}

type AdminSection = 'overview' | 'learners' | 'cms' | 'settings';
type CmsKind = 'vocab' | 'grammar' | 'reading' | 'speaking' | 'mock';

export function AdminView({
  activeAccount,
  accounts,
  visits,
  activities,
  onRefreshAccounts,
  onToggleAccountStatus,
  onNavigate,
}: AdminViewProps) {
  const isAdmin = isAdminAccount(activeAccount);
  const [section, setSection] = useState<AdminSection>('overview');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Create learner form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('learner');

  // CMS state
  const [cmsKind, setCmsKind] = useState<CmsKind>('vocab');
  const [cmsLevel, setCmsLevel] = useState<HskLevel>(1);
  const [cmsTick, setCmsTick] = useState(0);

  // CMS Vocab fields
  const [vHanzi, setVHanzi] = useState('');
  const [vPinyin, setVPinyin] = useState('');
  const [vMeaning, setVMeaning] = useState('');
  const [vHanViet, setVHanViet] = useState('');

  // CMS Grammar fields
  const [gTitle, setGTitle] = useState('');
  const [gPattern, setGPattern] = useState('');
  const [gExplain, setGExplain] = useState('');

  // CMS Reading fields
  const [rTitleZh, setRTitleZh] = useState('');
  const [rTitleVi, setRTitleVi] = useState('');
  const [rSentenceZh, setRSentenceZh] = useState('');
  const [rSentenceVi, setRSentenceVi] = useState('');

  // CMS Speaking fields
  const [sTitle, setSTitle] = useState('');
  const [sPromptVi, setSPromptVi] = useState('');
  const [sAudioZh, setSAudioZh] = useState('');
  const [sRefZh, setSRefZh] = useState('');

  // CMS Mock question fields
  const [mExamId, setMExamId] = useState('hsk30-l1-set1');
  const [mSection, setMSection] = useState<'listening' | 'reading'>('reading');
  const [mPromptZh, setMPromptZh] = useState('');
  const [mOptA, setMOptA] = useState('');
  const [mOptB, setMOptB] = useState('');
  const [mOptC, setMOptC] = useState('');
  const [mAnsIdx, setMAnsIdx] = useState(0);

  // System settings & password change
  const [sysSettings, setSysSettings] = useState<SystemSettings>(() => loadSystemSettings());
  const [newAdminPass, setNewAdminPass] = useState('');
  const [generatedHashHint, setGeneratedHashHint] = useState('');

  const now = new Date();
  const todayKey = toDayBucket(now);
  const dailyBuckets = useMemo(() => aggregateTraffic(visits, 'daily', now), [visits]);

  const enrichedAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts
      .map((acc) => {
        const st = loadStoreForUid(acc.uid);
        const score = computeStudyScore(st);
        const totalMocks = st.mockAttempts.length;
        return {
          ...acc,
          score: score.totalPoints,
          streak: st.streak.current,
          totalMocks,
        };
      })
      .filter((a) => (roleFilter === 'all' ? true : a.role === roleFilter))
      .filter(
        (a) =>
          !q ||
          a.displayName.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q)
      );
  }, [accounts, search, roleFilter]);

  const metrics = useMemo(() => {
    const learners = accounts.filter((a) => a.role === 'learner');
    const activeToday = accounts.filter((a) => a.lastLoginAt.startsWith(todayKey)).length;
    const withStreak = learners.filter((a) => loadStoreForUid(a.uid).streak.current > 0).length;
    const retentionPct = learners.length ? Math.round((withStreak / learners.length) * 100) : 0;
    const totalMocks = accounts.reduce(
      (sum, a) => sum + loadStoreForUid(a.uid).mockAttempts.length,
      0
    );
    return {
      totalLearners: learners.length,
      activeToday,
      retentionPct,
      totalMocks,
    };
  }, [accounts, todayKey]);

  const cmsOverrides = useMemo(() => loadCmsOverrides(), [cmsTick]);
  const levelExams = useMemo(() => getMergedMocks(cmsLevel), [cmsLevel, cmsTick]);

  if (!isAdmin) {
    return (
      <div className="band stack-md">
        <span className="eyebrow">Khu vực bảo vệ phân quyền (/admin)</span>
        <h1 style={{ margin: 0 }}>Quyền truy cập Quản trị viên</h1>
        <p className="muted">
          Trang quản trị chỉ dành cho tài khoản Quản trị viên đã xác thực hợp lệ. Vui lòng đăng nhập bằng tài khoản Quản trị viên để tiếp tục.
        </p>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('auth')}>
            Đến trang Đăng nhập
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('overview')}>
            Quay về Trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      {activeAccount?.mustChangePassword && (
        <div className="notice notice-warn row-between" role="alert">
          <div>
            <strong>Khuyến nghị bảo mật:</strong> Tài khoản quản trị đang sử dụng mật khẩu khởi tạo. Hãy đổi mật khẩu mới trong mục <em>Cài đặt hệ thống</em>.
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => setSection('settings')}
          >
            Đổi mật khẩu ngay
          </button>
        </div>
      )}

      <div className="page-head">
        <div>
          <span className="eyebrow">Bảng điều khiển Quản trị viên · /admin</span>
          <h1>Quản trị hệ thống Bút Mặc HSK</h1>
        </div>
        <div className="row-wrap">
          {(
            [
              { id: 'overview', label: '1. Tổng quan số liệu' },
              { id: 'learners', label: '2. Quản lý học viên' },
              { id: 'cms', label: '3. Quản lý nội dung (CMS)' },
              { id: 'settings', label: '4. Cài đặt hệ thống' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`btn btn-sm ${section === t.id ? 'btn-primary' : ''}`}
              onClick={() => {
                setSection(t.id);
                setFeedback(null);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`notice ${feedback.kind === 'ok' ? 'notice-ok' : 'notice-err'}`}>
          {feedback.text}
        </div>
      )}

      {section === 'overview' && (
        <div className="stack-lg">
          <dl className="spec-grid">
            <div>
              <dt>Tổng số học viên</dt>
              <dd>{metrics.totalLearners}</dd>
            </div>
            <div>
              <dt>Hoạt động hôm nay</dt>
              <dd>{metrics.activeToday}</dd>
            </div>
            <div>
              <dt>Tỷ lệ duy trì chuỗi (Streak)</dt>
              <dd>{metrics.retentionPct}%</dd>
            </div>
            <div>
              <dt>Tổng lượt thi thử đã ghi nhận</dt>
              <dd>{metrics.totalMocks}</dd>
            </div>
          </dl>

          <div className="band">
            <BarChartSvg
              title="Lượt truy cập & hoạt động 7 ngày gần nhất"
              unit="lượt"
              data={dailyBuckets.slice(-7).map((b) => ({
                key: b.label,
                label: b.label,
                value: b.visits,
              }))}
            />
          </div>
        </div>
      )}

      {section === 'learners' && (
        <div className="stack-lg">
          <section className="band stack-md">
            <div className="row-between">
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Danh sách học viên &amp; Tài khoản</h2>
              <div className="row" style={{ gap: 8 }}>
                <input
                  type="search"
                  className="input"
                  aria-label="Tìm tên hoặc email học viên"
                  placeholder="Tìm tên hoặc email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="select"
                  aria-label="Lọc theo vai trò"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
                >
                  <option value="all">Tất cả vai trò</option>
                  <option value="learner">Học viên</option>
                  <option value="admin">Quản trị</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Học viên</th>
                    <th>Vai trò</th>
                    <th>Chuỗi / Điểm</th>
                    <th>Thi thử</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {enrichedAccounts.map((acc) => (
                    <tr key={acc.uid}>
                      <td>
                        <strong>{acc.displayName}</strong>
                        <div className="muted small">{acc.email}</div>
                      </td>
                      <td>
                        <select
                          className="select"
                          disabled={acc.uid === ADMIN_ACCOUNT_UID}
                          value={acc.role}
                          onChange={(e) => {
                            const updated = updateAccountRole(acc.uid, e.target.value as UserRole);
                            onRefreshAccounts(updated, `Đổi vai trò ${acc.email}`);
                          }}
                        >
                          <option value="learner">Học viên</option>
                          <option value="admin">Quản trị</option>
                        </select>
                      </td>
                      <td>
                        {acc.streak} ngày · {acc.score} đ
                      </td>
                      <td>{acc.totalMocks} lượt</td>
                      <td>
                        <span className={`tag ${acc.status === 'active' ? 'tag-jade' : 'tag-warn'}`}>
                          {acc.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td>
                        <div className="row" style={{ gap: 6 }}>
                          {acc.uid !== ADMIN_ACCOUNT_UID && (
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
                                style={{ color: 'var(--seal)' }}
                                onClick={() => {
                                  const next = deleteAccountAndData(acc.uid);
                                  onRefreshAccounts(next, `Xóa tài khoản ${acc.email}`);
                                }}
                              >
                                Xóa
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="split-2">
            <section className="band stack-md">
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Cấp tài khoản học viên mới</h3>
              <form
                className="stack-sm"
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const created = await registerLocalAccount({
                      displayName: newName,
                      email: newEmail,
                      password: newPass,
                      confirmPassword: newPass,
                      consentAccepted: true,
                      termsAccepted: true,
                      ageConfirmed: true,
                      role: newRole,
                      autoSignIn: false,
                    });
                    onRefreshAccounts([created, ...accounts], `Tạo tài khoản ${created.email}`);
                    setNewName('');
                    setNewEmail('');
                    setNewPass('');
                    setFeedback({ kind: 'ok', text: `Đã tạo tài khoản ${created.email}.` });
                  } catch (err) {
                    setFeedback({
                      kind: 'err',
                      text: err instanceof Error ? err.message : 'Không thể tạo tài khoản.',
                    });
                  }
                }}
              >
                <input
                  type="text"
                  className="input"
                  aria-label="Họ tên học viên mới"
                  placeholder="Họ tên"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
                <input
                  type="email"
                  className="input"
                  aria-label="Email học viên mới"
                  placeholder="Email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                />
                <input
                  type="password"
                  className="input"
                  aria-label="Mật khẩu học viên mới"
                  placeholder="Mật khẩu mạnh (>=8 ký tự, Hoa, thường, số)"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  required
                />
                <select
                  className="select"
                  aria-label="Vai trò tài khoản mới"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                >
                  <option value="learner">Học viên</option>
                  <option value="admin">Quản trị viên</option>
                </select>
                <button type="submit" className="btn btn-primary btn-sm">
                  Tạo tài khoản
                </button>
              </form>
            </section>

            <section className="band stack-md">
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Nhật ký đăng nhập &amp; Hoạt động gần đây</h3>
              <ul className="check-list" style={{ maxHeight: 260, overflowY: 'auto' }}>
                {activities.slice(0, 20).map((act) => (
                  <li key={act.id} className="check-row">
                    <div>
                      <strong>{act.displayName}</strong> — {act.detail}
                      <div className="muted small">
                        {new Date(act.timestamp).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {section === 'cms' && (
        <div className="stack-lg">
          <div className="band stack-md">
            <div className="row-between">
              <div className="row-wrap">
                {(
                  [
                    { id: 'vocab', label: 'Từ vựng' },
                    { id: 'grammar', label: 'Ngữ pháp' },
                    { id: 'reading', label: 'Bài đọc' },
                    { id: 'speaking', label: 'Luyện nói / Audio' },
                    { id: 'mock', label: 'Câu hỏi thi thử' },
                  ] as const
                ).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    className={`chip ${cmsKind === k.id ? 'is-active' : ''}`}
                    onClick={() => setCmsKind(k.id)}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
              <select
                className="select"
                value={cmsLevel}
                onChange={(e) => setCmsLevel(Number(e.target.value) as HskLevel)}
              >
                {([1, 2, 3, 4, 5, 6] as HskLevel[]).map((lv) => (
                  <option key={lv} value={lv}>
                    HSK {lv}
                  </option>
                ))}
              </select>
            </div>

            {cmsKind === 'vocab' && (
              <div className="stack-md">
                <form
                  className="grid-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    upsertCmsVocab({
                      id: `cms-v-${Date.now().toString(36)}`,
                      level: cmsLevel,
                      lesson: 1,
                      hanzi: vHanzi,
                      pinyin: vPinyin,
                      pos: 'Từ bổ sung',
                      radical: '',
                      hanViet: vHanViet || '',
                      meaningVi: vMeaning,
                      meaningEn: vMeaning,
                      exampleZh: `${vHanzi}很有用。`,
                      examplePy: `${vPinyin} hěn yǒuyòng.`,
                      exampleVi: `${vMeaning} rất hữu ích.`,
                    });
                    setVHanzi('');
                    setVPinyin('');
                    setVMeaning('');
                    setVHanViet('');
                    setCmsTick((t) => t + 1);
                    setFeedback({ kind: 'ok', text: `Đã thêm từ vựng vào HSK ${cmsLevel}.` });
                  }}
                >
                  <input className="input" aria-label="Chữ Hán" placeholder="Chữ Hán (VD: 坚持)" value={vHanzi} onChange={(e) => setVHanzi(e.target.value)} required />
                  <input className="input" aria-label="Pinyin" placeholder="Pinyin (VD: jiānchí)" value={vPinyin} onChange={(e) => setVPinyin(e.target.value)} required />
                  <input className="input" aria-label="Nghĩa tiếng Việt" placeholder="Nghĩa tiếng Việt" value={vMeaning} onChange={(e) => setVMeaning(e.target.value)} required />
                  <input className="input" aria-label="Âm Hán Việt" placeholder="Âm Hán Việt (tùy chọn)" value={vHanViet} onChange={(e) => setVHanViet(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm">
                    + Thêm từ vựng HSK {cmsLevel}
                  </button>
                </form>
                <div className="stack-xs">
                  <strong>Từ vựng CMS đã thêm ({cmsOverrides.vocab.filter((v) => v.level === cmsLevel).length}):</strong>
                  {cmsOverrides.vocab
                    .filter((v) => v.level === cmsLevel)
                    .map((v) => (
                      <div key={v.id} className="check-row">
                        <span>
                          <strong>{v.hanzi}</strong> ({v.pinyin}) — {v.meaningVi}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            deleteCmsItem(v.id);
                            setCmsTick((t) => t + 1);
                          }}
                        >
                          Xóa
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {cmsKind === 'grammar' && (
              <div className="stack-md">
                <form
                  className="stack-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    upsertCmsGrammar({
                      id: `cms-g-${Date.now().toString(36)}`,
                      level: cmsLevel,
                      title: gTitle,
                      pattern: gPattern,
                      explanation: gExplain,
                      examples: [
                        {
                          zh: `我们学习「${gPattern}」。`,
                          py: 'Wǒmen xuéxí ...',
                          vi: `Ví dụ minh họa cho ${gTitle}.`,
                        },
                      ],
                      commonMistake: {
                        wrong: 'Dùng sai trật tự câu',
                        right: gPattern,
                        note: 'Chú ý trật tự thành phần câu khi sử dụng mẫu này.',
                      },
                      quiz: {
                        prompt: `Cấu trúc đúng của mẫu ${gTitle} là gì?`,
                        options: [gPattern, 'Không xác định', 'Ngược lại'],
                        answerIndex: 0,
                        explanation: `Mẫu chuẩn là ${gPattern}.`,
                      },
                    });
                    setGTitle('');
                    setGPattern('');
                    setGExplain('');
                    setCmsTick((t) => t + 1);
                    setFeedback({ kind: 'ok', text: `Đã lưu mẫu ngữ pháp HSK ${cmsLevel}.` });
                  }}
                >
                  <input className="input" aria-label="Tiêu đề ngữ pháp" placeholder="Tiêu đề ngữ pháp" value={gTitle} onChange={(e) => setGTitle(e.target.value)} required />
                  <input className="input" aria-label="Công thức ngữ pháp" placeholder="Công thức (VD: A + 比 + B + Adj)" value={gPattern} onChange={(e) => setGPattern(e.target.value)} required />
                  <textarea className="input" aria-label="Giải thích ngữ pháp" placeholder="Giải thích ngắn gọn" value={gExplain} onChange={(e) => setGExplain(e.target.value)} required />
                  <button type="submit" className="btn btn-primary btn-sm">
                    + Lưu ngữ pháp HSK {cmsLevel}
                  </button>
                </form>
                <div className="stack-xs">
                  {getMergedGrammar(cmsLevel).map((g) => (
                    <div key={g.id} className="check-row">
                      <span>
                        <strong>{g.title}</strong> ({g.pattern})
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          deleteCmsItem(g.id);
                          setCmsTick((t) => t + 1);
                        }}
                      >
                        Xóa / Ẩn
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsKind === 'reading' && (
              <div className="stack-md">
                <form
                  className="stack-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    upsertCmsReading({
                      id: `cms-r-${Date.now().toString(36)}`,
                      level: cmsLevel,
                      titleZh: rTitleZh,
                      titlePy: rTitleZh,
                      titleVi: rTitleVi,
                      topic: 'Bổ sung CMS',
                      sentences: [{ zh: rSentenceZh, py: rSentenceZh, vi: rSentenceVi }],
                      keyWords: [],
                      questions: [
                        {
                          id: `cms-rq-${Date.now().toString(36)}`,
                          promptZh: rTitleZh,
                          promptVi: `Nội dung chính của bài "${rTitleVi}" là gì?`,
                          options: [rSentenceVi, 'Không liên quan', 'Chưa rõ'],
                          answerIndex: 0,
                          explanation: `Theo bài đọc: ${rSentenceVi}.`,
                        },
                      ],
                    });
                    setRTitleZh('');
                    setRTitleVi('');
                    setRSentenceZh('');
                    setRSentenceVi('');
                    setCmsTick((t) => t + 1);
                    setFeedback({ kind: 'ok', text: `Đã thêm bài đọc HSK ${cmsLevel}.` });
                  }}
                >
                  <input className="input" aria-label="Tiêu đề bài đọc tiếng Trung" placeholder="Tiêu đề tiếng Trung" value={rTitleZh} onChange={(e) => setRTitleZh(e.target.value)} required />
                  <input className="input" aria-label="Tiêu đề bài đọc tiếng Việt" placeholder="Tiêu đề tiếng Việt" value={rTitleVi} onChange={(e) => setRTitleVi(e.target.value)} required />
                  <textarea className="input" aria-label="Nội dung bài đọc tiếng Trung" placeholder="Nội dung tiếng Trung" value={rSentenceZh} onChange={(e) => setRSentenceZh(e.target.value)} required />
                  <textarea className="input" aria-label="Bản dịch bài đọc tiếng Việt" placeholder="Bản dịch tiếng Việt" value={rSentenceVi} onChange={(e) => setRSentenceVi(e.target.value)} required />
                  <button type="submit" className="btn btn-primary btn-sm">
                    + Lưu bài đọc HSK {cmsLevel}
                  </button>
                </form>
                <div className="stack-xs">
                  {getMergedReading(cmsLevel).map((r) => (
                    <div key={r.id} className="check-row">
                      <span>
                        <strong>{r.titleZh}</strong> — {r.titleVi}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          deleteCmsItem(r.id);
                          setCmsTick((t) => t + 1);
                        }}
                      >
                        Xóa / Ẩn
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsKind === 'speaking' && (
              <div className="stack-md">
                <form
                  className="stack-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    upsertCmsSpeaking({
                      id: `cms-s-${Date.now().toString(36)}`,
                      level: cmsLevel,
                      kind: 'repeat',
                      title: sTitle,
                      instruction: 'Nghe mẫu và đọc lại rõ từng thanh điệu.',
                      audioZh: sAudioZh,
                      audioPy: sAudioZh,
                      promptVi: sPromptVi,
                      referenceZh: sRefZh || sAudioZh,
                      referencePy: sRefZh || sAudioZh,
                      prepSeconds: 10,
                      speakSeconds: 20,
                    });
                    setSTitle('');
                    setSPromptVi('');
                    setSAudioZh('');
                    setSRefZh('');
                    setCmsTick((t) => t + 1);
                    setFeedback({ kind: 'ok', text: `Đã thêm bài luyện nói/audio HSK ${cmsLevel}.` });
                  }}
                >
                  <input className="input" aria-label="Tên bài luyện nói" placeholder="Tên bài luyện nói" value={sTitle} onChange={(e) => setSTitle(e.target.value)} required />
                  <input className="input" aria-label="Câu audio tiếng Trung" placeholder="Câu audio tiếng Trung" value={sAudioZh} onChange={(e) => setSAudioZh(e.target.value)} required />
                  <input className="input" aria-label="Gợi ý nghĩa tiếng Việt" placeholder="Gợi ý nghĩa tiếng Việt" value={sPromptVi} onChange={(e) => setSPromptVi(e.target.value)} required />
                  <input className="input" aria-label="Câu đáp chuẩn" placeholder="Câu đáp chuẩn (để trống nếu giống câu audio)" value={sRefZh} onChange={(e) => setSRefZh(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm">
                    + Lưu bài nói/audio HSK {cmsLevel}
                  </button>
                </form>
                <div className="stack-xs">
                  {getMergedSpeaking(cmsLevel).map((s) => (
                    <div key={s.id} className="check-row">
                      <span>
                        <strong>{s.title}</strong> — {s.audioZh}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          deleteCmsItem(s.id);
                          setCmsTick((t) => t + 1);
                        }}
                      >
                        Xóa / Ẩn
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsKind === 'mock' && (
              <div className="stack-md">
                <form
                  className="stack-sm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const targetExam = levelExams.find((ex) => ex.id === mExamId) ?? levelExams[0];
                    if (!targetExam) return;
                    upsertCmsMockQuestion(targetExam.id, {
                      id: `cms-mq-${Date.now().toString(36)}`,
                      section: mSection,
                      promptZh: mPromptZh,
                      options: [mOptA, mOptB, mOptC],
                      answerIndex: mAnsIdx,
                      explanation: `Đáp án đúng là lựa chọn ${String.fromCharCode(65 + mAnsIdx)}.`,
                    });
                    setMPromptZh('');
                    setMOptA('');
                    setMOptB('');
                    setMOptC('');
                    setCmsTick((t) => t + 1);
                    setFeedback({ kind: 'ok', text: `Đã thêm câu hỏi vào đề ${targetExam.title}.` });
                  }}
                >
                  <div className="grid-2">
                    <select className="select" value={mExamId} onChange={(e) => setMExamId(e.target.value)}>
                      {levelExams.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.title} ({ex.standard})
                        </option>
                      ))}
                    </select>
                    <select className="select" value={mSection} onChange={(e) => setMSection(e.target.value as 'listening' | 'reading')}>
                      <option value="reading">Phần Đọc hiểu</option>
                      <option value="listening">Phần Nghe hiểu</option>
                    </select>
                  </div>
                  <input className="input" aria-label="Câu hỏi thi thử tiếng Trung" placeholder="Câu hỏi tiếng Trung" value={mPromptZh} onChange={(e) => setMPromptZh(e.target.value)} required />
                  <div className="grid-3">
                    <input className="input" aria-label="Đáp án A" placeholder="Đáp án A" value={mOptA} onChange={(e) => setMOptA(e.target.value)} required />
                    <input className="input" aria-label="Đáp án B" placeholder="Đáp án B" value={mOptB} onChange={(e) => setMOptB(e.target.value)} required />
                    <input className="input" aria-label="Đáp án C" placeholder="Đáp án C" value={mOptC} onChange={(e) => setMOptC(e.target.value)} required />
                  </div>
                  <select className="select" value={mAnsIdx} onChange={(e) => setMAnsIdx(Number(e.target.value))}>
                    <option value={0}>Đáp án đúng: A</option>
                    <option value={1}>Đáp án đúng: B</option>
                    <option value={2}>Đáp án đúng: C</option>
                  </select>
                  <button type="submit" className="btn btn-primary btn-sm">
                    + Thêm câu hỏi thi thử
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {section === 'settings' && (
        <div className="split-2">
          <section className="band stack-md">
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Thời gian hết hạn phiên (Auto-Logout)</h2>
            <div className="field">
              <label htmlFor="ttl-learner">Thời gian không thao tác — Học viên (phút)</label>
              <input
                id="ttl-learner"
                type="number"
                min={5}
                max={180}
                className="input"
                value={sysSettings.learnerIdleMinutes}
                onChange={(e) =>
                  setSysSettings((s) => ({ ...s, learnerIdleMinutes: Number(e.target.value) }))
                }
              />
            </div>
            <div className="field">
              <label htmlFor="ttl-admin">Thời gian không thao tác — Quản trị viên (phút)</label>
              <input
                id="ttl-admin"
                type="number"
                min={5}
                max={60}
                className="input"
                value={sysSettings.adminIdleMinutes}
                onChange={(e) =>
                  setSysSettings((s) => ({ ...s, adminIdleMinutes: Number(e.target.value) }))
                }
              />
            </div>
            <label className="check-label">
              <input
                type="checkbox"
                checked={sysSettings.requireAdminPasswordChange}
                onChange={(e) =>
                  setSysSettings((s) => ({
                    ...s,
                    requireAdminPasswordChange: e.target.checked,
                  }))
                }
              />
              <span>Nhắc đổi mật khẩu quản trị khi đăng nhập lần đầu</span>
            </label>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                const saved = saveSystemSettings(sysSettings);
                setSysSettings(saved);
                setFeedback({
                  kind: 'ok',
                  text: `Đã lưu cấu hình phiên: Học viên ${saved.learnerIdleMinutes} phút · Quản trị ${saved.adminIdleMinutes} phút.`,
                });
              }}
            >
              Lưu cấu hình phiên
            </button>
          </section>

          <section className="band stack-md">
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Đổi mật khẩu Quản trị viên</h2>
            <p className="muted small" style={{ margin: 0 }}>
              Mật khẩu mới sẽ được băm an toàn qua máy chủ và tạo mã hash để cập nhật biến môi trường `ADMIN_PASSWORD_HASH`.
            </p>
            <form
              className="stack-sm"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await changeAdminPasswordViaApi(newAdminPass);
                  setGeneratedHashHint(res.newPasswordHash);
                  setNewAdminPass('');
                  setFeedback({ kind: 'ok', text: res.message });
                } catch (err) {
                  setFeedback({
                    kind: 'err',
                    text: err instanceof Error ? err.message : 'Không thể đổi mật khẩu quản trị.',
                  });
                }
              }}
            >
              <input
                type="password"
                className="input"
                aria-label="Mật khẩu quản trị mới"
                placeholder="Mật khẩu quản trị mới (>= 10 ký tự)"
                value={newAdminPass}
                onChange={(e) => setNewAdminPass(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Cập nhật mật khẩu Quản trị
              </button>
            </form>
            {generatedHashHint && (
              <div className="callout-soft small">
                <strong>ADMIN_PASSWORD_HASH mới:</strong>
                <div style={{ wordBreak: 'break-all', marginTop: 4 }}>{generatedHashHint}</div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
