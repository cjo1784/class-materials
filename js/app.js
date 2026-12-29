// 자료 목록(materials.js)을 읽어 카드로 보여 줍니다.

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function showCards(word) {
  const box = document.getElementById("cards");
  const key = word.trim().toLowerCase();
  const found = MATERIALS.filter(function (item) {
    return (item.lesson + item.title + item.description).toLowerCase().includes(key);
  });

  box.replaceChildren();
  if (found.length === 0) {
    box.append(make("p", "empty", "찾는 자료가 없습니다. 다른 낱말로 찾아보세요."));
    return;
  }

  found.forEach(function (item) {
    const card = make("article", "card");
    const link = make("a", "button", "학습지 내려받기");
    link.href = item.file;
    link.download = "";
    link.setAttribute("aria-label", item.lesson + " 학습지 내려받기");

    const view = make("a", "button light", "새 창에서 보기");
    view.href = item.file;
    view.target = "_blank";
    view.rel = "noopener";
    view.setAttribute("aria-label", item.lesson + " 학습지 새 창에서 보기");

    const buttons = make("div", "buttons");
    buttons.append(link, view);
    card.append(
      make("span", "lesson", item.lesson),
      make("h3", "", item.title),
      make("p", "", item.description),
      buttons
    );
    box.append(card);
  });
}

document.getElementById("notice").textContent = NOTICE;
document.getElementById("search").addEventListener("input", function (event) {
  showCards(event.target.value);
});
showCards("");
