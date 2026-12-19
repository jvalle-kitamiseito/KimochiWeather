"use strict";

// ==============================
// HTMLの要素を取得
// ==============================

const moodButtons = document.querySelectorAll(".mood-button");
const moodMessage = document.querySelector("#moodMessage");
const memo = document.querySelector("#memo");
const saveButton = document.querySelector("#saveButton");
const saveMessage = document.querySelector("#saveMessage");

const todayText = document.querySelector("#todayText");
const calendar = document.querySelector("#calendar");
const monthText = document.querySelector("#monthText");

const prevMonth = document.querySelector("#prevMonth");
const nextMonth = document.querySelector("#nextMonth");

const recordCount = document.querySelector("#recordCount");
const moodSummary = document.querySelector("#moodSummary");
// 円グラフの表示場所
const moodChart = document.querySelector("#moodChart");
const chartLegend = document.querySelector("#chartLegend");

// ==============================
// 気分のデータ
// ==============================

const moods = {
  5: { name: "快晴", emoji: "☀️", message: "最高に楽しい一日！" },
  4: { name: "晴れ", emoji: "🌤️", message: "いい一日だった！" },
  3: { name: "くもり", emoji: "☁️", message: "普通の一日だった" },
  2: { name: "雨", emoji: "🌧️", message: "少し嫌なことがあった" },
  1: { name: "嵐", emoji: "⛈️", message: "とてもつらい一日だった" },
};

// ==============================
// 日付の設定
// ==============================

const now = new Date();

const today = formatDate(now);

todayText.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

// 表示するカレンダーの年月
let displayYear = now.getFullYear();
let displayMonth = now.getMonth();

// 選択中の気分
let selectedMood = null;
// 編集中の日付
let editingDate = today;

// ==============================
// 記録データの読み込み
// ==============================

let records = {};

const savedRecords = localStorage.getItem("moodRecords");

if (savedRecords !== null) {
  try {
    records = JSON.parse(savedRecords) || {};
  } catch (error) {
    records = {};
  }
}

// ==============================
// 日付を文字列にする関数
// ==============================

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ==============================
// 今日の記録を読み込む
// ==============================

function loadToday() {
  const todayRecord = records[today];

  if (todayRecord) {
    selectedMood = todayRecord.mood;
    memo.value = todayRecord.memo || "";
    selectMoodButton();
    showMoodMessage();
  }
}

loadToday();

// ==============================
// 気分を選択する
// ==============================

moodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedMood = Number(button.dataset.mood);

    selectMoodButton();
    showMoodMessage();
  });
});

// 選択中のボタンを光らせる
function selectMoodButton() {
  moodButtons.forEach((button) => {
    const mood = Number(button.dataset.mood);

    button.classList.toggle("selected", mood === selectedMood);
  });
}

// 選んだ気分のメッセージを表示
function showMoodMessage() {
  if (selectedMood === null) return;

  moodMessage.textContent =
    moods[selectedMood].emoji + " " + moods[selectedMood].message;
}

// ==============================
// 記録を保存する
// ==============================

saveButton.addEventListener("click", () => {
  if (selectedMood === null) {
    saveMessage.textContent = "先に今日の気分を選んでください！";
    return;
  }

  // 今日の記録を作成
  // 選択した日付の記録を作成
  records[editingDate] = {
    mood: selectedMood,
    memo: memo.value,
  };

  // ブラウザに保存
  localStorage.setItem("moodRecords", JSON.stringify(records));

  saveMessage.textContent = `${editingDate} の記録を保存しました！☀️`;

  // カレンダーと集計を更新
  renderCalendar();
  renderSummary();
  renderMoodChart();
});

// ==============================
// カレンダーを表示する
// ==============================

