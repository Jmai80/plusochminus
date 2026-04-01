// ===== SUPABASE =====
const SUPABASE_URL = "https://oyhbdwtwtjtskfzwysrc.supabase.co";
const SUPABASE_KEY = "sb_publishable_kiKGG5B390hjmaIMqi3GXA_H8Qb_vB_";

// ===== SPELSTATUS =====
let currentQuestion = 0;
let score = 0;
let timeLeft = 20;
let timerInterval = null;
let correctAnswer = "";
let questions = [];

// ===== HÄMTA ELEMENT =====
const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const endScreen = document.getElementById("end-screen");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const saveBtn = document.getElementById("save-btn");
const questionNumberEl = document.getElementById("question-number");
const questionEl = document.getElementById("question");
const timerText = document.getElementById("timer-text");
const timerBar = document.getElementById("timer-bar");
const feedbackEl = document.getElementById("feedback");
const finalScoreEl = document.getElementById("final-score");
const playerNameInput = document.getElementById("player-name");
const choiceBtns = document.querySelectorAll(".choice-btn");

// ===== BERÄKNA POÄNG =====
function calculatePoints() {
  if (timeLeft >= 13) return 3;
  if (timeLeft >= 7) return 2;
  return 1;
}

// ===== GENERERA ALLA FRÅGOR =====
function generateQuestions() {
  const qs = [];
  for (let i = 0; i < 15; i++) {
    qs.push(generateMathQuestion());
  }
  return shuffle(qs);
}

// ===== GENERERA EN PLUS/MINUS-FRÅGA =====
function generateMathQuestion() {
  // Välj mellan addition eller subtraktion (50/50)
  const isAddition = Math.random() > 0.5;
  
  let num1, num2, answer, questionText;
  
  if (isAddition) {
    // Addition: två tal mellan 1 och 100
    num1 = Math.floor(Math.random() * 90) + 10; // 10-99
    num2 = Math.floor(Math.random() * 90) + 10; // 10-99
    answer = num1 + num2;
    questionText = `${num1} + ${num2} = ?`;
  } else {
    // Subtraktion: första talet större än andra, resultat mellan 1 och 100
    num1 = Math.floor(Math.random() * 90) + 30; // 30-119
    num2 = Math.floor(Math.random() * (num1 - 1)) + 1; // 1 till num1-1
    answer = num1 - num2;
    questionText = `${num1} - ${num2} = ?`;
  }
  
  // Generera felaktiga svarsalternativ
  const wrongAnswers = generateWrongAnswers(answer);
  
  return {
    type: "math",
    question: questionText,
    correct: answer.toString(),
    choices: shuffle([answer.toString(), ...wrongAnswers])
  };
}

// ===== GENERERA FELAKTIGA SVARSALTERNATIV =====
function generateWrongAnswers(correct) {
  const wrongs = new Set();
  const offsets = [-5, -3, -2, -1, 1, 2, 3, 5, 7, 10, -10, -7];
  const shuffledOffsets = shuffle(offsets);
  
  for (const offset of shuffledOffsets) {
    let wrong = correct + offset;
    // Se till att svaret inte blir negativt och att det inte är samma som rätt svar
    if (wrong >= 0 && wrong !== correct && wrong >= 0 && wrong <= 200) {
      wrongs.add(wrong.toString());
    }
    if (wrongs.size >= 3) break;
  }
  
  // Om vi inte fick 3 felaktiga svar, lägg till några standardvärden
  if (wrongs.size < 3) {
    const fallbacks = [correct + 1, correct - 1, correct + 2];
    for (const fb of fallbacks) {
      if (fb !== correct && fb >= 0 && fb <= 200 && wrongs.size < 3) {
        wrongs.add(fb.toString());
      }
    }
  }
  
  return [...wrongs];
}

// ===== BLANDA ARRAY =====
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ===== STARTA SPELET =====
function startGame() {
  currentQuestion = 0;
  score = 0;
  questions = generateQuestions();
  playerNameInput.value = "";
  saveBtn.disabled = false;
  saveBtn.textContent = "Spara";

  startScreen.classList.add("hidden");
  endScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  loadQuestion();
  loadHighscores();
}

// ===== LADDA FRÅGA =====
function loadQuestion() {
  if (currentQuestion >= 15) {
    endGame();
    return;
  }

  const q = questions[currentQuestion];
  questionNumberEl.textContent = currentQuestion + 1;
  questionEl.textContent = q.question;
  correctAnswer = q.correct;
  feedbackEl.textContent = "";
  feedbackEl.className = "";

  choiceBtns.forEach((btn, i) => {
    btn.textContent = q.choices[i];
    btn.className = "choice-btn";
    btn.disabled = false;
  });

  startTimer();
}

