/* Shared localStorage database & banking rule engine for ABC Mobile + Operations Portal */
(function (global) {
  const KEY = "abc_bank_live_v1";

  function nowStr(offsetMin = 0) {
    const d = new Date(Date.now() + offsetMin * 60000);
    const pad = n => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function genId(prefix) {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    const ymd = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const rand = String(Math.floor(100000 + Math.random() * 900000));
    return `${prefix}-${ymd}-${rand}`;
  }

  function genAcct() {
    return "1019" + String(Math.floor(100000 + Math.random() * 900000));
  }

  function defaultData() {
    return {
      params: {
        OTP_TTL_SEC: 120,
        OTP_MAX_RETRY: 5,
        OTP_RESEND_COOLDOWN: 60,
        DRAFT_RETENTION_DAYS: 7,
        OCR_MAX_RETRY: 3,
        EKYC_LOCK_HOURS: 24,
        SUPPLEMENT_DAYS: 3,
        REVIEW_SLA_HOURS: 4,
      },
      rules: {
        ekycMinScore: 0.85,
        routeCifConflict: true,
        routeFreelanceAml: true,
        requireTier2ForAml: true,
      },
      users: [
        { username: "binh.tt", fullName: "Trần Thị Bình", role: "Nhân viên vận hành", roleKey: "ops", queues: "Vận hành, KYC – Định danh", active: true },
        { username: "cuong.lv", fullName: "Lê Văn Cường", role: "Kiểm soát viên (Cấp 2)", roleKey: "sup", queues: "KYC – Định danh, AML / Rủi ro, Phê duyệt cấp 2", active: true },
        { username: "huy.nq", fullName: "Ngô Quang Huy", role: "Quản trị hệ thống", roleKey: "admin", queues: "Toàn hệ thống", active: true },
        { username: "linh.nt", fullName: "Nguyễn Thùy Linh", role: "Chăm sóc khách hàng", roleKey: "cs", queues: "Tra cứu & Hỗ trợ", active: false },
      ],
      rbac: {
        CASE_APPROVE: { name: "Phê duyệt hồ sơ", ops: true, sup: true, cs: false, admin: false },
        CASE_APPROVE_L2: { name: "Phê duyệt cấp 2 (AML/PEP)", ops: false, sup: true, cs: false, admin: false },
        PII_FULL: { name: "Xem đầy đủ dữ liệu nhạy cảm", ops: true, sup: true, cs: false, admin: false },
        CORE_RECONCILE: { name: "Đối soát Core Banking", ops: true, sup: true, cs: false, admin: false },
        USER_ADMIN: { name: "Quản lý người dùng & Phân quyền", ops: false, sup: false, cs: false, admin: true },
        PARAM_ADMIN: { name: "Cấu hình tham số & Danh mục", ops: false, sup: false, cs: false, admin: true },
      },
      catalogs: {
        "Lý do từ chối": [
          { code: "R01", name: "Giấy tờ định danh không hợp lệ", customerText: "Ngân hàng chưa thể xác minh giấy tờ tùy thân của Quý khách.", active: true },
          { code: "R02", name: "Thông tin không khớp", customerText: "Thông tin đăng ký chưa khớp với dữ liệu định danh.", active: true },
          { code: "R03", name: "Không đáp ứng chính sách AML/KYC", customerText: "Hồ sơ chưa đáp ứng điều kiện mở tài khoản trực tuyến.", active: true },
          { code: "R04", name: "Nghi ngờ giả mạo danh tính", customerText: "Hồ sơ chưa thể xác minh danh tính. Vui lòng liên hệ chi nhánh.", active: true },
        ],
        "Nội dung bổ sung": [
          { code: "S01", name: "Chụp lại ảnh CCCD", customerText: "Vui lòng chụp rõ 4 góc mặt trước và mặt sau CCCD bản gốc.", active: true },
          { code: "S02", name: "Cập nhật địa chỉ liên hệ", customerText: "Vui lòng ghi đầy đủ số nhà, tên đường, phường/xã đang cư trú.", active: true },
          { code: "S03", name: "Xác nhận thông tin CIF", customerText: "Vui lòng xác nhận thông tin thay đổi so với hồ sơ trước đây.", active: true },
        ],
        "Mẫu thông báo": [
          { code: "TPL-OK", name: "Mở tài khoản thành công", customerText: "Số tài khoản {account} đã sẵn sàng trên ABC Mobile.", active: true },
          { code: "TPL-SUP", name: "Yêu cầu bổ sung hồ sơ", customerText: "Hồ sơ {appId} cần bổ sung thông tin trong 3 ngày làm việc.", active: true },
          { code: "TPL-REJ", name: "Từ chối hồ sơ", customerText: "Hồ sơ {appId} chưa được chấp thuận. Liên hệ 1900 xxxx để hỗ trợ.", active: true },
        ],
        "Phiên bản điều khoản": [
          { code: "DK-TKTT-2026.1", name: "Điều khoản mở và sử dụng TKTT", customerText: "Áp dụng từ 01/01/2026 cho kênh ABC Mobile.", active: true },
          { code: "DK-DLCN-2026.1", name: "Thông báo xử lý dữ liệu cá nhân", customerText: "Tuân thủ Nghị định 13/2023/NĐ-CP.", active: true },
        ],
      },
      cifs: [
        { cif: "CIF0023456", fullName: "PHẠM MINH TUẤN", cccd: "001088045122", phone: "0912000441", address: "Số 18 Hoàng Quốc Việt, Cầu Giấy, Hà Nội", accounts: 0 },
        { cif: "CIF0098123", fullName: "NGUYỄN VĂN AN", cccd: "001095012345", phone: "0912345678", address: "Số 12 ngõ 34 Láng Hạ, Đống Đa, Hà Nội", accounts: 1 },
      ],
      applications: [
        {
          id: "APP-20261201-000009",
          phone: "0912889103",
          fullName: "PHẠM MINH TUẤN",
          dob: "02/11/1988",
          gender: "Nam",
          cccd: "001088045122",
          issueDate: "10/05/2021",
          expiryDate: "02/11/2038",
          issuePlace: "Cục Cảnh sát QLHC về TTXH",
          permAddress: "Số 18 Hoàng Quốc Việt, Cầu Giấy, Hà Nội",
          contactAddress: "Tòa nhà Keangnam, Nam Từ Liêm, Hà Nội",
          email: "tuan.pham88@gmail.com",
          job: "Kỹ sư / CNTT",
          company: "FPT Software",
          position: "Senior Developer",
          purpose: "Nhận lương",
          status: "UNDER_REVIEW",
          queue: "KYC – Định danh",
          tier2: false,
          owner: "Lê Văn Cường",
          reason: "Thông tin khác dữ liệu CIF hiện hữu",
          slaText: "Quá 53p",
          slaType: "over",
          cif: "CIF0023456",
          accountNumber: "",
          ekycScore: 0.93,
          ekycSession: "EK-20261201-000009",
          createdAt: "01/12/2026 09:37",
          updatedAt: "01/12/2026 09:42",
          activated: false,
          password: "",
          balance: 0,
          supplementItems: [],
          supplementNote: "",
          rejectReason: "",
          history: [
            { at: "01/12/2026 09:42", actor: "Lê Văn Cường", action: "Nhận xử lý hồ sơ", detail: "Hàng đợi KYC – Định danh" },
            { at: "01/12/2026 09:37", actor: "Hệ thống", action: "Chuyển xử lý thủ công", detail: "SUBMITTED → UNDER_REVIEW · Khác dữ liệu CIF0023456" },
            { at: "01/12/2026 09:36", actor: "ABC Mobile", action: "Khách hàng gửi hồ sơ", detail: "DRAFT → SUBMITTED" },
          ],
        },
        {
          id: "APP-20261201-000012",
          phone: "0988741290",
          fullName: "NGUYỄN THỊ LAN ANH",
          dob: "18/07/1992",
          gender: "Nữ",
          cccd: "034192008411",
          issueDate: "22/08/2021",
          expiryDate: "18/07/2032",
          issuePlace: "Cục Cảnh sát QLHC về TTXH",
          permAddress: "45 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
          contactAddress: "45 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
          email: "lananh.ng@gmail.com",
          job: "Kinh doanh tự do",
          company: "Hộ kinh doanh Lan Anh",
          position: "Chủ cửa hàng",
          purpose: "Giao dịch cá nhân",
          status: "UNDER_REVIEW",
          queue: "AML / Rủi ro",
          tier2: true,
          owner: "Trần Thị Bình",
          reason: "Cảnh báo AML/PEP – cần rà soát tăng cường",
          slaText: "Còn 45p",
          slaType: "warn",
          cif: "",
          accountNumber: "",
          ekycScore: 0.96,
          ekycSession: "EK-20261201-000012",
          createdAt: "01/12/2026 11:15",
          updatedAt: "01/12/2026 11:20",
          activated: false,
          password: "",
          balance: 0,
          supplementItems: [],
          supplementNote: "",
          rejectReason: "",
          history: [
            { at: "01/12/2026 11:20", actor: "Trần Thị Bình", action: "Nhận xử lý hồ sơ", detail: "Hàng đợi AML / Rủi ro (yêu cầu Cấp 2)" },
            { at: "01/12/2026 11:15", actor: "Hệ thống", action: "Chuyển xử lý thủ công", detail: "Cảnh báo AML/PEP" },
          ],
        },
        {
          id: "APP-20261201-000017",
          phone: "0909887123",
          fullName: "TRẦN MINH KHÔI",
          dob: "05/04/1991",
          gender: "Nam",
          cccd: "079091005412",
          issueDate: "14/03/2022",
          expiryDate: "05/04/2036",
          issuePlace: "Cục Cảnh sát QLHC về TTXH",
          permAddress: "120 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
          contactAddress: "120 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
          email: "khoi.tran@gmail.com",
          job: "Nhân viên văn phòng",
          company: "Công ty CP Minh Long",
          position: "Trưởng nhóm",
          purpose: "Nhận lương",
          status: "PENDING_CORE_CONFIRMATION",
          queue: "Kỹ thuật – Đối soát Core",
          tier2: false,
          owner: "Chưa nhận",
          reason: "Timeout khi gọi Core Banking openAccount",
          slaText: "Quá 1g10p",
          slaType: "over",
          cif: "",
          accountNumber: "",
          requestId: "REQ-20261201-000017",
          coreRetries: 1,
          ekycScore: 0.95,
          ekycSession: "EK-20261201-000017",
          createdAt: "01/12/2026 13:10",
          updatedAt: "01/12/2026 13:18",
          activated: false,
          password: "",
          balance: 0,
          supplementItems: [],
          supplementNote: "",
          rejectReason: "",
          history: [
            { at: "01/12/2026 13:18", actor: "Hệ thống", action: "Timeout Core Banking", detail: "REQ-20261201-000017 → PENDING_CORE_CONFIRMATION" },
          ],
        },
        {
          id: "APP-20261201-000004",
          phone: "0918445902",
          fullName: "LÊ THỊ KIM NGÂN",
          dob: "20/09/1995",
          gender: "Nữ",
          cccd: "048195002641",
          issueDate: "09/11/2021",
          expiryDate: "20/09/2035",
          issuePlace: "Cục Cảnh sát QLHC về TTXH",
          permAddress: "24 Bạch Đằng, Hải Châu, Đà Nẵng",
          contactAddress: "Đà Nẵng",
          email: "ngan.le@gmail.com",
          job: "Nhân viên văn phòng",
          company: "VNPT Đà Nẵng",
          position: "Chuyên viên",
          purpose: "Giao dịch cá nhân",
          status: "NEED_MORE_INFO",
          queue: "Vận hành",
          tier2: false,
          owner: "Trần Thị Bình",
          reason: "Địa chỉ liên hệ chưa đầy đủ",
          slaText: "Tạm dừng – chờ KH",
          slaType: "pause",
          cif: "",
          accountNumber: "",
          ekycScore: 0.91,
          ekycSession: "EK-20261201-000004",
          createdAt: "01/12/2026 08:20",
          updatedAt: "01/12/2026 10:05",
          activated: false,
          password: "",
          balance: 0,
          supplementItems: ["Chụp lại ảnh CCCD", "Bổ sung / cập nhật địa chỉ liên hệ"],
          supplementNote: "Vui lòng ghi rõ số nhà, tên đường, phường/xã nơi đang sinh sống.",
          rejectReason: "",
          history: [
            { at: "01/12/2026 10:05", actor: "Trần Thị Bình", action: "Yêu cầu bổ sung", detail: "UNDER_REVIEW → NEED_MORE_INFO" },
          ],
        },
        {
          id: "APP-20261201-000123",
          phone: "0912345678",
          fullName: "NGUYỄN VĂN AN",
          dob: "12/03/1995",
          gender: "Nam",
          cccd: "001095012345",
          issueDate: "15/06/2021",
          expiryDate: "12/03/2035",
          issuePlace: "Cục Cảnh sát QLHC về TTXH",
          permAddress: "Số 12 ngõ 34 Láng Hạ, Đống Đa, Hà Nội",
          contactAddress: "25 Kim Mã, phường Kim Mã, quận Ba Đình, Hà Nội",
          email: "nguyenvanan@gmail.com",
          job: "Nhân viên văn phòng",
          company: "Công ty TNHH Công nghệ Việt",
          position: "Chuyên viên phân tích nghiệp vụ",
          purpose: "Nhận lương",
          status: "COMPLETED",
          queue: "Tự động (STP)",
          tier2: false,
          owner: "Hệ thống",
          reason: "Chấp thuận tự động",
          slaText: "Hoàn tất 7p",
          slaType: "ok",
          cif: "CIF0098123",
          accountNumber: "1019482913",
          ekycScore: 0.97,
          ekycSession: "EK-20261201-000123",
          createdAt: "01/12/2026 09:41",
          updatedAt: "01/12/2026 09:52",
          activated: true,
          password: "AbcBank@2026",
          balance: 15850000,
          dailyLimit: 50000000,
          pots: [
            { id: "POT-1", name: "Quỹ dự phòng", target: 20000000, saved: 8500000 },
            { id: "POT-2", name: "Du lịch Đà Lạt", target: 10000000, saved: 4200000 },
          ],
          contacts: [
            { name: "Nguyễn Minh Đức", acct: "1019 998 812", bank: "ABC Bank" },
            { name: "Trần Thu Trang", acct: "1903 441 209", bank: "Techcombank" },
            { name: "Lê Hoàng Nam", acct: "0011 882 340", bank: "Vietcombank" },
          ],
          virtualCard: { number: "4582 9104 7721 3098", expiry: "12/28", cvv: "739", active: true },
          transactions: [
            { at: "01/12/2026 10:15", title: "Nhận lương tháng 11", amount: 18500000, type: "in", category: "Lương" },
            { at: "01/12/2026 11:30", title: "Chuyển khoản Nguyễn Minh Đức", amount: -2650000, type: "out", category: "Chuyển khoản" },
          ],
          supplementItems: [],
          supplementNote: "",
          rejectReason: "",
          history: [
            { at: "01/12/2026 09:52", actor: "Hệ thống", action: "Mở tài khoản tự động", detail: "SUBMITTED → COMPLETED · STK 1019482913" },
          ],
        },
        {
          id: "APP-20261130-000091",
          phone: "0983114509",
          fullName: "BÙI QUANG DŨNG",
          dob: "04/02/1984",
          gender: "Nam",
          cccd: "001084019932",
          issueDate: "01/03/2021",
          expiryDate: "04/02/2034",
          issuePlace: "Cục Cảnh sát QLHC về TTXH",
          permAddress: "88 Giải Phóng, Hai Bà Trưng, Hà Nội",
          contactAddress: "88 Giải Phóng, Hai Bà Trưng, Hà Nội",
          email: "dung.bq@gmail.com",
          job: "Kinh doanh tự do",
          company: "—",
          position: "—",
          purpose: "Giao dịch cá nhân",
          status: "REJECTED",
          queue: "KYC – Định danh",
          tier2: false,
          owner: "Lê Văn Cường",
          reason: "Ảnh giấy tờ có dấu hiệu chỉnh sửa",
          slaText: "Đã đóng",
          slaType: "pause",
          cif: "",
          accountNumber: "",
          ekycScore: 0.61,
          ekycSession: "EK-20261130-000091",
          createdAt: "30/11/2026 16:05",
          updatedAt: "30/11/2026 17:12",
          activated: false,
          password: "",
          balance: 0,
          supplementItems: [],
          supplementNote: "",
          rejectReason: "R01 – Giấy tờ định danh không hợp lệ",
          history: [
            { at: "30/11/2026 17:12", actor: "Lê Văn Cường", action: "Từ chối hồ sơ", detail: "UNDER_REVIEW → REJECTED · R01" },
          ],
        },
      ],
      notifications: [
        { id: "N1", phone: "0912345678", type: "ok", title: "Mở tài khoản thành công", body: "Số tài khoản 1019 482 913 đã sẵn sàng. Quý khách có thể giao dịch ngay trên ABC Mobile.", at: "01/12/2026 09:55", channel: "App + SMS", unread: true },
        { id: "N2", phone: "0912345678", type: "info", title: "Đã tiếp nhận hồ sơ", body: "Hồ sơ APP-20261201-000123 đã được hệ thống tiếp nhận thành công.", at: "01/12/2026 09:52", channel: "App", unread: false },
        { id: "N3", phone: "0918445902", type: "warn", title: "Yêu cầu bổ sung hồ sơ", body: "Vui lòng chụp lại ảnh CCCD và cập nhật địa chỉ liên hệ cho hồ sơ APP-20261201-000004.", at: "01/12/2026 10:05", channel: "App + SMS", unread: true },
      ],
      auditLogs: [
        { at: "01/12/2026 13:18", appId: "APP-20261201-000017", actor: "Hệ thống", action: "Gọi Core Banking", transition: "APPROVED → PENDING_CORE", detail: "Timeout sau 30s · REQ-20261201-000017" },
        { at: "01/12/2026 10:05", appId: "APP-20261201-000004", actor: "Trần Thị Bình", action: "Yêu cầu bổ sung", transition: "UNDER_REVIEW → NEED_MORE_INFO", detail: "Chụp lại CCCD & cập nhật địa chỉ" },
        { at: "01/12/2026 09:52", appId: "APP-20261201-000123", actor: "Hệ thống", action: "Mở tài khoản tự động", transition: "SUBMITTED → COMPLETED", detail: "STK 1019482913 · CIF0098123" },
      ],
      integrationLogs: [
        { at: "01/12 13:18", system: "Core Banking", op: "openAccount", appId: "APP-20261201-000017", reqId: "REQ-20261201-000017", result: "TIMEOUT", ms: 30012, corr: "corr-9a81f2" },
        { at: "01/12 09:52", system: "Core Banking", op: "openAccount", appId: "APP-20261201-000123", reqId: "REQ-20261201-000123", result: "OK", ms: 412, corr: "corr-7b12c4" },
        { at: "01/12 09:51", system: "AML/Risk Service", op: "screenCustomer", appId: "APP-20261201-000123", reqId: "—", result: "OK", ms: 185, corr: "corr-7b12c3" },
        { at: "01/12 09:46", system: "eKYC Service", op: "faceMatch", appId: "APP-20261201-000123", reqId: "EK-20261201-000123", result: "OK", ms: 620, corr: "corr-7b12c1" },
      ],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const d = defaultData();
        save(d);
        return d;
      }
      const parsed = JSON.parse(raw);
      const def = defaultData();
      if (!parsed.catalogs) parsed.catalogs = def.catalogs;
      if (!parsed.rules) parsed.rules = def.rules;
      parsed.applications.forEach(a => {
        if (a.dailyLimit === undefined) a.dailyLimit = 50000000;
        if (!a.pots) a.pots = [{ id: "POT-1", name: "Quỹ dự phòng", target: 20000000, saved: 0 }];
        if (!a.contacts) a.contacts = def.applications[4].contacts;
        if (!a.virtualCard) a.virtualCard = { number: "4582 9104 7721 3098", expiry: "12/28", cvv: "739", active: true };
      });
      return parsed;
    } catch {
      const d = defaultData();
      save(d);
      return d;
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function reset() {
    const d = defaultData();
    save(d);
    return d;
  }

  function addAudit(data, appId, actor, action, transition, detail) {
    data.auditLogs.unshift({ at: nowStr(), appId, actor, action, transition, detail });
  }

  function addIntegration(data, system, op, appId, reqId, result, ms) {
    const corr = "corr-" + Math.random().toString(16).slice(2, 8);
    data.integrationLogs.unshift({ at: nowStr().slice(0, 16), system, op, appId, reqId, result, ms, corr });
  }

  function pushNoti(data, phone, type, title, body) {
    data.notifications.unshift({
      id: "N" + Date.now(),
      phone,
      type,
      title,
      body,
      at: nowStr(),
      channel: "App + SMS",
      unread: true,
    });
  }

  /* Create or update draft after OTP verified */
  function createDraft(phone) {
    const data = load();
    const existing = data.applications.find(a => a.phone === phone && a.status === "DRAFT");
    if (existing) return { app: existing, resumed: true };

    const app = {
      id: genId("APP"),
      phone,
      fullName: "",
      dob: "12/03/1997",
      gender: "Nam",
      cccd: "",
      issueDate: "15/06/2021",
      expiryDate: "12/03/2037",
      issuePlace: "Cục Cảnh sát QLHC về TTXH",
      permAddress: "Số 28 Nguyễn Chí Thanh, Đống Đa, Hà Nội",
      contactAddress: "Số 28 Nguyễn Chí Thanh, Đống Đa, Hà Nội",
      email: "",
      job: "Nhân viên văn phòng",
      company: "",
      position: "",
      purpose: "Nhận lương",
      status: "DRAFT",
      queue: "",
      tier2: false,
      owner: "",
      reason: "",
      slaText: "Nháp 7 ngày",
      slaType: "pause",
      cif: "",
      accountNumber: "",
      ekycScore: 0.96,
      ekycSession: genId("EK"),
      createdAt: nowStr(),
      updatedAt: nowStr(),
      activated: false,
      password: "",
      balance: 0,
      transactions: [],
      supplementItems: [],
      supplementNote: "",
      rejectReason: "",
      history: [{ at: nowStr(), actor: "ABC Mobile", action: "Khởi tạo hồ sơ nháp", detail: "Xác thực OTP thành công" }],
    };
    data.applications.unshift(app);
    addAudit(data, app.id, "ABC Mobile", "Tạo hồ sơ nháp", "NONE → DRAFT", `SĐT ${phone}`);
    save(data);
    return { app, resumed: false };
  }

  /* Submit application through real banking decision rules */
  function submitApplication(appId, fields, forceReview = false) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;

    Object.assign(app, fields);
    app.updatedAt = nowStr();
    app.history.unshift({ at: nowStr(), actor: "ABC Mobile", action: "Khách hàng gửi hồ sơ", detail: "DRAFT → SUBMITTED" });

    addIntegration(data, "eKYC Service", "faceMatch", app.id, app.ekycSession, "OK", 540);
    addIntegration(data, "AML/Risk Service", "screenCustomer", app.id, "—", "OK", 210);

    // Check rules from Rule Engine (SCR-B05-07)
    const rules = data.rules || defaultData().rules;
    const cifHit = data.cifs.find(c => c.cccd === app.cccd && c.phone !== app.phone);
    const ekycLow = (app.ekycScore || 0.96) < (rules.ekycMinScore || 0.85);
    const freelanceHit = rules.routeFreelanceAml && app.job === "Kinh doanh tự do";
    const cifTrigger = rules.routeCifConflict && !!cifHit;

    if (cifTrigger || freelanceHit || ekycLow || forceReview) {
      app.status = "UNDER_REVIEW";
      app.queue = cifTrigger || ekycLow ? "KYC – Định danh" : "AML / Rủi ro";
      app.tier2 = freelanceHit && !!rules.requireTier2ForAml;
      app.owner = "Chưa nhận";
      app.reason = cifTrigger
        ? `Thông tin khác dữ liệu ${cifHit.cif}`
        : ekycLow
          ? `Điểm eKYC (${app.ekycScore}) dưới ngưỡng ${rules.ekycMinScore}`
          : "Cần kiểm tra bổ sung theo luật phân luồng rủi ro";
      app.cif = cifHit ? cifHit.cif : "";
      app.slaText = `Còn ${data.params.REVIEW_SLA_HOURS}g00p`;
      app.slaType = "ok";
      app.history.unshift({ at: nowStr(), actor: "Hệ thống", action: "Chuyển xử lý thủ công", detail: `SUBMITTED → UNDER_REVIEW · ${app.reason}` });
      addAudit(data, app.id, "Hệ thống", "Phân luồng ngoại lệ", "SUBMITTED → UNDER_REVIEW", app.reason);
      pushNoti(data, app.phone, "warn", "Hồ sơ đang được kiểm tra", `Hồ sơ ${app.id} đang được ngân hàng rà soát (dự kiến trong ${data.params.REVIEW_SLA_HOURS} giờ làm việc).`);
    } else {
      const reqId = genId("REQ");
      app.requestId = reqId;
      app.cif = "CIF" + String(Math.floor(1000000 + Math.random() * 8999999));
      app.accountNumber = genAcct();
      app.status = "COMPLETED";
      app.queue = "Tự động (STP)";
      app.owner = "Hệ thống";
      app.reason = "Chấp thuận tự động";
      app.slaText = "Hoàn tất tự động";
      app.slaType = "ok";
      app.balance = 5000000;
      app.transactions = [{ at: nowStr(), title: "Quà chào mừng mở TK trực tuyến", amount: 5000000, type: "in" }];
      app.history.unshift({ at: nowStr(), actor: "Hệ thống", action: "Mở tài khoản thành công", detail: `SUBMITTED → COMPLETED · STK ${app.accountNumber}` });
      addIntegration(data, "Core Banking", "openAccount", app.id, reqId, "OK", 380);
      addAudit(data, app.id, "Hệ thống", "Mở tài khoản tự động", "SUBMITTED → COMPLETED", `STK ${app.accountNumber}`);
      pushNoti(data, app.phone, "ok", "Mở tài khoản thành công", `Chúc mừng! Số tài khoản ${app.accountNumber} đã được mở. Hãy kích hoạt dịch vụ để sử dụng ngay.`);
    }

    save(data);
    return app;
  }

  /* Customer submits supplement */
  function submitSupplement(appId, newAddress, note) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    app.contactAddress = newAddress || app.contactAddress;
    app.status = "UNDER_REVIEW";
    app.slaText = `Còn ${data.params.REVIEW_SLA_HOURS}g00p`;
    app.slaType = "ok";
    app.updatedAt = nowStr();
    app.history.unshift({ at: nowStr(), actor: "ABC Mobile", action: "Khách hàng gửi bổ sung", detail: `NEED_MORE_INFO → UNDER_REVIEW · ${note || "Đã chụp lại CCCD & cập nhật địa chỉ"}` });
    addAudit(data, app.id, "ABC Mobile", "Bổ sung hồ sơ", "NEED_MORE_INFO → UNDER_REVIEW", note || "Đã cập nhật");
    pushNoti(data, app.phone, "info", "Đã nhận thông tin bổ sung", `Hồ sơ ${app.id} đã được chuyển lại cán bộ thẩm định.`);
    save(data);
    return app;
  }

  /* Customer cancels application */
  function cancelApplication(appId, reason) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    const prev = app.status;
    app.status = "CANCELLED";
    app.updatedAt = nowStr();
    app.history.unshift({ at: nowStr(), actor: "ABC Mobile", action: "Khách hàng hủy hồ sơ", detail: `${prev} → CANCELLED · ${reason}` });
    addAudit(data, app.id, "ABC Mobile", "Hủy hồ sơ", `${prev} → CANCELLED`, reason);
    save(data);
    return app;
  }

  /* Customer activates service & sets password */
  function activateAccount(appId, password) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    app.activated = true;
    app.password = password;
    app.updatedAt = nowStr();
    if (!app.balance) app.balance = 5000000;
    if (!app.transactions || !app.transactions.length) {
      app.transactions = [{ at: nowStr(), title: "Số dư khởi tạo tài khoản mới", amount: app.balance, type: "in" }];
    }
    app.history.unshift({ at: nowStr(), actor: "ABC Mobile", action: "Kích hoạt dịch vụ", detail: "Đã thiết lập mật khẩu đăng nhập ABC Mobile" });
    addAudit(data, app.id, "ABC Mobile", "Kích hoạt dịch vụ", "COMPLETED → ACTIVE", `STK ${app.accountNumber}`);
    save(data);
    return app;
  }

  /* Simulated transfer inside logged-in ABC Mobile (with daily eKYC limit check) */
  function transferMoney(appId, recipient, amount, memo) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app || app.cardLocked || amount <= 0 || amount > app.balance) return { error: "Số tiền không hợp lệ hoặc vượt số dư" };
    const limit = app.dailyLimit || 50000000;
    if (amount > limit) return { error: `Vượt hạn mức chuyển khoản ngày (${limit.toLocaleString("vi-VN")} VND)` };
    app.balance -= amount;
    app.transactions = app.transactions || [];
    app.transactions.unshift({ at: nowStr(), title: `Chuyển tới ${recipient}${memo ? " · " + memo : ""}`, amount: -amount, type: "out", category: "Chuyển khoản" });
    pushNoti(data, app.phone, "info", "Biến động số dư", `TK ${app.accountNumber} giảm ${amount.toLocaleString("vi-VN")} VND. Số dư còn lại: ${app.balance.toLocaleString("vi-VN")} VND.`);
    save(data);
    return { app };
  }

  /* Top-up balance inside logged-in ABC Mobile */
  function topUp(appId, source, amount) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app || amount <= 0) return null;
    app.balance = (app.balance || 0) + amount;
    app.transactions = app.transactions || [];
    app.transactions.unshift({ at: nowStr(), title: `Nạp tiền từ ${source}`, amount: amount, type: "in", category: "Nạp tiền" });
    pushNoti(data, app.phone, "ok", "Nhận tiền vào tài khoản", `TK ${app.accountNumber} tăng +${amount.toLocaleString("vi-VN")} VND. Số dư mới: ${app.balance.toLocaleString("vi-VN")} VND.`);
    save(data);
    return app;
  }

  /* Update daily eKYC limit */
  function updateLimit(appId, newLimit) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    app.dailyLimit = newLimit;
    addAudit(data, app.id, "ABC Mobile", "Đổi hạn mức ngày", app.status, `${newLimit.toLocaleString("vi-VN")} VND`);
    save(data);
    return app;
  }

  /* Change login password */
  function changePassword(appId, newPass) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    app.password = newPass;
    addAudit(data, app.id, "ABC Mobile", "Đổi mật khẩu đăng nhập", app.status, "Cập nhật bảo mật");
    save(data);
    return app;
  }

  /* Savings Pots */
  function createPot(appId, name, target) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app || !name || target <= 0) return null;
    app.pots = app.pots || [];
    app.pots.push({ id: "POT-" + Date.now(), name, target, saved: 0 });
    save(data);
    return app;
  }

  function movePotMoney(appId, potId, amount, dir) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app || amount <= 0) return null;
    const pot = (app.pots || []).find(p => p.id === potId);
    if (!pot) return null;
    if (dir === "in") {
      if (amount > app.balance) return null;
      app.balance -= amount;
      pot.saved += amount;
      app.transactions.unshift({ at: nowStr(), title: `Tiết kiệm vào hũ ${pot.name}`, amount: -amount, type: "out", category: "Tiết kiệm" });
    } else {
      if (amount > pot.saved) return null;
      pot.saved -= amount;
      app.balance += amount;
      app.transactions.unshift({ at: nowStr(), title: `Rút từ hũ ${pot.name}`, amount: amount, type: "in", category: "Tiết kiệm" });
    }
    save(data);
    return app;
  }

  function deletePot(appId, potId) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    const pot = (app.pots || []).find(p => p.id === potId);
    if (!pot || pot.saved > 0) return null;
    app.pots = app.pots.filter(p => p.id !== potId);
    save(data);
    return app;
  }

  /* Virtual Disposable Card */
  function regenerateVirtualCard(appId) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    const r4 = () => String(Math.floor(1000 + Math.random() * 9000));
    app.virtualCard = {
      number: `4582 ${r4()} ${r4()} ${r4()}`,
      expiry: "12/29",
      cvv: String(Math.floor(100 + Math.random() * 900)),
      active: true,
    };
    addAudit(data, app.id, "ABC Mobile", "Tạo lại thẻ ảo online", app.status, `Thẻ mới **** ${app.virtualCard.number.slice(-4)}`);
    save(data);
    return app;
  }

  /* Consolidated Risk Score (0-100, higher = safer) */
  function computeRisk(app, data) {
    const cifConflict = !!(data.cifs || []).find(c => c.cccd === app.cccd && c.phone !== app.phone);
    const ekycScore = app.ekycScore || 0.95;
    const amlFlag = /AML|PEP/i.test(app.reason || "") || app.tier2;
    let risk = 12;
    if (cifConflict) risk += 34;
    if (ekycScore < 0.85) risk += 30;
    else if (ekycScore < 0.92) risk += 12;
    if (amlFlag) risk += 38;
    risk = Math.min(98, risk);
    const level = risk >= 60 ? "Cao" : risk >= 30 ? "Trung bình" : "Thấp";
    const cls = risk >= 60 ? "err" : risk >= 30 ? "warn" : "ok";
    return {
      score: risk,
      level,
      cls,
      signals: [
        { label: "Khớp khuôn mặt (eKYC)", value: `${Math.round(ekycScore * 100)}%`, status: ekycScore >= 0.85 ? "ok" : "err" },
        { label: "Độ rõ giấy tờ OCR", value: ekycScore >= 0.8 ? "Đạt chuẩn" : "Cần soi lại", status: ekycScore >= 0.8 ? "ok" : "warn" },
        { label: "Đối chiếu CIF hiện hữu", value: cifConflict ? "Có sai lệch" : "Đồng nhất", status: cifConflict ? "err" : "ok" },
        { label: "Sàng lọc AML / PEP", value: amlFlag ? "Cần rà soát Cấp 2" : "Không cảnh báo", status: amlFlag ? "err" : "ok" },
      ],
    };
  }

  /* Bulk Portal Action */
  function bulkPortalAction(ids, actor, type, payload = {}) {
    ids.forEach(id => portalAction(id, actor, type, payload));
  }

  /* Lock / unlock payment card */
  function toggleCardLock(appId) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    app.cardLocked = !app.cardLocked;
    addAudit(data, app.id, "ABC Mobile", app.cardLocked ? "Khóa thẻ tạm thời" : "Mở khóa thẻ", app.status, `STK ${app.accountNumber}`);
    save(data);
    return app;
  }

  /* Portal Staff Actions */
  function portalAction(appId, actor, type, payload = {}) {
    const data = load();
    const app = data.applications.find(a => a.id === appId);
    if (!app) return null;
    const prev = app.status;
    app.updatedAt = nowStr();

    if (type === "claim") {
      app.owner = actor;
      app.history.unshift({ at: nowStr(), actor, action: "Nhận xử lý hồ sơ", detail: `Hàng đợi ${app.queue}` });
      addAudit(data, app.id, actor, "Nhận hồ sơ", `${prev} → ${prev}`, `Phụ trách: ${actor}`);
    } else if (type === "approve") {
      const reqId = genId("REQ");
      app.status = "COMPLETED";
      app.requestId = reqId;
      app.cif = app.cif || ("CIF" + String(Math.floor(1000000 + Math.random() * 8999999)));
      app.accountNumber = app.accountNumber || genAcct();
      app.slaText = "Đã phê duyệt";
      app.slaType = "ok";
      app.balance = 5000000;
      app.transactions = [{ at: nowStr(), title: "Số dư khởi tạo tài khoản", amount: 5000000, type: "in" }];
      app.history.unshift({ at: nowStr(), actor, action: "Phê duyệt & Mở tài khoản", detail: `${prev} → COMPLETED · STK ${app.accountNumber} · ${payload.note || "Đủ điều kiện BR-21"}` });
      addIntegration(data, "Core Banking", "openAccount", app.id, reqId, "OK", 405);
      addAudit(data, app.id, actor, "Phê duyệt hồ sơ", `${prev} → COMPLETED`, `STK ${app.accountNumber}`);
      pushNoti(data, app.phone, "ok", "Mở tài khoản thành công", `Hồ sơ ${app.id} đã được phê duyệt. Số tài khoản: ${app.accountNumber}.`);
    } else if (type === "escalate") {
      app.queue = payload.queue || "Phê duyệt cấp 2";
      app.tier2 = true;
      app.owner = "Chưa nhận";
      app.history.unshift({ at: nowStr(), actor, action: "Chuyển cấp / đơn vị", detail: `Chuyển tới ${app.queue} · ${payload.note || ""}` });
      addAudit(data, app.id, actor, "Chuyển hàng đợi", `${prev} → ${prev}`, `${app.queue}: ${payload.note || ""}`);
    } else if (type === "reject") {
      app.status = "REJECTED";
      app.rejectReason = payload.reason || "R01 – Giấy tờ định danh không hợp lệ";
      app.slaText = "Đã từ chối";
      app.slaType = "pause";
      app.history.unshift({ at: nowStr(), actor, action: "Từ chối hồ sơ", detail: `${prev} → REJECTED · ${app.rejectReason} · ${payload.note || ""}` });
      addAudit(data, app.id, actor, "Từ chối hồ sơ", `${prev} → REJECTED`, app.rejectReason);
      pushNoti(data, app.phone, "warn", "Hồ sơ chưa được chấp thuận", `Hồ sơ ${app.id} chưa được chấp thuận (${app.rejectReason}). Vui lòng liên hệ 1900 xxxx.`);
    } else if (type === "supplement") {
      app.status = "NEED_MORE_INFO";
      app.supplementItems = payload.items || ["Bổ sung / cập nhật địa chỉ liên hệ"];
      app.supplementNote = payload.note || "Vui lòng cập nhật thông tin theo yêu cầu.";
      app.slaText = "Tạm dừng – chờ KH";
      app.slaType = "pause";
      app.history.unshift({ at: nowStr(), actor, action: "Yêu cầu bổ sung", detail: `${prev} → NEED_MORE_INFO · ${app.supplementItems.join(", ")}` });
      addAudit(data, app.id, actor, "Yêu cầu bổ sung", `${prev} → NEED_MORE_INFO`, app.supplementNote);
      pushNoti(data, app.phone, "warn", "Yêu cầu bổ sung hồ sơ", `Hồ sơ ${app.id} cần bổ sung: ${app.supplementItems.join(", ")}.`);
    } else if (type === "editInfo") {
      if (payload.contactAddress) app.contactAddress = payload.contactAddress;
      if (payload.email !== undefined) app.email = payload.email;
      if (payload.job) app.job = payload.job;
      if (payload.company !== undefined) app.company = payload.company;
      app.history.unshift({ at: nowStr(), actor, action: "Điều chỉnh thông tin", detail: payload.note || "Cập nhật thông tin liên hệ" });
      addAudit(data, app.id, actor, "Điều chỉnh TT KH", `${prev} → ${prev}`, payload.note || "Đã cập nhật");
    } else if (type === "reconcile") {
      app.status = "COMPLETED";
      app.cif = app.cif || ("CIF" + String(Math.floor(1000000 + Math.random() * 8999999)));
      app.accountNumber = app.accountNumber || genAcct();
      app.slaText = "Đã đối soát Core";
      app.slaType = "ok";
      app.balance = 5000000;
      app.history.unshift({ at: nowStr(), actor, action: "Đối soát Core Banking thành công", detail: `queryByRequestId(${app.requestId}) → STK ${app.accountNumber}` });
      addIntegration(data, "Core Banking", "queryByRequestId", app.id, app.requestId || "REQ-SYNC", "OK", 290);
      addAudit(data, app.id, actor, "Đối soát Core", `${prev} → COMPLETED`, `STK ${app.accountNumber}`);
      pushNoti(data, app.phone, "ok", "Mở tài khoản thành công", `Hồ sơ ${app.id} đã hoàn tất đối soát. Số tài khoản: ${app.accountNumber}.`);
    } else if (type === "resendNoti") {
      pushNoti(data, app.phone, "info", "Nhắc lại thông báo hồ sơ", `Trạng thái hiện tại của hồ sơ ${app.id}: ${app.status}.`);
      addAudit(data, app.id, actor, "Gửi lại thông báo", `${prev} → ${prev}`, `Gửi tới ${app.phone}`);
    }

    save(data);
    return app;
  }

  global.ABC_DB = {
    load, save, reset, nowStr,
    createDraft, submitApplication, submitSupplement, cancelApplication,
    activateAccount, transferMoney, topUp, toggleCardLock, updateLimit, changePassword,
    createPot, movePotMoney, deletePot, regenerateVirtualCard, computeRisk, portalAction, bulkPortalAction, addAudit,
  };
})(window);