function renderCalendar() {
  calendar.innerHTML = "";

  // 年月の表示
  monthText.textContent = `${displayYear}年 ${displayMonth + 1}月`;

  // 曜日の表示
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];

  weekdays.forEach((day) => {
    const div = document.createElement("div");

    div.classList.add("calendar-day", "weekday");
    div.textContent = day;

    calendar.appendChild(div);
  });

  // 月の最初の曜日
  const firstDay = new Date(displayYear, displayMonth, 1).getDay();

  // 月の日数
  const lastDate = new Date(displayYear, displayMonth + 1, 0).getDate();

  // 最初の空白を作る
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");

    calendar.appendChild(empty);
  }

  // 1日から月末まで表示
  for (let day = 1; day <= lastDate; day++) {
    const div = document.createElement("div");

    div.classList.add("calendar-day");

    const date = new Date(displayYear, displayMonth, day);

    const dateKey = formatDate(date);

    // 日付を表示
    const dateNumber = document.createElement("span");
    dateNumber.textContent = day;

    div.appendChild(dateNumber);

    // 日付をクリックしたら記録を読み込む
    div.addEventListener("click", () => {
      editingDate = dateKey;

      // 選択した日の記録を取得
      const record = records[editingDate];

      if (record) {
        // 記録がある場合
        selectedMood = record.mood;
        memo.value = record.memo || "";
      } else {
        // 記録がない場合
        selectedMood = null;
        memo.value = "";
      }

      // 気分ボタンとメッセージを更新
      selectMoodButton();

      if (selectedMood !== null) {
        showMoodMessage();
      } else {
        moodMessage.textContent = "気分を選んでください！";
      }

      saveMessage.textContent = `${displayMonth + 1}月${day}日の記録を編集中`;
      todayText.textContent = `${displayYear}年${displayMonth + 1}月${day}日`;
      renderCalendar();
    });

    // 今日なら枠を付ける
    if (dateKey === today) {
      div.classList.add("today");
    }
    // 編集中の日付なら枠を付ける
    if (dateKey === editingDate) {
      div.classList.add("editing");
    }

    // 記録があれば天気を表示
    if (records[dateKey]) {
      const weather = document.createElement("span");

      weather.classList.add("weather");

      const mood = records[dateKey].mood;

      if (moods[mood]) {
        weather.textContent = moods[mood].emoji;
      }

      div.appendChild(weather);

      div.title = records[dateKey].memo || moods[mood].name;
    }

    calendar.appendChild(div);
  }
}

// ==============================
// 月を移動する
// ==============================

prevMonth.addEventListener("click", () => {
  displayMonth--;

  if (displayMonth < 0) {
    displayMonth = 11;
    displayYear--;
  }

  renderCalendar();
  renderSummary();
  renderMoodChart();
});

nextMonth.addEventListener("click", () => {
  displayMonth++;

  if (displayMonth > 11) {
    displayMonth = 0;
    displayYear++;
  }

  renderCalendar();
  renderSummary();
  renderMoodChart();
});

// ==============================
// 今月の気分を集計する
// ==============================

function renderSummary() {
  moodSummary.innerHTML = "";

  let count = 0;

  const counts = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  // 今月の記録を数える
  Object.keys(records).forEach((date) => {
    const parts = date.split("-").map(Number);

    const year = parts[0];
    const month = parts[1] - 1;

    if (year === displayYear && month === displayMonth) {
      const mood = records[date].mood;

      if (moods[mood]) {
        count++;
        counts[mood]++;
      }
    }
  });

  recordCount.textContent = `記録：${count}日`;

  // 気分ごとの集計を表示
  Object.keys(moods).forEach((key) => {
    const div = document.createElement("div");

    div.classList.add("summary-item");

    div.textContent = `${moods[key].emoji} ${moods[key].name}：${counts[key]}日`;

    moodSummary.appendChild(div);
  });
}

// ==============================
// 今月の気分を円グラフにする
// ==============================

function renderMoodChart() {
  // 気分ごとの色
  const colors = {
    5: "#FFD54F",
    4: "#FFB74D",
    3: "#90A4AE",
    2: "#64B5F6",
    1: "#9575CD",
  };

  // 気分ごとの記録数
  const counts = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  let total = 0;

  // 今月の記録を数える
  Object.keys(records).forEach((date) => {
    const parts = date.split("-").map(Number);

    const year = parts[0];
    const month = parts[1] - 1;

    if (year === displayYear && month === displayMonth) {
      const mood = records[date].mood;

      if (moods[mood]) {
        counts[mood]++;
        total++;
      }
    }
  });

  // グラフの色と割合を計算
  let currentAngle = 0;
  const gradients = [];

  Object.keys(moods).forEach((key) => {
    const percentage = total === 0 ? 0 : (counts[key] / total) * 100;

    const nextAngle = currentAngle + percentage * 3.6;

    if (percentage > 0) {
      gradients.push(`${colors[key]} ${currentAngle}deg ${nextAngle}deg`);
    }

    currentAngle = nextAngle;
  });

  // 円グラフを表示
  if (total === 0) {
    moodChart.style.background = "#eeeeee";
  } else {
    moodChart.style.background = `conic-gradient(${gradients.join(", ")})`;
  }

  // グラフの説明を作る
  chartLegend.innerHTML = "";

  if (total === 0) {
    chartLegend.textContent = "まだ記録がありません";
    return;
  }

  Object.keys(moods).forEach((key) => {
    const percentage = (counts[key] / total) * 100;

    const div = document.createElement("div");
    div.classList.add("legend-item");

    const color = document.createElement("span");
    color.classList.add("legend-color");
    color.style.backgroundColor = colors[key];

    const text = document.createElement("span");
    text.textContent = `${moods[key].emoji} ${moods[key].name}：${percentage.toFixed(1)}%（${counts[key]}日）`;

    div.appendChild(color);
    div.appendChild(text);

    chartLegend.appendChild(div);
  });
}

// ==============================
// 最初の画面を表示
// ==============================

renderCalendar();
renderSummary();
renderMoodChart();