// ===== TIMER =====
function startTimer() {
  clearInterval(timerInterval);
  timeLeft = 20;
  timerText.textContent = timeLeft;
  timerBar.style.width = "100%";
  timerBar.style.backgroundColor = "#538d4e";

  timerInterval = setInterval(() => {
    timeLeft--;
    timerText.textContent = timeLeft;
    timerBar.style.width = `${(timeLeft / 20) * 100}%`;

    if (timeLeft <= 7) {
      timerBar.style.backgroundColor = "#e53935";
    }

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      handleTimeout();
    }
  }, 1000);
}

// ===== TIMEOUT =====
function handleTimeout() {
  feedbackEl.textContent = `Tiden är ute! Rätt svar: ${correctAnswer}`;
  feedbackEl.className = "wrong";

  choiceBtns.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correctAnswer) {
      btn.classList.add("correct");
    }
  });

  setTimeout(() => {
    currentQuestion++;
    loadQuestion();
  }, 2000);
}

// ===== KONTROLLERA SVAR =====
function checkAnswer(btn, selected) {
  clearInterval(timerInterval);
  choiceBtns.forEach(b => b.disabled = true);

  if (selected === correctAnswer) {
    const points = calculatePoints();
    score += points;
    btn.classList.add("correct");
    feedbackEl.textContent = `✅ Rätt! +${points} poäng`;
    feedbackEl.className = "correct";
  } else {
    btn.classList.add("wrong");
    feedbackEl.textContent = `❌ Fel! Rätt svar: ${correctAnswer}`;
    feedbackEl.className = "wrong";
    choiceBtns.forEach(b => {
      if (b.textContent === correctAnswer) {
        b.classList.add("correct");
      }
    });
  }

  setTimeout(() => {
    currentQuestion++;
    loadQuestion();
  }, 2000);
}

// ===== AVSLUTA SPELET =====
function endGame() {
  clearInterval(timerInterval);
  gameScreen.classList.add("hidden");
  endScreen.classList.remove("hidden");
  finalScoreEl.textContent = `Du fick ${score} poäng av 45 möjliga!`;
}

// ===== SUPABASE: SPARA =====
async function saveScore(name, points) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/plusochminus`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`
      },
      body: JSON.stringify({ name: name, score: points })
    });
    return response.ok;
  } catch (error) {
    console.error("Error saving score:", error);
    return false;
  }
}

// ===== SUPABASE: HÄMTA =====
async function loadHighscores() {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/plusochminus?select=name,score&order=score.desc&limit=10`, {
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`
      }
    });
    const data = await response.json();
    renderHighscores(data);
  } catch (error) {
    console.error("Error loading highscores:", error);
    renderHighscores([]);
  }
}

// ===== RENDERA HIGHSCORE =====
function renderHighscores(scores) {
  const list = document.getElementById("highscore-list");
  list.innerHTML = "";
  
  if (!scores || scores.length === 0) {
    const li = document.createElement("li");
    li.innerHTML = `<span>Inga resultat än</span>`;
    li.style.justifyContent = "center";
    list.appendChild(li);
    return;
  }
  
  scores.forEach(s => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${escapeHtml(s.name)}</span>
      <span class="score-points">${s.score} poäng</span>
    `;
    list.appendChild(li);
  });
}

// ===== Hjälpfunktion för att undvika XSS =====
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ===== EVENT LISTENERS =====
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", () => {
  endScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
});

choiceBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    // Kontrollera att knappen inte är disabled
    if (!btn.disabled) {
      checkAnswer(btn, btn.textContent);
    }
  });
});

saveBtn.addEventListener("click", async () => {
  const name = playerNameInput.value.trim();
  if (!name) {
    feedbackEl.textContent = "Vänligen skriv in ditt namn";
    feedbackEl.className = "wrong";
    setTimeout(() => {
      feedbackEl.textContent = "";
      feedbackEl.className = "";
    }, 2000);
    return;
  }
  
  saveBtn.disabled = true;
  saveBtn.textContent = "Sparar...";
  
  const ok = await saveScore(name, score);
  if (ok) {
    saveBtn.textContent = "Sparad!";
    await loadHighscores();
  } else {
    saveBtn.textContent = "Misslyckades";
    saveBtn.disabled = false;
    setTimeout(() => {
      saveBtn.textContent = "Spara";
    }, 2000);
  }
});

// ===== LADDA HIGHSCORE VID START =====
loadHighscores();