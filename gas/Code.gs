// 구글 시트에 붙여 쓰는 질문함 저장 코드입니다.
// 시트의 [확장 프로그램] → [Apps Script]에 전체를 붙여 넣고 웹 앱으로 배포합니다.

/** @OnlyCurrentDoc 이 시트에만 접근하도록 권한을 줄입니다. */

const SHEET_NAME = "질문함";
const HEADERS = ["시각", "차시", "질문", "공개", "답변"];
const MAX_LENGTH = 200;  // 질문의 최대 글자 수
const MAX_ROWS = 1000;   // 장난으로 계속 보내는 것을 막는 최대 질문 수

// 자료실이 질문 목록을 달라고 할 때: '공개'에 체크한 질문만 보냅니다.
function doGet() {
  const rows = getSheet().getDataRange().getValues().slice(1);
  const questions = rows
    .filter(function (row) { return row[3] === true; })
    .map(function (row) {
      return { lesson: String(row[1]), question: String(row[2]), answer: String(row[4]) };
    })
    .reverse();
  return reply({ ok: true, questions: questions });
}

// 학생이 질문을 보낼 때: 시트에 한 줄을 추가합니다.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const lesson = String(data.lesson || "").trim().slice(0, 20);
    const question = String(data.question || "").trim();
    if (!lesson || !question) return reply({ ok: false, message: "차시와 질문을 모두 입력하세요." });
    if (question.length > MAX_LENGTH) return reply({ ok: false, message: "질문은 " + MAX_LENGTH + "자까지 쓸 수 있습니다." });

    lock.waitLock(10000);
    const sheet = getSheet();
    if (sheet.getLastRow() > MAX_ROWS) return reply({ ok: false, message: "질문함이 가득 찼습니다. 선생님께 알려 주세요." });

    const row = sheet.getLastRow() + 1;
    // 학생이 쓴 글이 수식으로 실행되지 않도록 글자 형식으로 저장합니다.
    sheet.getRange(row, 2, 1, 2).setNumberFormat("@");
    sheet.getRange(row, 1, 1, 3).setValues([[new Date(), lesson, question]]);
    sheet.getRange(row, 4).insertCheckboxes();
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, message: "저장하지 못했습니다. 잠시 뒤 다시 보내세요." });
  } finally {
    lock.releaseLock();
  }
}

// '질문함' 시트를 찾고, 없으면 제목 줄과 함께 만듭니다.
function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME, 0);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150).setColumnWidth(3, 380).setColumnWidth(5, 380);
    sheet.getRange("A2:A").setNumberFormat("yyyy-mm-dd hh:mm");
  }
  return sheet;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
