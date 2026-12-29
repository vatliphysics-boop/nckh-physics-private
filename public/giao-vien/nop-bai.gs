/**
 * Nhận bài nộp từ web Vật lí hạt nhân 12 và ghi vào Google Sheet của thầy cô.
 * Dán toàn bộ tệp này vào Tiện ích mở rộng > Apps Script của một bảng tính mới,
 * rồi Triển khai > Ứng dụng web: Thực thi với tư cách "Tôi", Người có quyền truy cập "Bất kỳ ai".
 * Học sinh chỉ gửi được dòng mới, không đọc được gì. Bảng tổng hợp trên web đọc cột mã kết quả bằng khoá riêng ở dòng dưới;
 * khoá do web tạo trên máy của thầy cô, không nằm trong link lớp. Để trống khoá thì không ai đọc được qua web.
 */
var READ_KEY = '';
var SHEET_NAME = 'Bài nộp';
var HEADER = ['Thời điểm', 'Lớp', 'Mã HS', 'Bài', 'Giai đoạn', 'Hoạt động xong', 'Đúng lần đầu', 'Đúng khi nộp', 'Câu hỏi cho thầy cô', 'Phần viết', 'Mã kết quả'];
var STAGES = { truoc: 'Trước giờ', trong: 'Trên lớp', sau: 'Sau giờ' };

function doGet() {
  return reply({ ok: true, message: 'Bảng tính đã sẵn sàng nhận bài.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var text = e && e.postData && e.postData.contents;
    if (!text || text.length > 60000) return reply({ ok: false, error: 'Bài nộp trống hoặc quá dài.' });
    var data = JSON.parse(text);
    if (data.read === true) return readCodes(data);
    var word = /^[\wÀ-ỹ-]{1,24}$/;
    if (!word.test(data.klass) || !word.test(data.student)) return reply({ ok: false, error: 'Lớp hoặc mã học sinh chưa hợp lệ.' });
    if (!/^B2[1-5]$/.test(data.lesson) || !STAGES[data.stage]) return reply({ ok: false, error: 'Bài hoặc giai đoạn chưa hợp lệ.' });
    if (!/^VLHN1[zp]\.[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(data.code)) return reply({ ok: false, error: 'Mã kết quả chưa hợp lệ.' });
    // Cả lớp bấm nộp cùng lúc: xếp hàng, mỗi bài chờ tối đa 25 giây.
    lock.waitLock(25000);
    var sheet = openSheet();
    // Mạng chập chờn có thể gửi trùng một bài; chỉ ghi một lần.
    var last = sheet.getLastRow();
    if (last > 1) {
      var from = Math.max(2, last - 199);
      var codes = sheet.getRange(from, HEADER.length, last - from + 1, 1).getValues();
      for (var i = 0; i < codes.length; i++) if (codes[i][0] === data.code) return reply({ ok: true, repeated: true });
    }
    var view = data.view || {};
    sheet.appendRow([new Date(), safe(data.klass), safe(data.student), data.lesson, STAGES[data.stage],
      safe(view.done), safe(view.first), safe(view.last), safe(view.question), safe(view.writing), data.code]);
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: String(error && error.message || error) });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

/** Trả về cột mã kết quả từ dòng data.from trở đi, mỗi lần tối đa 800 dòng. Sai khoá thì chỉ báo sai. */
function readCodes(data) {
  if (!READ_KEY || READ_KEY.length < 16 || data.key !== READ_KEY) { Utilities.sleep(700); return reply({ ok: false, reason: 'key', error: 'Khoá đọc chưa đúng.' }); }
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  var last = sheet ? sheet.getLastRow() : 1;
  var from = Math.max(2, Math.floor(Number(data.from)) || 2);
  if (from > last) return reply({ ok: true, codes: [], next: from });
  var values = sheet.getRange(from, HEADER.length, Math.min(800, last - from + 1), 1).getValues();
  return reply({ ok: true, codes: values.map(function (row) { return String(row[0]); }), next: from + values.length, more: from + values.length <= last });
}

function openSheet() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADER);
    sheet.setFrozenRows(1);
    // Giữ nguyên dạng chữ để "07" không thành 7 và "5/6" không thành ngày tháng.
    sheet.getRange(1, 2, sheet.getMaxRows(), HEADER.length - 1).setNumberFormat('@');
  }
  return sheet;
}

/** Chữ do học sinh gõ không được chạy như công thức. */
function safe(value) {
  var text = String(value == null ? '' : value).slice(0, 5000);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function reply(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
