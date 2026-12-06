const W = 1440, H = 2300;   // design.png 크기 (새 디자인도 동일)
const board = document.getElementById("board");
const SAVE_OFFSET_MOBILE = 0.015; // 모바일 저장 이미지에서 숫자를 올리는 정도
const SAVE_OFFSET_PC = 0;         // PC 저장 이미지 (필요하면 조절)

/* ---------- 좌표 설정 (design.png 픽셀 기준) ---------- */
// 작품 숫자 입력칸: x = "/" 시작 x좌표, y = 숫자 줄 가운데 y좌표
const counts = [
  { x: 290,  y: 998 },  { x: 612, y: 998 },  { x: 934, y: 998 },  { x: 1245, y: 998 },   // 윗줄
  { x: 290,  y: 1560 }, { x: 612, y: 1560 }, { x: 934, y: 1560 }, { x: 1245, y: 1560 }   // 아랫줄
];
const NUM_W = 150, NUM_H = 80, NUM_FONT = 64;

// etc 체크칸 9개: □의 가운데 좌표
const etcs = [
  // <조선의 복서>
  { x: 143, y: 1779 }, { x: 143, y: 1813 },
  // <전설의 리틀 농구단>
  { x: 143, y: 1920 }, { x: 143, y: 1952 }, { x: 143, y: 1983 },
  // <키키의 경계성 인격장애 다이어리>
  { x: 143, y: 2080 },
  // <이끼숲>
  { x: 143, y: 2173 },
  // 오른쪽 박스
  { x: 591, y: 2148 }, { x: 591, y: 2196 }
];
const ETC_SIZE = 28;

// 총합 숫자 (앞서 조정한 위치 그대로)
const total = { right: 1070, y: 1842, w: 200, h: 130, font: 110 };

/* ---------- 헬퍼 ---------- */
const px = (v, base) => (v / base * 100) + "%";

/* ---------- 요소 만들기 ---------- */
counts.forEach(c => {
  const el = document.createElement("input");
  el.type = "number"; el.inputMode = "numeric"; el.min = 0; el.placeholder = "0";
  el.className = "cnt";
  el.style.left = px(c.x - 8 - NUM_W, W);
  el.style.top = px(c.y - NUM_H / 2, H);
  el.style.width = px(NUM_W, W);
  el.style.height = px(NUM_H, H);
  el.style.fontSize = (NUM_FONT / W * 100) + "cqw";
  el.addEventListener("input", update);
  board.appendChild(el);
});

etcs.forEach(c => {
  const el = document.createElement("div");
  el.className = "etc";
  el.style.left = px(c.x - ETC_SIZE / 2, W);
  el.style.top = px(c.y - ETC_SIZE / 2, H);
  el.style.width = px(ETC_SIZE, W);
  el.style.height = px(ETC_SIZE, H);
  el.addEventListener("click", () => { el.classList.toggle("on"); update(); });
  board.appendChild(el);
});

const totalEl = document.createElement("input");
totalEl.className = "cnt"; totalEl.readOnly = true; totalEl.placeholder = "0"; totalEl.id = "total";
totalEl.style.left = px(total.right - total.w, W);
totalEl.style.top = px(total.y - total.h / 2, H);
totalEl.style.width = px(total.w, W);
totalEl.style.height = px(total.h, H);
totalEl.style.fontSize = (total.font / W * 100) + "cqw";
board.appendChild(totalEl);

/* ---------- 총합 계산 ---------- */
function update() {
  let sum = 0;
  board.querySelectorAll(".cnt:not(#total)").forEach(i => sum += Number(i.value) || 0);
  sum += board.querySelectorAll(".etc.on").length;
  totalEl.value = sum || "";
}

/* ---------- 초기화 ---------- */
document.getElementById("resetBtn").addEventListener("click", () => {
  board.querySelectorAll(".cnt").forEach(i => i.value = "");
  board.querySelectorAll(".etc").forEach(e => e.classList.remove("on"));
});

/* ---------- 이미지 저장 ---------- */
document.getElementById("saveBtn").addEventListener("click", async () => {
  try {
    if (typeof html2canvas === "undefined") {
      alert("html2canvas가 불러와지지 않았어요. 인터넷 연결과 index.html의 script 줄을 확인해 주세요.");
      return;
    }
    await document.fonts.ready;
    const canvas = await html2canvas(board, {
      scale: W / board.offsetWidth,
      useCORS: true,
      onclone: (doc) => {
  const isMobile = window.matchMedia("(max-width: 600px)").matches;
  const up = (isMobile ? SAVE_OFFSET_MOBILE : SAVE_OFFSET_PC) * board.offsetWidth;

  doc.querySelectorAll(".cnt").forEach(inp => {
    const d = doc.createElement("div");
    d.className = "cnt-static";
    d.style.cssText = inp.style.cssText;
    d.style.marginTop = (-up) + "px";   // 숫자를 위로 올림
    d.textContent = inp.value;
    inp.replaceWith(d);
  });
}
    });
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "2026 송유택 필모정산.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  } catch (e) {
    alert("저장 오류: " + e.message);
    console.error(e);
  }
});