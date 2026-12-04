import { PRIVACY_POLICY_VERSION } from '../services/auth';
import type { AppTab } from '../types';

interface PrivacyViewProps {
  onNavigate: (tab: AppTab) => void;
}

export function PrivacyView({ onNavigate }: PrivacyViewProps) {
  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Chính sách bảo mật &amp; Thỏa thuận người dùng</h1>
          <p className="page-meta">
            Phiên bản áp dụng: <strong>{PRIVACY_POLICY_VERSION}</strong> · Cập nhật lần cuối: 04/12/2026
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('auth')}>
          Quay lại Đăng ký / Đăng nhập
        </button>
      </div>

      <article className="band stack-md">
        <section className="stack-sm">
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>1. Thông tin chúng tôi ghi nhận</h2>
          <p style={{ margin: 0 }}>
            Khi bạn đăng ký tài khoản trên <strong>Bút Mặc HSK</strong> (qua Email, Google hoặc Apple), hệ thống ghi nhận:
          </p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Thông tin định danh cơ bản: tên hiển thị, địa chỉ email và phương thức đăng nhập (Email, Google hoặc Apple).</li>
            <li>Bằng chứng chấp thuận thỏa thuận bảo mật: mã phiên bản chính sách và thời điểm xác nhận đồng ý.</li>
            <li>Dữ liệu học tập: trạng thái từ vựng HSK 1–6, điểm ngữ pháp, bài đọc, bản nháp/bài viết trên giấy ô vuông và lịch sử điểm thi thử.</li>
            <li>Nhật ký kỹ thuật phục vụ thống kê &amp; bảo mật tài khoản: mốc thời gian phiên truy cập theo ngày/tuần/tháng và lịch sử thao tác học tập.</li>
          </ul>
        </section>

        <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>2. Mục đích sử dụng dữ liệu</h2>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Duy trì tiến độ học tập riêng biệt cho từng tài khoản trên 6 cấp độ HSK.</li>
            <li>Tổng hợp bảng xếp hạng học tập minh bạch theo công thức điểm công khai và vẽ biểu đồ tiến trình thi thử.</li>
            <li>Thống kê lượng truy cập hằng ngày, hằng tuần, hằng tháng và phát hiện hoạt động bất thường của tài khoản.</li>
            <li>Không bán, không chia sẻ dữ liệu cá nhân cho bên thứ ba phục vụ quảng cáo.</li>
          </ul>
        </section>

        <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>3. Nơi lưu trữ &amp; Bảo vệ mật khẩu</h2>
          <p style={{ margin: 0 }}>
            Ở chế độ mặc định trên trình duyệt (chưa gắn cấu hình máy chủ Firebase), toàn bộ tài khoản và tiến độ học nằm cục bộ trong <code>localStorage</code> thiết bị của bạn; mật khẩu email được băm SHA-256 kèm mã muối riêng (không lưu văn bản thuần). Khi quản trị viên kích hoạt Firebase Authentication &amp; Cloud Firestore, xác thực Google/Apple và dữ liệu đồng bộ được quản lý trực tiếp qua hạ tầng mã hóa HTTPS của Google Firebase.
          </p>
        </section>

        <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>4. Quyền kiểm soát của người dùng</h2>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Xem toàn bộ nhật ký hoạt động tài khoản của mình tại mục <strong>Quản trị &amp; Truy cập</strong>.</li>
            <li>Xuất bản sao lưu dữ liệu học tập dạng tệp JSON hoặc xóa toàn bộ dữ liệu cục bộ bất kỳ lúc nào tại mục <strong>Tiến độ</strong>.</li>
            <li>Thu hồi quyền truy cập Google/Apple bất cứ lúc nào từ trang quản lý bảo mật tài khoản Google hoặc Apple ID của bạn.</li>
          </ul>
        </section>

        <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>5. Điều kiện bắt buộc khi đăng ký</h2>
          <p style={{ margin: 0 }}>
            Người dùng bắt buộc đọc và đánh dấu xác nhận đồng ý với Chính sách bảo mật này trước khi hoàn tất đăng ký tài khoản mới (bao gồm cả đăng ký bằng Email, Google và Apple). Việc đăng ký không thể thực hiện nếu chưa có xác nhận đồng ý.
          </p>
        </section>
      </article>
    </div>
  );
}
