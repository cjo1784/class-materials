// 질문을 GAS로 보내고, 선생님이 공개한 질문과 답변을 보여 줍니다.

const form = document.getElementById("question-form");
const message = document.getElementById("question-message");
const list = document.getElementById("question-list");
const sendButton = document.getElementById("question-send");

MATERIALS.forEach(function (item) {
  const option = make("option", "", item.lesson + " " + item.title);
  option.value = item.lesson;
  document.getElementById("question-lesson").append(option);
});

async function loadQuestions() {
  try {
    const response = await fetch(GAS_URL);
    const data = await response.json();
    list.replaceChildren();
    if (data.questions.length === 0) {
      list.append(make("p", "empty", "아직 공개된 질문이 없습니다."));
    }
    data.questions.forEach(function (item) {
      const box = make("article", "qa");
      box.append(make("span", "lesson", item.lesson), make("p", "question", item.question));
      if (item.answer) box.append(make("p", "answer", item.answer));
      list.append(box);
    });
  } catch (error) {
    list.replaceChildren(make("p", "empty", "질문을 불러오지 못했습니다. 잠시 뒤 새로고침하세요."));
  }
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const text = document.getElementById("question-text");
  if (!text.value.trim()) {
    message.textContent = "질문을 입력하세요.";
    return;
  }
  sendButton.disabled = true;
  message.textContent = "보내는 중입니다.";
  try {
    const response = await fetch(GAS_URL, {
      method: "POST",
      body: JSON.stringify({ lesson: document.getElementById("question-lesson").value, question: text.value.trim() })
    });
    const data = await response.json();
    message.textContent = data.ok ? "질문을 보냈습니다. 선생님이 확인한 뒤 공개됩니다." : data.message;
    if (data.ok) text.value = "";
  } catch (error) {
    message.textContent = "보내지 못했습니다. 인터넷 연결을 확인하고 다시 보내세요.";
  }
  sendButton.disabled = false;
});

if (GAS_URL) {
  loadQuestions();
} else {
  sendButton.disabled = true;
  list.replaceChildren(make("p", "empty", "질문함을 준비하고 있습니다."));
}
