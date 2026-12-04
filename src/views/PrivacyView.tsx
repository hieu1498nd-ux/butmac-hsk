import { useState } from 'react';
import { PRIVACY_POLICY_VERSION, TERMS_OF_SERVICE_VERSION } from '../services/auth';
import type { AppTab } from '../types';

interface PrivacyViewProps {
  onNavigate: (tab: AppTab) => void;
}

export function PrivacyView({ onNavigate }: PrivacyViewProps) {
  const [docTab, setDocTab] = useState<'privacy' | 'terms'>('privacy');

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>Chính sách Bảo vệ Dữ liệu Cá nhân &amp; Điều khoản Sử dụng</h1>
          <p className="page-meta">
            Áp dụng cho website <strong>butmachsk.vercel.app</strong> · Phiên bản:{' '}
            <strong>{PRIVACY_POLICY_VERSION}</strong> · Hiệu lực từ: 04/12/2026
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('auth')}>
          Quay lại Đăng nhập / Đăng ký
        </button>
      </div>

      <div className="row" role="tablist" aria-label="Chọn văn bản pháp lý">
        <button
          type="button"
          role="tab"
          aria-selected={docTab === 'privacy'}
          className={`btn ${docTab === 'privacy' ? 'btn-primary' : ''}`}
          onClick={() => setDocTab('privacy')}
        >
          1. Chính sách Bảo vệ Dữ liệu Cá nhân ({PRIVACY_POLICY_VERSION})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={docTab === 'terms'}
          className={`btn ${docTab === 'terms' ? 'btn-primary' : ''}`}
          onClick={() => setDocTab('terms')}
        >
          2. Điều khoản Sử dụng &amp; Quy chế Website ({TERMS_OF_SERVICE_VERSION})
        </button>
      </div>

      {docTab === 'privacy' ? (
        <article className="band stack-md">
          <div className="notice notice-ok">
            <strong>Căn cứ pháp lý Việt Nam:</strong> Văn bản này được xây dựng đối chiếu theo{' '}
            <strong>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</strong> (có hiệu lực từ 01/01/2026),{' '}
            <strong>Nghị định 13/2023/NĐ-CP</strong> về bảo vệ dữ liệu cá nhân,{' '}
            <strong>Luật An ninh mạng số 24/2018/QH14</strong>,{' '}
            <strong>Nghị định 147/2024/NĐ-CP</strong> về quản lý dịch vụ Internet và thông tin trên mạng,{' '}
            <strong>Luật Giao dịch điện tử số 20/2023/QH15</strong> và{' '}
            <strong>Luật Bảo vệ quyền lợi người tiêu dùng số 19/2023/QH15</strong>.
          </div>

          <section className="stack-sm">
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 1. Chủ thể kiểm soát &amp; Đầu mối bảo vệ dữ liệu cá nhân (DPO)
            </h2>
            <p style={{ margin: 0 }}>
              Nền tảng học tiếng Trung trực tuyến <strong>Bút Mặc HSK (butmachsk.vercel.app)</strong> là Bên Kiểm soát và Xử lý dữ liệu cá nhân đối với thông tin do người dùng cung cấp khi đăng ký, đăng nhập và học tập. Mọi yêu cầu thực hiện quyền chủ thể dữ liệu, khiếu nại hoặc báo cáo sự cố an toàn thông tin vui lòng gửi về đầu mối phụ trách bảo vệ dữ liệu: <code>privacy@butmachsk.io</code> (tiếp nhận và phản hồi trong vòng <strong>72 giờ</strong>).
            </p>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 2. Phân loại dữ liệu cá nhân được thu thập (Nguyên tắc tối thiểu hóa)
            </h2>
            <p style={{ margin: 0 }}>
              Website chỉ thu thập <strong>dữ liệu cá nhân cơ bản</strong> cần thiết trực tiếp cho hoạt động học tập;{' '}
              <strong>không thu thập dữ liệu cá nhân nhạy cảm</strong> (như số định danh công dân/CCCD, dữ liệu sức khỏe, sinh trắc học, vị trí GPS chính xác, tài chính ngân hàng):
            </p>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong>Thông tin tài khoản:</strong> Tên hiển thị, địa chỉ email, phương thức xác thực (Email / Google / Apple), vai trò tài khoản và mã băm mật khẩu (SHA-256 + muối).</li>
              <li><strong>Bằng chứng đồng ý hợp lệ (Consent Record):</strong> Phiên bản Điều khoản &amp; Chính sách đã chấp thuận, thời điểm xác nhận đồng ý (ISO-8601), trạng thái xác nhận độ tuổi (≥16 tuổi hoặc có giám hộ) và tùy chọn nhận thông báo.</li>
              <li><strong>Dữ liệu học tập:</strong> Mục tiêu điểm số &amp; thời gian học, trạng thái thuộc từ vựng HSK 1–6, điểm ngữ pháp, bài đọc, bản nháp/bài viết giấy ô vuông, điểm luyện nói và lịch sử đề thi thử HSK 2.0 / 3.0.</li>
              <li><strong>Nhật ký kỹ thuật &amp; an ninh:</strong> Mốc thời gian truy cập theo ngày/tuần/tháng và lịch sử thao tác tài khoản để phòng chống truy cập trái phép và thống kê vận hành.</li>
            </ul>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 3. Mục đích xử lý, Thời hạn lưu trữ &amp; Cam kết không thương mại hóa dữ liệu
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Cung cấp đúng lộ trình học cá nhân hóa theo mục tiêu điểm số &amp; thời gian người học đã thiết lập.</li>
              <li>Lưu giữ lịch sử học tập riêng biệt theo tài khoản, tính điểm bảng xếp hạng minh bạch và vẽ biểu đồ tiến bộ thi thử.</li>
              <li>Đảm bảo an ninh hệ thống, phát hiện đăng nhập bất thường và thực hiện nghĩa vụ tuân thủ theo yêu cầu hợp pháp của cơ quan nhà nước có thẩm quyền.</li>
              <li><strong>Thời hạn lưu trữ:</strong> Dữ liệu được lưu trong suốt thời gian tài khoản còn hoạt động và sẽ bị xóa vĩnh viễn ngay khi người dùng thực hiện chức năng “Xóa tài khoản” hoặc yêu cầu bằng văn bản (trừ dữ liệu buộc lưu theo quy định pháp luật về an ninh mạng, nếu có).</li>
              <li><strong>Cam kết tuyệt đối:</strong> Nghiêm cấm mua bán, trao đổi hoặc chuyển giao dữ liệu cá nhân cho bên thứ ba vì mục đích quảng cáo hoặc trái pháp luật.</li>
            </ul>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 4. Sự đồng ý của chủ thể dữ liệu &amp; Bảo vệ trẻ em dưới 16 tuổi
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Việc đồng ý xử lý dữ liệu được thực hiện bằng hành vi đánh dấu chủ động (Opt-in), không đánh dấu mặc định trước, tách bạch rõ ràng giữa mục đích thiết yếu và mục đích nhận thông báo tùy chọn.</li>
              <li>Người dùng từ đủ <strong>16 tuổi trở lên</strong> có quyền tự xác nhận đồng ý. Đối với học viên dưới 16 tuổi (từ đủ 7 tuổi trở lên), việc đăng ký phải có sự đồng ý của cả học viên và cha mẹ hoặc người giám hộ hợp pháp theo Điều 20 Nghị định 13/2023/NĐ-CP và Luật 91/2025/QH15.</li>
              <li>Thông báo Cookie / Lưu trữ cục bộ cho phép người dùng lựa chọn chỉ lưu trữ thiết yếu phục vụ phiên học hoặc cho phép thống kê cải tiến chất lượng học.</li>
            </ul>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 5. Quyền của chủ thể dữ liệu cá nhân (11 quyền theo pháp luật Việt Nam)
            </h2>
            <p style={{ margin: 0 }}>
              Người dùng trên <strong>butmachsk.vercel.app</strong> được đảm bảo đầy đủ các quyền sau: (1) Quyền được biết; (2) Quyền đồng ý; (3) Quyền truy cập, xem và chỉnh sửa dữ liệu; (4) Quyền rút lại sự đồng ý; (5) Quyền xóa dữ liệu; (6) Quyền hạn chế xử lý dữ liệu; (7) Quyền cung cấp dữ liệu (xuất tệp JSON trực tiếp); (8) Quyền phản đối xử lý dữ liệu; (9) Quyền khiếu nại, tố cáo, khởi kiện; (10) Quyền yêu cầu bồi thường thiệt hại; (11) Quyền tự bảo vệ.
            </p>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 6. Biện pháp bảo vệ kỹ thuật &amp; Ứng phó sự cố dữ liệu
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Mã hóa đường truyền bằng giao thức HTTPS/TLS; băm mật khẩu người dùng bằng thuật toán SHA-256 kèm muối riêng biệt.</li>
              <li>Phân quyền truy cập chặt chẽ theo vai trò (RBAC: Học viên / Quản trị viên), ghi nhận nhật ký kiểm toán mọi thao tác quản trị.</li>
              <li>Trường hợp phát hiện sự cố vi phạm quy định bảo vệ dữ liệu cá nhân, quản trị viên cam kết khắc phục khẩn cấp, thông báo tới người dùng bị ảnh hưởng và cơ quan chuyên trách bảo vệ dữ liệu cá nhân (Cục A05 — Bộ Công an) trong thời hạn <strong>72 giờ</strong> theo đúng quy định pháp luật.</li>
            </ul>
          </section>
        </article>
      ) : (
        <article className="band stack-md">
          <section className="stack-sm">
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 1. Phạm vi dịch vụ &amp; Chấp nhận điều khoản
            </h2>
            <p style={{ margin: 0 }}>
              <strong>Bút Mặc HSK (butmachsk.vercel.app)</strong> cung cấp công cụ tự học tiếng Trung trực tuyến (từ vựng chuẩn HSK 3.0 &amp; 2.0, ngữ pháp, đọc hiểu, luyện viết giấy ô vuông, nghe nói và phòng thi thử mô phỏng). Bằng việc đánh dấu đồng ý khi đăng ký hoặc đăng nhập, người dùng xác lập thỏa thuận điện tử có giá trị ràng buộc theo Luật Giao dịch điện tử số 20/2023/QH15.
            </p>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 2. Trách nhiệm bảo mật tài khoản người dùng
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Người dùng chịu trách nhiệm cung cấp địa chỉ email hợp lệ, đặt mật khẩu mạnh (tối thiểu 8 ký tự gồm chữ và số) và giữ bí mật thông tin đăng nhập.</li>
              <li>Không sử dụng chung tài khoản Quản trị viên hoặc mạo danh cá nhân/tổ chức khác khi tham gia bảng xếp hạng.</li>
              <li>Thông báo ngay cho quản trị viên (<code>admin@butmachsk.io</code>) nếu phát hiện truy cập trái phép.</li>
            </ul>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 3. Các hành vi bị nghiêm cấm (Luật An ninh mạng &amp; NĐ 147/2024/NĐ-CP)
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Lợi dụng nền tảng để phát tán nội dung vi phạm pháp luật Việt Nam, xuyên tạc lịch sử, xúc phạm danh dự nhân phẩm tổ chức/cá nhân.</li>
              <li>Tấn công kỹ thuật, khai thác lỗ hổng, dò quét mật khẩu, can thiệp trái phép vào dữ liệu người dùng khác hoặc làm sai lệch bảng xếp hạng.</li>
              <li>Sao chép, thu thập hàng loạt dữ liệu trái phép hoặc sử dụng học liệu cho mục đích thương mại khi chưa có văn bản chấp thuận của chủ sở hữu bản quyền.</li>
            </ul>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 4. Quyền sở hữu trí tuệ &amp; Miễn trừ trách nhiệm thi cử
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Giao diện, mã nguồn, hệ thống luyện viết 方格纸 và bộ bài tập biên soạn trên <strong>butmachsk.vercel.app</strong> được bảo hộ theo Luật Sở hữu trí tuệ. Các bộ từ điển nguồn mở (CC-CEDICT, complete-hsk-vocabulary, hanviet-pinyin-wordlist) được ghi nhận nguồn đầy đủ theo giấy phép MIT / CC BY-SA 4.0.</li>
              <li>Các đề thi thử trên website mang tính chất <strong>mô phỏng ôn luyện</strong> theo khung chuẩn HSK 2.0 và HSK 3.0, không thay thế chứng chỉ chính thức do Trung tâm Hợp tác Giao lưu Ngôn ngữ giữa Trung Quốc và Nước ngoài (CLEC / CTI) cấp.</li>
            </ul>
          </section>

          <section className="stack-sm" style={{ paddingTop: 12, borderTop: '1px solid var(--rule)' }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Điều 5. Biện pháp xử lý vi phạm &amp; Giải quyết tranh chấp
            </h2>
            <p style={{ margin: 0 }}>
              Quản trị viên có quyền tạm khóa hoặc chấm dứt tài khoản vi phạm nghiêm trọng các quy định tại Điều 2 và Điều 3. Mọi tranh chấp phát sinh được ưu tiên giải quyết bằng thương lượng trên tinh thần thiện chí; trường hợp không đạt thỏa thuận sẽ giải quyết theo pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.
            </p>
          </section>
        </article>
      )}
    </div>
  );
}
