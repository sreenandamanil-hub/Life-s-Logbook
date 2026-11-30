const homeScreen = document.getElementById("homeScreen");
const diaryScreen = document.getElementById("diaryScreen");
const lamp = document.getElementById("lamp");
const lampSwitch = document.getElementById("lampSwitch");
const pullChain = document.getElementById("pullChain");
const lockedDiary = document.getElementById("lockedDiary");
const unlockButton = document.getElementById("unlockButton");
const magicKey = document.getElementById("magicKey");
const writingArea = document.getElementById("writingArea");
const paperPage = document.getElementById("paperPage");
const entryTitle = document.getElementById("entryTitle");
const pageDateInput = document.getElementById("pageDateInput");
const inkToolbar = document.getElementById("inkToolbar");
const paperPanel = document.getElementById("paperPanel");

const indexPageView = document.getElementById("indexPageView");
const writingPageView = document.getElementById("writingPageView");

let lampOn = false;
let currentPage = 0; // Index 0 = Page 01 (Index Page), Index 1+ = Writing Pages

// 40 PAPER STYLES LIST
const fortyPaperStyles = [
  ["paper-style-1", "Classic Parchment"],
  ["paper-style-2", "Old Vintage"],
  ["paper-style-3", "Antique Scroll"],
  ["paper-style-4", "Warm Ivory"],
  ["paper-style-5", "Soft Cream"],
  ["paper-style-6", "Raw Linen"],
  ["paper-style-7", "Kraft Paper"],
  ["paper-style-8", "Laid Cotton"],
  ["paper-style-9", "Classic Ruled"],
  ["paper-style-10", "Red-Ruled Pad"],
  ["paper-style-11", "Bullet Dotted"],
  ["paper-style-12", "Graph Grid"],
  ["paper-style-13", "Rose Petal"],
  ["paper-style-14", "Sakura Pink"],
  ["paper-style-15", "Peach Blossom"],
  ["paper-style-16", "Apricot Mist"],
  ["paper-style-17", "Sky Blue"],
  ["paper-style-18", "Powder Ruled"],
  ["paper-style-19", "Aqua Breeze"],
  ["paper-style-20", "Mint Frost"],
  ["paper-style-21", "Sage Leaf"],
  ["paper-style-22", "Matcha Dots"],
  ["paper-style-23", "Spring Meadow"],
  ["paper-style-24", "Soft Lavender"],
  ["paper-style-25", "Wisteria Mist"],
  ["paper-style-26", "Lilac Dream"],
  ["paper-style-27", "Buttercup"],
  ["paper-style-28", "Legal Yellow"],
  ["paper-style-29", "Warm Amber"],
  ["paper-style-30", "Dove Grey"],
  ["paper-style-31", "Silver Grid"],
  ["paper-style-32", "Alabaster"],
  ["paper-style-33", "Sunset Glow"],
  ["paper-style-34", "Unicorn Pastel"],
  ["paper-style-35", "Morning Dew"],
  ["paper-style-36", "Peachy Dawn"],
  ["paper-style-37", "Tea-Stained"],
  ["paper-style-38", "Woven Canvas"],
  ["paper-style-39", "Confetti Paper"],
  ["paper-style-40", "Margin Sheet"]
];

// INITIALIZE PAGES: Page 0 = Index, Page 1 = First Writing Page
let pages = JSON.parse(localStorage.getItem("midnightPagesV2")) || [
  {
    isIndex: true,
    title: "My Diary Index",
    paper: "paper-style-2",
    date: new Date().toLocaleDateString()
  },
  {
    isIndex: false,
    title: "",
    content: "",
    paper: "paper-style-1",
    date: new Date().toLocaleDateString()
  }
];

let selectedPaper = "paper-style-2";
let activeTab = "styles";

function saveDiary() {
  localStorage.setItem("midnightPagesV2", JSON.stringify(pages));
}

// LOAD PAGE (Page 01 = Index, Page 02+ = Writing)
function loadPage(index) {
  if (index < 0 || index >= pages.length) return;
  currentPage = index;
  const page = pages[currentPage];

  selectedPaper = page.paper || "paper-style-1";
  pageDateInput.value = page.date || new Date().toLocaleDateString();

  paperPage.dataset.customColor = page.customColor || "";
  paperPage.dataset.lines = page.lines || "none";
  paperPage.dataset.border = page.border || "double";

  applyPaperStyle(selectedPaper);

  document.getElementById("pageNumber").style.display =
    page.showNumber === false ? "none" : "block";

  const dateEditor = document.querySelector(".date-editor");

  if (page.isIndex || currentPage === 0) {
    indexPageView.classList.remove("hidden");
    writingPageView.classList.add("hidden");
    inkToolbar.classList.add("hidden");
    if (dateEditor) dateEditor.style.visibility = "hidden";
    renderIndexList();
  } else {
    indexPageView.classList.add("hidden");
    writingPageView.classList.remove("hidden");
    if (dateEditor) dateEditor.style.visibility = "visible";
    entryTitle.value = page.title || "";
    writingArea.innerHTML = page.content || "";
    document.getElementById("lineSpacing").value = page.lineSpacing || "1.5";
    writingArea.style.lineHeight = page.lineSpacing || "1.5";
  }

  updatePageNumber();
}

function saveCurrentPage() {
  if (!pages[currentPage]) return;
  pages[currentPage].date = pageDateInput.value;
  pages[currentPage].paper = selectedPaper;
  pages[currentPage].customColor = paperPage.dataset.customColor || "";
  pages[currentPage].lines = paperPage.dataset.lines || "none";
  pages[currentPage].border = paperPage.dataset.border || "double";
  pages[currentPage].showNumber =
    document.getElementById("pageNumber").style.display !== "none";

  if (!pages[currentPage].isIndex && currentPage !== 0) {
    pages[currentPage].title = entryTitle.value;
    pages[currentPage].content = writingArea.innerHTML;
    pages[currentPage].lineSpacing = document.getElementById("lineSpacing").value;
  }

  saveDiary();
}

function updatePageNumber() {
  const number = String(currentPage + 1).padStart(2, "0");
  const total = String(pages.length).padStart(2, "0");
  const label = currentPage === 0 ? `Page ${number} / ${total} (Index)` : `Page ${number} / ${total}`;
  document.getElementById("pageNumber").textContent = label;
  document.getElementById("footerPage").textContent = `${number} / ${total}`;
}

// LAMP TOGGLE (Button OR Pull Chain)
function toggleLamp() {
  lampOn = !lampOn;
  lamp.classList.toggle("on", lampOn);

  if (lampOn) {
    lampSwitch.innerHTML = `<span id="lampIcon">🌙</span> Turn OFF the lamp`;
    lockedDiary.classList.add("show");
  } else {
    lampSwitch.innerHTML = `<span id="lampIcon">💡</span> Turn ON the lamp`;
    lockedDiary.classList.remove("show");
  }
}

lampSwitch.addEventListener("click", toggleLamp);
pullChain.addEventListener("click", toggleLamp);

// DIARY UNLOCK ANIMATION
unlockButton.addEventListener("click", () => {
  const cover = document.querySelector("#lockedDiary .locked-cover");
  if (!lampOn) return;

  unlockButton.disabled = true;
  unlockButton.textContent = "Unlocking...";

  magicKey.classList.remove("animate");
  cover.classList.remove("unlocked");
  void magicKey.offsetWidth;
  magicKey.classList.add("animate");

  setTimeout(() => {
    cover.classList.add("unlocked");
    document.getElementById("lockIcon").textContent = "🔓";
  }, 1100);

  setTimeout(() => {
    saveCurrentPage();
    homeScreen.classList.add("hidden");
    diaryScreen.classList.remove("hidden");
    diaryScreen.classList.add("opening");
    loadPage(0); // Always opens to Page 01 (Index)

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        diaryScreen.classList.add("ready");
      });
    });

    unlockButton.disabled = false;
    unlockButton.textContent = "Unlock your diary";
    document.getElementById("lockIcon").textContent = "🔒";
    cover.classList.remove("unlocked");
  }, 1900);
});

// CLOSE DIARY & TURN OFF LAMP
document.getElementById("closeDiary").addEventListener("click", () => {
  saveCurrentPage();
  diaryScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");

  lampOn = false;
  lamp.classList.remove("on");
  lampSwitch.innerHTML = `<span id="lampIcon">💡</span> Turn ON the lamp`;
  lockedDiary.classList.remove("show");

  inkToolbar.classList.add("hidden");
  paperPanel.classList.add("hidden");
  diaryScreen.classList.remove("opening", "ready");
});

// INK BOTTLE BUTTON
document.getElementById("inkButton").addEventListener("click", () => {
  paperPanel.classList.add("hidden");
  // If user is on Page 1 (Index), switch to Page 2 (Writing) so they can write right away
  if (currentPage === 0) {
    loadPage(1);
  }
  inkToolbar.classList.toggle("hidden");
});

document.getElementById("closeToolbar").addEventListener("click", () => {
  inkToolbar.classList.add("hidden");
});

// FONT CONTROLS
document.getElementById("fontFamily").addEventListener("change", function () {
  writingArea.focus();
  document.execCommand("styleWithCSS", false, true);
  document.execCommand("fontName", false, this.value);
  saveCurrentPage();
});

document.getElementById("fontSize").addEventListener("change", function () {
  writingArea.focus();
  document.execCommand("styleWithCSS", false, true);
  const size = parseInt(this.value, 10);
  const sizes = { 14: 2, 16: 3, 18: 3, 22: 4, 26: 5, 30: 6, 36: 7, 42: 7 };
  document.execCommand("fontSize", false, sizes[size] || 4);

  const fonts = writingArea.querySelectorAll("font[size]");
  fonts.forEach((font) => {
    font.removeAttribute("size");
    font.style.fontSize = this.value;
  });
  saveCurrentPage();
});

document.getElementById("fontColor").addEventListener("input", function () {
  writingArea.focus();
  document.execCommand("styleWithCSS", false, true);
  document.execCommand("foreColor", false, this.value);
  saveCurrentPage();
});

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => {
    writingArea.focus();
    document.execCommand(button.dataset.command, false, null);
    saveCurrentPage();
  });
});

document.getElementById("lineSpacing").addEventListener("change", function () {
  writingArea.style.lineHeight = this.value;
  saveCurrentPage();
});

document.getElementById("undoButton").addEventListener("click", () => {
  writingArea.focus();
  document.execCommand("undo");
  saveCurrentPage();
});

document.getElementById("redoButton").addEventListener("click", () => {
  writingArea.focus();
  document.execCommand("redo");
  saveCurrentPage();
});

// AUTO-SAVE TITLE, CONTENT & DATE
entryTitle.addEventListener("input", saveCurrentPage);
pageDateInput.addEventListener("input", saveCurrentPage);
writingArea.addEventListener("input", () => {
  clearTimeout(window.saveTimer);
  window.saveTimer = setTimeout(saveCurrentPage, 300);
});

// PAPER BUNDLE BUTTON
document.getElementById("paperButton").addEventListener("click", () => {
  inkToolbar.classList.add("hidden");
  paperPanel.classList.toggle("hidden");
  showPaperTab(activeTab);
});

document.getElementById("closePaper").addEventListener("click", () => {
  paperPanel.classList.add("hidden");
});

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    activeTab = button.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((tab) => {
      tab.classList.remove("active");
    });
    button.classList.add("active");
    showPaperTab(activeTab);
  });
});

function showPaperTab(tab) {
  const options = document.getElementById("paperOptions");
  options.innerHTML = "";

  const choices = {
    styles: fortyPaperStyles,
    colours: [
      ["#fff3dc", "Ivory"],
      ["#e8d2ad", "Aged Paper"],
      ["#f5e7c9", "Warm Cream"],
      ["#f5dce4", "Soft Pink"],
      ["#dce9f3", "Pastel Blue"],
      ["#e0ead9", "Sage Green"],
      ["#e6ddf4", "Lavender"],
      ["#fce4ec", "Blush Rose"],
      ["#fff8d6", "Lemon Tint"],
      ["#e0f7fa", "Aqua Mist"],
      ["#efebe9", "Warm Stone"],
      ["#d6c3a5", "Vintage Kraft"]
    ],
    lines: [
      ["none", "No Extra Lines"],
      ["lined", "Ruled Lines"],
      ["dotted", "Dotted"],
      ["grid", "Square Grid"]
    ],
    borders: [
      ["none", "No Border"],
      ["simple", "Simple Frame"],
      ["double", "Double Classic"],
      ["gold", "Royal Gold"]
    ],
    numbers: [
      ["show", "Show Page No."],
      ["hide", "Hide Page No."]
    ]
  };

  choices[tab].forEach(([value, name]) => {
    const button = document.createElement("button");
    button.className = "paper-choice";
    if (tab === "styles" && selectedPaper === value) {
      button.classList.add("selected");
    }

    button.innerHTML = `
      <span class="paper-preview ${tab === "styles" ? value : ""}"
        style="${tab === "colours" ? `background:${value}` : ""}">
      </span>
      ${name}
    `;

    button.addEventListener("click", () => {
      options.querySelectorAll(".paper-choice").forEach((item) => {
        item.classList.remove("selected");
      });
      button.classList.add("selected");

      if (tab === "styles") {
        selectedPaper = value;
        paperPage.dataset.customColor = "";
        applyPaperStyle(value);
      }
      if (tab === "colours") {
        paperPage.dataset.customColor = value;
        paperPage.style.backgroundColor = value;
        paperPage.style.backgroundImage = "none";
      }
      if (tab === "lines") {
        paperPage.dataset.lines = value;
      }
      if (tab === "borders") {
        paperPage.dataset.border = value;
      }
      if (tab === "numbers") {
        document.getElementById("pageNumber").style.display =
          value === "show" ? "block" : "none";
      }
      saveCurrentPage();
    });

    options.appendChild(button);
  });
}

document.getElementById("applyPaper").addEventListener("click", () => {
  saveCurrentPage();
  paperPanel.classList.add("hidden");
});

function applyPaperStyle(style) {
  selectedPaper = style;
  for (let i = 1; i <= 40; i++) {
    paperPage.classList.remove(`paper-style-${i}`);
  }
  paperPage.classList.add(style);

  const color = paperPage.dataset.customColor;
  if (color) {
    paperPage.style.backgroundColor = color;
    paperPage.style.backgroundImage = "none";
  } else {
    paperPage.style.backgroundColor = "";
    paperPage.style.backgroundImage = "";
  }
}

// RENDER INDEX INSIDE PAGE 01
function renderIndexList() {
  const list = document.getElementById("indexList");
  list.innerHTML = "";

  // List all writing pages (starting from index 1)
  for (let i = 1; i < pages.length; i++) {
    const page = pages[i];
    const row = document.createElement("div");
    row.className = "index-row";

    const titleSpan = document.createElement("span");
    titleSpan.className = "index-row-title";
    titleSpan.textContent = `${String(i).padStart(2, "0")}. ${page.title || "Untitled Entry"}`;

    const metaDiv = document.createElement("div");
    metaDiv.className = "index-row-meta";
    metaDiv.innerHTML = `<strong>Page ${String(i + 1).padStart(2, "0")}</strong>`;

    if (pages.length > 2) {
      const delBtn = document.createElement("button");
      delBtn.className = "delete-page-btn";
      delBtn.textContent = "🗑";
      delBtn.title = "Delete this page";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        pages.splice(i, 1);
        saveDiary();
        renderIndexList();
        updatePageNumber();
      });
      metaDiv.appendChild(delBtn);
    }

    row.append(titleSpan, metaDiv);
    row.addEventListener("click", () => {
      saveCurrentPage();
      loadPage(i);
    });

    list.appendChild(row);
  }
}

// ADD NEW PAGE FROM PAGE 01 INDEX
document.getElementById("addIndexEntryBtn").addEventListener("click", () => {
  const input = document.getElementById("newIndexTitle");
  const titleText = input.value.trim();
  if (!titleText) return;

  saveCurrentPage();
  pages.push({
    isIndex: false,
    title: titleText,
    content: "",
    paper: "paper-style-1",
    date: new Date().toLocaleDateString()
  });
  saveDiary();
  input.value = "";
  loadPage(pages.length - 1);
});

// NAVIGATION BUTTONS
document.getElementById("indexButton").addEventListener("click", () => {
  saveCurrentPage();
  loadPage(0);
});

document.getElementById("newPageButton").addEventListener("click", () => {
  saveCurrentPage();
  pages.push({
    isIndex: false,
    title: "",
    content: "",
    paper: selectedPaper === "paper-style-2" ? "paper-style-1" : selectedPaper,
    customColor: paperPage.dataset.customColor || "",
    lines: paperPage.dataset.lines || "none",
    border: paperPage.dataset.border || "double",
    date: new Date().toLocaleDateString()
  });
  saveDiary();
  loadPage(pages.length - 1);
});

document.getElementById("nextPage").addEventListener("click", () => {
  saveCurrentPage();
  if (currentPage < pages.length - 1) {
    loadPage(currentPage + 1);
  }
});

document.getElementById("previousPage").addEventListener("click", () => {
  saveCurrentPage();
  if (currentPage > 0) {
    loadPage(currentPage - 1);
  }
});

// ABOUT PANEL
document.getElementById("aboutButton").addEventListener("click", () => {
  aboutPanel.classList.remove("hidden");
});

document.getElementById("closeAbout").addEventListener("click", () => {
  aboutPanel.classList.add("hidden");
});

// INITIALIZE
loadPage(0);