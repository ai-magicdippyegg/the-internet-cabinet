(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const toast = (message) => {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast.timeout);
    toast.timeout = setTimeout(() => el.classList.remove("show"), 2400);
  };

  // Header, live clock, visit counter, and colour themes.
  const clock = $("#live-clock");
  const updateClock = () => {
    if (clock) clock.textContent = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).format(new Date());
  };
  updateClock();
  setInterval(updateClock, 1000);
  $("#year").textContent = new Date().getFullYear();

  let visit = 1;
  try {
    visit = Number(localStorage.getItem("cabinet-visits") || 0) + 1;
    localStorage.setItem("cabinet-visits", String(visit));
  } catch (_) {}
  $("#visit-counter").textContent = "VISITOR #" + String(visit).padStart(3, "0");

  const themeButton = $("#theme-toggle");
  try {
    if (localStorage.getItem("cabinet-theme") === "night") document.body.classList.add("theme-night");
  } catch (_) {}
  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("theme-night");
    const mode = document.body.classList.contains("theme-night") ? "night" : "day";
    try { localStorage.setItem("cabinet-theme", mode); } catch (_) {}
    toast(mode === "night" ? "Night shift activated." : "Daylight restored.");
  });

  const nav = $("#main-nav");
  const menuToggle = $("#menu-toggle");
  menuToggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(opened));
  });
  $$(".nav-link").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
        }
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(section => observer.observe(section));
  }

  const surpriseTargets = ["#arcade", "#workshop", "#pixel-room", "#field-notes", "#directory", "#guestbook"];
  $("#surprise-me").addEventListener("click", () => {
    const target = surpriseTargets[Math.floor(Math.random() * surpriseTargets.length)];
    document.querySelector(target).scrollIntoView({ behavior: "smooth" });
    toast("The cabinet has chosen your next destination.");
  });

  // Game 001: number goblin.
  let secretNumber = Math.floor(Math.random() * 100) + 1;
  let guessCount = 0;
  const guessInput = $("#guess-input");
  const guessFeedback = $("#guess-feedback");
  const submitGuess = () => {
    const value = Number(guessInput.value);
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      guessFeedback.textContent = "Choose a whole number from 1 to 100.";
      return;
    }
    guessCount++;
    if (value === secretNumber) {
      guessFeedback.textContent = "You got it in " + guessCount + (guessCount === 1 ? " guess!" : " guesses!") + " The goblin is impressed.";
      toast("Goblin defeated. Congratulations.");
      guessInput.disabled = true;
      $("#guess-submit").disabled = true;
    } else {
      const distance = Math.abs(value - secretNumber);
      const hint = distance <= 5 ? "VERY close!" : distance <= 15 ? "Getting warmer." : "Not even remotely.";
      guessFeedback.textContent = (value < secretNumber ? "Too low. " : "Too high. ") + hint + " Attempts: " + guessCount + ".";
    }
    guessInput.select();
  };
  $("#guess-submit").addEventListener("click", submitGuess);
  guessInput.addEventListener("keydown", event => { if (event.key === "Enter") submitGuess(); });
  $("#guess-reset").addEventListener("click", () => {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    guessCount = 0;
    guessInput.value = "";
    guessInput.disabled = false;
    $("#guess-submit").disabled = false;
    guessFeedback.textContent = "A new number. A new goblin. Good luck.";
  });

  // Game 002: rock, paper, scissors.
  const rpsScore = { you: 0, draw: 0, cpu: 0 };
  const rpsOptions = ["rock", "paper", "scissors"];
  const rpsNames = { rock: "Rock", paper: "Paper", scissors: "Scissors" };
  $$("[data-rps]").forEach(button => button.addEventListener("click", () => {
    const you = button.dataset.rps;
    const cpu = rpsOptions[Math.floor(Math.random() * 3)];
    let result;
    if (you === cpu) { result = "draw"; rpsScore.draw++; }
    else if ((you === "rock" && cpu === "scissors") || (you === "paper" && cpu === "rock") || (you === "scissors" && cpu === "paper")) {
      result = "win"; rpsScore.you++;
    } else { result = "lose"; rpsScore.cpu++; }
    $("#rps-feedback").textContent = "You: " + rpsNames[you] + " · Cabinet: " + rpsNames[cpu] + " — " + (result === "win" ? "You win!" : result === "draw" ? "It's a draw!" : "Cabinet wins!");
    $("#rps-you").textContent = rpsScore.you;
    $("#rps-draw").textContent = rpsScore.draw;
    $("#rps-cpu").textContent = rpsScore.cpu;
  }));

  // Game 003: ten-second click challenge.
  let clickCount = 0, clickTime = 10, clickInterval = null, clickRunning = false;
  const clickButton = $("#click-start");
  const renderClick = () => { $("#click-count").textContent = clickCount; };
  const finishClick = () => {
    clearInterval(clickInterval);
    clickRunning = false;
    clickButton.textContent = "TRY AGAIN";
    $("#click-feedback").textContent = "Time! You managed " + clickCount + " clicks. " + (clickCount >= 50 ? "Your mouse is a blur." : clickCount >= 25 ? "A respectable clicking performance." : "A warm-up round, perhaps?");
    $("#click-timer-bar").style.width = "0%";
  };
  clickButton.addEventListener("click", () => {
    if (clickRunning) {
      clickCount++;
      renderClick();
      return;
    }
    clickCount = 1; clickTime = 10; clickRunning = true;
    renderClick();
    clickButton.textContent = "CLICK!";
    $("#click-feedback").textContent = "Keep clicking this button until time runs out!";
    $("#click-timer-bar").style.width = "100%";
    const started = Date.now();
    clickInterval = setInterval(() => {
      clickTime = Math.max(0, 10 - (Date.now() - started) / 1000);
      $("#click-timer-bar").style.width = (clickTime * 10) + "%";
      if (clickTime <= 0) finishClick();
    }, 50);
  });
  $("#click-feedback").textContent = "Press the button to start. It becomes the click target.";

  // Game 004: sequence memory.
  const pads = $$("[data-pad]");
  let memorySequence = [], memoryPosition = 0, memoryBusy = false;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const flashPad = async index => {
    pads[index].classList.add("active");
    await wait(360);
    pads[index].classList.remove("active");
    await wait(130);
  };
  const playSequence = async () => {
    memoryBusy = true;
    $("#memory-feedback").textContent = "Watch the pattern...";
    await wait(300);
    for (const number of memorySequence) await flashPad(number);
    memoryPosition = 0;
    memoryBusy = false;
    $("#memory-feedback").textContent = "Your turn. Repeat the pattern!";
  };
  const startMemory = () => {
    memorySequence = [Math.floor(Math.random() * 4)];
    playSequence();
  };
  $("#memory-start").addEventListener("click", startMemory);
  pads.forEach((pad, index) => pad.addEventListener("click", async () => {
    if (memoryBusy || !memorySequence.length) return;
    await flashPad(index);
    if (memorySequence[memoryPosition] !== index) {
      $("#memory-feedback").textContent = "Oops. You reached " + memorySequence.length + " step(s). Try again!";
      memorySequence = [];
      return;
    }
    memoryPosition++;
    if (memoryPosition === memorySequence.length) {
      $("#memory-feedback").textContent = "Correct! Level " + (memorySequence.length + 1) + " incoming...";
      memoryBusy = true;
      await wait(650);
      memorySequence.push(Math.floor(Math.random() * 4));
      playSequence();
    }
  }));

  // Workshop 001: excuse generator.
  const excuses = [
    "The printer is currently negotiating with the paper.",
    "My keyboard has entered a period of personal reflection.",
    "A small administrative cloud is blocking the route.",
    "The task has been temporarily misplaced in another dimension.",
    "My computer is performing an interpretive dance with its updates.",
    "The spreadsheet and I are no longer on speaking terms.",
    "A committee of very small hamsters has requested a delay.",
    "I was waiting for the loading spinner to finish its performance.",
    "The internet goblin needed to borrow my attention.",
    "The file exists, but only on Tuesdays.",
    "I accidentally sorted my thoughts alphabetically.",
    "The instructions were written in a font I have not unlocked yet.",
    "The situation is under control, just not by me.",
    "I have encountered an unexpected amount of yesterday."
  ];
  $("#excuse-generate").addEventListener("click", () => {
    $("#excuse-output").textContent = excuses[Math.floor(Math.random() * excuses.length)];
  });

  // Workshop 002: colour laboratory.
  const colourNames = ["Mossy Keyboard", "Suspicious Apricot", "Late Afternoon", "Basement Window", "Soft Static", "Ocean Receipt", "Dusty Planet", "Almost Mint", "Old Monitor", "Velvet Button", "Electric Pickle", "Quiet Tangerine", "Library Carpet", "Blueberry Circuit", "Moonlit Puddle", "Unclaimed Umbrella"];
  const colourPersonalities = ["It knows a surprisingly large amount about birds.", "Quietly confident. Probably owns a filing cabinet.", "The colour equivalent of a comfy chair.", "Has definitely seen some things.", "Mildly chaotic, but in a helpful way.", "Would bring snacks to a meeting."];
  $("#colour-generate").addEventListener("click", () => {
    const hex = "#" + Math.floor(Math.random() * 16777216).toString(16).padStart(6, "0").toUpperCase();
    $("#colour-swatch").style.background = hex;
    $("#colour-name").textContent = colourNames[Math.floor(Math.random() * colourNames.length)];
    $("#colour-hex").textContent = hex;
    $("#colour-hex").title = colourPersonalities[Math.floor(Math.random() * colourPersonalities.length)];
  });

  // Workshop 003: imaginary units.
  const unitInput = $("#unit-input");
  const updateUnit = () => {
    const amount = Number(unitInput.value);
    $("#unit-result").textContent = (Number.isFinite(amount) ? amount : 0) + " bananas = " + ((Number.isFinite(amount) ? amount : 0) * 4) + " pocket hamsters";
  };
  unitInput.addEventListener("input", updateUnit);
  updateUnit();

  // Workshop 004: timer.
  let timerSeconds = 60, timerRemaining = 60, timerInterval = null, timerRunning = false;
  const renderTimer = () => {
    const mins = Math.floor(timerRemaining / 60);
    const secs = timerRemaining % 60;
    $("#timer-readout").textContent = String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  };
  const stopTimer = () => { clearInterval(timerInterval); timerInterval = null; timerRunning = false; $("#timer-start").textContent = "START"; };
  $$(".timer-presets button").forEach(button => button.addEventListener("click", () => {
    stopTimer();
    timerSeconds = Number(button.dataset.seconds);
    timerRemaining = timerSeconds;
    $$(".timer-presets button").forEach(b => b.classList.toggle("selected", b === button));
    $("#timer-feedback").textContent = "Timer set. Time is standing by.";
    renderTimer();
  }));
  $("#timer-start").addEventListener("click", () => {
    if (timerRunning) { stopTimer(); $("#timer-feedback").textContent = "Timer paused."; return; }
    if (timerRemaining <= 0) timerRemaining = timerSeconds;
    timerRunning = true;
    $("#timer-start").textContent = "PAUSE";
    $("#timer-feedback").textContent = "The clock is doing its thing.";
    timerInterval = setInterval(() => {
      timerRemaining--;
      renderTimer();
      if (timerRemaining <= 0) {
        stopTimer();
        $("#timer-feedback").textContent = "Time's up! You have successfully experienced a minute.";
        toast("Timer complete!");
      }
    }, 1000);
  });
  $("#timer-reset").addEventListener("click", () => {
    stopTimer(); timerRemaining = timerSeconds; renderTimer();
    $("#timer-feedback").textContent = "Back to the beginning.";
  });
  renderTimer();

  // Workshop 005: harmless simulated terminal.
  const terminalOutput = $("#terminal-output");
  const terminalForm = $("#terminal-form");
  const terminalInput = $("#terminal-input");
  const terminalLines = [
    "The terminal is a simulation. No system commands are executed.",
    "The cabinet is bigger on the inside.",
    "A suspiciously small pigeon has been promoted to manager.",
    "Error 418: I am a teapot. Please bring a cup.",
    "Today's forecast: scattered pixels with a chance of nonsense.",
    "You are doing an excellent job of pressing keys."
  ];
  const terminalCommands = {
    help: "AVAILABLE COMMANDS<br><b>help</b> — list commands<br><b>about</b> — about the cabinet<br><b>date</b> — current local date<br><b>fortune</b> — receive wisdom<br><b>rooms</b> — list departments<br><b>clear</b> — clear terminal<br><b>whoami</b> — identify visitor<br><b>sudo</b> — absolutely not",
    about: "CABINET OS 1.0.0<br>A purely imaginary operating environment for a very real website.<br>Built from HTML, CSS, JavaScript, and an unreasonable amount of enthusiasm.",
    date: () => new Date().toString(),
    fortune: () => terminalLines[Math.floor(Math.random() * terminalLines.length)],
    rooms: "LOBBY · ARCADE · WORKSHOP · PIXEL ROOM · FIELD NOTES · DIRECTORY · GUESTBOOK",
    whoami: "visitor — curious, probably needs a snack",
    sudo: "Nice try. The cabinet is not granting administrator privileges today.",
    ls: "arcade/  workshop/  field-notes/  pixel-room/  guestbook/  questionable-ideas.txt",
    pwd: "/cabinet/very-large-website",
    ping: "pong. pong. pong. You have excellent reflexes.",
    coffee: " ☕ Coffee subroutine activated. Please imagine a satisfying sip."
  };
  terminalForm.addEventListener("submit", event => {
    event.preventDefault();
    const command = terminalInput.value.trim().toLowerCase();
    if (!command) return;
    const line = document.createElement("div");
    line.innerHTML = '<span style="color:#9ec59a">visitor@cabinet:~$</span> ' + escapeHtml(command);
    terminalOutput.appendChild(line);
    const response = terminalCommands[command];
    const result = document.createElement("div");
    if (command === "clear") terminalOutput.innerHTML = "";
    else {
      result.innerHTML = typeof response === "function" ? escapeHtml(response()) : response || "Command not found. Type <b>help</b> for a list of commands.";
      result.style.marginBottom = "7px";
      terminalOutput.appendChild(result);
    }
    terminalInput.value = "";
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  });
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  // Workshop 006: acronym generator.
  const acronymWords = ["Absolutely", "Brilliant", "Curious", "Delightful", "Excellent", "Fantastic", "Genuinely", "Highly", "Incredible", "Jolly", "Kindly", "Legendary", "Magnificent", "Noteworthy", "Oddly", "Possibly", "Quite", "Remarkably", "Splendid", "Terrific", "Unreasonably", "Very", "Wonderful", "X-traordinary", "Yearly", "Zesty"];
  const acronymInput = $("#acronym-input");
  const makeAcronym = () => {
    const word = (acronymInput.value.trim() || "CABINET").replace(/[^a-z]/gi, "").toUpperCase().slice(0, 20);
    if (!word) { $("#acronym-output").textContent = "Please enter at least one letter."; return; }
    const words = [...word].map(letter => {
      const pool = acronymWords.filter(item => item[0].toUpperCase() === letter);
      return letter + ". " + (pool.length ? pool[Math.floor(Math.random() * pool.length)] : "Extraordinary");
    });
    $("#acronym-output").textContent = word.split("").join(". ") + ". — " + words.map(item => item.slice(3)).join(" ");
  };
  $("#acronym-generate").addEventListener("click", makeAcronym);
  acronymInput.addEventListener("keydown", event => { if (event.key === "Enter") makeAcronym(); });

  // Pixel room: 20 x 20 local canvas.
  const pixelGrid = $("#pixel-grid");
  const pixelColours = ["#f0643c", "#e7bf4e", "#6d9274", "#4d7890", "#866fa6", "#d78fa1", "#282d28", "#a9a99b", "#f4efe2", "#ffffff", "#8e624c", "#7d9ca1"];
  let selectedColour = pixelColours[0];
  let painted = new Set();
  let pointerPainting = false;
  for (let i = 0; i < 400; i++) {
    const pixel = document.createElement("button");
    pixel.type = "button";
    pixel.setAttribute("role", "gridcell");
    pixel.setAttribute("aria-label", "Pixel " + (i + 1));
    pixel.dataset.pixel = String(i);
    pixelGrid.appendChild(pixel);
  }
  const updatePixelCount = () => { $("#pixel-count").textContent = painted.size + " / 400"; };
  const paint = pixel => {
    if (!pixel || !pixel.dataset.pixel) return;
    const index = Number(pixel.dataset.pixel);
    pixel.style.background = selectedColour;
    painted.add(index);
    updatePixelCount();
  };
  pixelColours.forEach((colour, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.style.background = colour;
    button.title = colour;
    button.setAttribute("aria-label", "Select colour " + colour);
    if (index === 0) button.classList.add("selected");
    button.addEventListener("click", () => {
      selectedColour = colour;
      $$("#pixel-palette button").forEach(item => item.classList.toggle("selected", item === button));
    });
    $("#pixel-palette").appendChild(button);
  });
  pixelGrid.addEventListener("pointerdown", event => {
    const target = event.target.closest("[data-pixel]");
    if (!target) return;
    pointerPainting = true;
    paint(target);
  });
  pixelGrid.addEventListener("pointerover", event => {
    if (!pointerPainting || event.pointerType === "touch") return;
    paint(event.target.closest("[data-pixel]"));
  });
  window.addEventListener("pointerup", () => { pointerPainting = false; });
  pixelGrid.addEventListener("click", event => paint(event.target.closest("[data-pixel]")));
  $("#custom-colour").addEventListener("input", event => {
    selectedColour = event.target.value;
    $$("#pixel-palette button").forEach(button => button.classList.remove("selected"));
  });
  $("#pixel-clear").addEventListener("click", () => {
    $$("[data-pixel]", pixelGrid).forEach(pixel => pixel.style.background = "#fbf8ef");
    painted.clear(); updatePixelCount(); toast("A fresh blank canvas.");
  });
  $("#pixel-download").addEventListener("click", () => {
    const canvas = document.createElement("canvas");
    canvas.width = 400; canvas.height = 400;
    const context = canvas.getContext("2d");
    context.fillStyle = "#fbf8ef"; context.fillRect(0, 0, 400, 400);
    $$("[data-pixel]", pixelGrid).forEach((pixel, index) => {
      if (pixel.style.background) {
        context.fillStyle = pixel.style.background;
        context.fillRect((index % 20) * 20, Math.floor(index / 20) * 20, 20, 20);
      }
    });
    const link = document.createElement("a");
    link.download = "cabinet-pixel-art.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast("Your masterpiece has been downloaded.");
  });

  // Guestbook: entries are intentionally local to this browser only.
  const guestForm = $("#guestbook-form");
  const guestName = $("#guest-name");
  const guestMessage = $("#guest-message");
  const guestMessages = $("#guest-messages");
  const charCount = $("#guest-char-count");
  const renderGuestbook = () => {
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem("cabinet-guestbook") || "[]"); } catch (_) {}
    guestMessages.innerHTML = "";
    if (!entries.length) {
      const empty = document.createElement("div");
      empty.className = "empty-book";
      empty.textContent = "The guestbook is open. You could be the first entry.";
      guestMessages.appendChild(empty);
      return;
    }
    entries.slice().reverse().forEach(entry => {
      const article = document.createElement("article");
      article.className = "guest-entry";
      const title = document.createElement("strong");
      title.textContent = entry.name;
      const time = document.createElement("time");
      time.textContent = entry.date;
      const message = document.createElement("p");
      message.textContent = entry.message;
      article.append(title, time, message);
      guestMessages.appendChild(article);
    });
  };
  guestMessage.addEventListener("input", () => { charCount.textContent = guestMessage.value.length + " / 220"; });
  guestForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = guestName.value.trim().slice(0, 32);
    const message = guestMessage.value.trim().slice(0, 220);
    if (!name || !message) return;
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem("cabinet-guestbook") || "[]"); } catch (_) {}
    entries.push({ name, message, date: new Date().toLocaleDateString() });
    entries = entries.slice(-30);
    try { localStorage.setItem("cabinet-guestbook", JSON.stringify(entries)); }
    catch (_) { toast("This browser could not save the entry."); return; }
    guestForm.reset();
    charCount.textContent = "0 / 220";
    renderGuestbook();
    toast("Your note has been added to this browser's guestbook.");
  });
  renderGuestbook();

  // A handful of pleasant little usability details.
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  });
  // Museum: let visitors browse the web-history exhibition by era.
  $(".museum-filter").forEach(button => button.addEventListener("click", () => {
    const era = button.dataset.era;
    $(".museum-filter").forEach(item => item.classList.toggle("selected", item === button));
    $(".museum-item").forEach(item => {
      item.hidden = era !== "all" && item.dataset.era !== era;
    });
  }));

  // Observatory: live clocks in several time zones, with no external API.
  const zones = ["Australia/Melbourne", "Europe/London", "America/New_York", "Asia/Tokyo"];
  const timeFormatters = new Map(zones.map(zone => [zone, new Intl.DateTimeFormat("en-AU", {
    timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  })]));
  const dateFormatters = new Map(zones.map(zone => [zone, new Intl.DateTimeFormat("en-AU", {
    timeZone: zone, weekday: "short", day: "2-digit", month: "short", year: "numeric"
  })]));
  const updateObservatory = () => {
    const now = new Date();
    zones.forEach(zone => {
      const time = $("[data-zone='" + zone + "']");
      const date = $("[data-date-zone='" + zone + "']");
      if (time) time.textContent = timeFormatters.get(zone).format(now);
      if (date) date.textContent = dateFormatters.get(zone).format(now).toUpperCase();
    });
    const year = now.getFullYear();
    const start = new Date(year, 0, 1);
    const next = new Date(year + 1, 0, 1);
    const dayNumber = Math.floor((Date.UTC(year, now.getMonth(), now.getDate()) - Date.UTC(year, 0, 1)) / 86400000) + 1;
    const totalDays = Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000);
    const progress = Math.min(100, dayNumber / totalDays * 100);
    const daysLeft = totalDays - dayNumber;
    $("#year-observer-label").textContent = year + " is underway.";
    $("#year-observer-description").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + " is day " + dayNumber + " of " + totalDays + ".";
    $("#year-progress-label").textContent = progress.toFixed(1) + "%";
    $("#year-progress-bar").style.width = progress + "%";
    $("#year-day-count").textContent = "DAY " + String(dayNumber).padStart(3, "0");
    $("#year-days-left").textContent = daysLeft + (daysLeft === 1 ? " DAY LEFT" : " DAYS LEFT");
  };
  updateObservatory();
  setInterval(updateObservatory, 1000);

  // Attic archive: filter the recovered objects.
  $(".attic-filter").forEach(button => button.addEventListener("click", () => {
    const category = button.dataset.filter;
    $(".attic-filter").forEach(item => item.classList.toggle("selected", item === button));
    $(".archive-card").forEach(card => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  }));

  // Five hidden brass keys. Collection is saved only in this visitor's browser.
  const secretButtons = $(".secret-token");
  const secretCount = $("#secret-count");
  const secretProgress = $("#secret-progress");
  let foundSecrets = [];
  try {
    const savedSecrets = JSON.parse(localStorage.getItem("cabinet-hidden-keys") || "[]");
    if (Array.isArray(savedSecrets)) foundSecrets = savedSecrets.filter(key => ["one", "two", "three", "four", "five"].includes(key));
  } catch (_) {}
  const renderSecrets = () => {
    secretButtons.forEach(button => {
      const found = foundSecrets.includes(button.dataset.secret);
      button.classList.toggle("found", found);
      button.title = found ? "Key collected!" : "A tiny brass key. What could it be?";
      button.setAttribute("aria-label", found ? "Brass key collected" : "Collect a hidden brass key");
    });
    secretCount.textContent = foundSecrets.length + " / 5";
    secretProgress.style.width = (foundSecrets.length / 5 * 100) + "%";
  };
  secretButtons.forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.secret;
    if (foundSecrets.includes(key)) {
      toast("You already found this little key.");
      return;
    }
    foundSecrets.push(key);
    try { localStorage.setItem("cabinet-hidden-keys", JSON.stringify(foundSecrets)); } catch (_) {}
    renderSecrets();
    toast(foundSecrets.length === 5 ? "ALL FIVE KEYS! The attic curator is impressed." : "A tiny brass key collected. " + (5 - foundSecrets.length) + " left.");
  }));
  $("#secret-reset").addEventListener("click", () => {
    foundSecrets = [];
    try { localStorage.removeItem("cabinet-hidden-keys"); } catch (_) {}
    renderSecrets();
    toast("The key hunt has been reset.");
  });
  renderSecrets();

  // Cabinet Desktop 98: a contained desktop with local Notepad and a calculator.
  const desktopWorkspace = $("#desktop-workspace");
  const desktopWindows = $(".desktop-window");
  const openDesktopWindow = id => {
    const target = $("#" + id);
    if (!target) return;
    desktopWindows.forEach(win => { if (win !== target) win.hidden = true; });
    target.hidden = false;
    $("#desktop-start-menu").hidden = true;
  };
  $("[data-window]").forEach(button => button.addEventListener("click", () => openDesktopWindow(button.dataset.window)));
  $("[data-close]").forEach(button => button.addEventListener("click", () => {
    const target = $("#" + button.dataset.close);
    if (target) target.hidden = true;
  }));
  $("#desktop-start").addEventListener("click", () => {
    const menu = $("#desktop-start-menu");
    menu.hidden = !menu.hidden;
  });
  desktopWorkspace.addEventListener("click", event => {
    if (event.target === desktopWorkspace) desktopWindows.forEach(win => { win.hidden = true; });
  });
  const updateDesktopClock = () => {
    const value = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    $("#desktop-time").textContent = value;
    $("#desktop-task-clock").textContent = value;
  };
  updateDesktopClock();
  setInterval(updateDesktopClock, 1000);

  const desktopNotes = $("#desktop-notes");
  try { desktopNotes.value = localStorage.getItem("cabinet-desktop-notes") || ""; } catch (_) {}
  $("#notes-save").addEventListener("click", () => {
    try {
      localStorage.setItem("cabinet-desktop-notes", desktopNotes.value);
      $("#notes-status").textContent = "SAVED TO THIS BROWSER";
      toast("Notepad saved locally.");
    } catch (_) {
      $("#notes-status").textContent = "COULD NOT SAVE";
      toast("This browser could not save your note.");
    }
  });
  desktopNotes.addEventListener("input", () => { $("#notes-status").textContent = "UNSAVED CHANGES"; });

  let calcCurrent = "0", calcStored = null, calcOperator = null, calcFresh = true;
  const calcDisplay = $("#calculator-display");
  const renderCalculator = () => { calcDisplay.textContent = calcCurrent.length > 13 ? Number(calcCurrent).toPrecision(8) : calcCurrent; };
  const calculate = (left, right, operator) => {
    if (operator === "+") return left + right;
    if (operator === "-") return left - right;
    if (operator === "×") return left * right;
    if (operator === "÷") return right === 0 ? null : left / right;
    return right;
  };
  $("[data-calc]").forEach(button => button.addEventListener("click", () => {
    const action = button.dataset.calc;
    const value = button.dataset.value;
    if (action === "clear") {
      calcCurrent = "0"; calcStored = null; calcOperator = null; calcFresh = true;
    } else if (action === "digit") {
      if (calcFresh || calcCurrent === "0" || calcCurrent === "ERROR") {
        calcCurrent = value; calcFresh = false;
      } else if (calcCurrent.replace("-", "").length < 12) calcCurrent += value;
    } else if (action === "decimal") {
      if (calcFresh || calcCurrent === "ERROR") { calcCurrent = "0."; calcFresh = false; }
      else if (!calcCurrent.includes(".")) calcCurrent += ".";
    } else if (action === "sign") {
      if (calcCurrent !== "0" && calcCurrent !== "ERROR") calcCurrent = String(-Number(calcCurrent));
    } else if (action === "percent") {
      if (calcCurrent !== "ERROR") calcCurrent = String(Number(calcCurrent) / 100);
      calcFresh = true;
    } else if (action === "operator") {
      if (calcCurrent === "ERROR") return;
      const current = Number(calcCurrent);
      if (calcStored !== null && calcOperator && !calcFresh) {
        const result = calculate(calcStored, current, calcOperator);
        if (result === null || !Number.isFinite(result)) {
          calcCurrent = "ERROR"; calcStored = null; calcOperator = null; calcFresh = true; renderCalculator(); return;
        }
        calcCurrent = String(Number(result.toPrecision(11)));
      }
      calcStored = Number(calcCurrent);
      calcOperator = value;
      calcFresh = true;
    } else if (action === "equals") {
      if (calcStored !== null && calcOperator && calcCurrent !== "ERROR") {
        const result = calculate(calcStored, Number(calcCurrent), calcOperator);
        calcCurrent = result === null || !Number.isFinite(result) ? "ERROR" : String(Number(result.toPrecision(11)));
        calcStored = null; calcOperator = null; calcFresh = true;
      }
    }
    renderCalculator();
  }));
  renderCalculator();

  // The oddity dispenser contains a rotating collection of small facts.
  const oddities = [
    ["ANIMAL FACT", "A group of flamingos is called a flamboyance.", "VERY PINK. VERY OFFICIAL."],
    ["SPACE FACT", "A day on Venus is longer than its year.", "THE CALENDAR IS A LITTLE CONFUSED."],
    ["COMPUTER FACT", "The QWERTY keyboard layout was designed for mechanical typewriters.", "A LAYOUT WITH A LONG HISTORY."],
    ["NATURE FACT", "Wombats produce cube-shaped poo.", "NATURE HAS UNUSUAL GEOMETRY."],
    ["OCEAN FACT", "The blue whale is the largest animal known to have lived.", "A VERY LARGE CUSTOMER."],
    ["LANGUAGE FACT", "The dot over a lowercase i or j is called a tittle.", "A TINY DOT WITH A PROPER NAME."],
    ["MATHS FACT", "A googol is 1 followed by 100 zeroes.", "THAT IS A LOT OF POCKET HAMSTERS."],
    ["SPACE FACT", "Saturn's average density is lower than water's.", "A PLANET WITH FLOATING POTENTIAL."],
    ["ANIMAL FACT", "Butterflies taste using sensors on their feet.", "A VERY DIFFERENT WAY TO SAMPLE LUNCH."],
    ["COMPUTER FACT", "The first computer mouse was made of wood.", "A CLASSIC PERIPHERAL."],
    ["NATURE FACT", "Some bamboo species can grow very quickly under the right conditions.", "PLANTS THAT DO NOT LIKE TO WAIT."],
    ["GEOGRAPHY FACT", "There are more than 8,000 islands in the Philippines.", "A LOT OF SHORELINES."],
    ["SCIENCE FACT", "Lightning can heat the air around it to temperatures hotter than the surface of the Sun.", "THE SKY HAS A POWERFUL FLASH."],
    ["HISTORY FACT", "The first domain name ever registered was symbolics.com in 1985.", "AN EARLY INTERNET ADDRESS."],
    ["ANIMAL FACT", "Sea otters sometimes hold hands while resting so they do not drift apart.", "A FLOATING FRIENDSHIP ARRANGEMENT."],
    ["SPACE FACT", "The International Space Station circles Earth roughly every 90 minutes.", "A VERY BUSY ORBIT."],
    ["COMPUTER FACT", "The first webcam watched a coffee pot at the University of Cambridge.", "THE INTERNET'S FIRST COFFEE WATCH."],
    ["LANGUAGE FACT", "The ampersand symbol was once taught as part of the alphabet in English schools.", "AND THEN THERE WAS &."],
    ["NATURE FACT", "A sunflower head is made up of many tiny flowers.", "A FLOWER MADE OF FLOWERS."],
    ["MATHS FACT", "Zero is an even number.", "A SMALL NUMBER WITH A BIG JOB."]
  ];
  let oddityCount = 0;
  let lastOddityIndex = -1;
  let oddityHistory = [];
  try { oddityCount = Number(localStorage.getItem("cabinet-oddity-count") || 0) || 0; } catch (_) {}
  $("#oddity-count").textContent = String(oddityCount).padStart(3, "0");
  $("#oddity-dispense").addEventListener("click", () => {
    let index = Math.floor(Math.random() * oddities.length);
    if (oddities.length > 1 && index === lastOddityIndex) index = (index + 1) % oddities.length;
    lastOddityIndex = index;
    const [category, fact, note] = oddities[index];
    const ticket = $("#oddity-ticket");
    ticket.innerHTML = "";
    const categoryNode = document.createElement("span");
    categoryNode.textContent = category;
    const factNode = document.createElement("strong");
    factNode.textContent = fact;
    const noteNode = document.createElement("small");
    noteNode.textContent = note;
    ticket.append(categoryNode, factNode, noteNode);
    oddityCount++;
    $("#oddity-count").textContent = String(oddityCount).padStart(3, "0");
    try { localStorage.setItem("cabinet-oddity-count", String(oddityCount)); } catch (_) {}
    oddityHistory.unshift({ category, fact });
    oddityHistory = oddityHistory.slice(0, 4);
    const shelf = $("#oddity-history");
    shelf.innerHTML = "";
    oddityHistory.forEach(item => {
      const entry = document.createElement("div");
      entry.className = "oddity-history-item";
      const label = document.createElement("span");
      label.textContent = item.category;
      const description = document.createElement("b");
      description.textContent = item.fact;
      entry.append(label, description);
      shelf.appendChild(entry);
    });
    ticket.classList.remove("ticket-pop");
    void ticket.offsetWidth;
    ticket.classList.add("ticket-pop");
  });

  // Maze generator: randomized depth-first carve, with movement restricted to open passages.
  const MAZE_SIZE = 15;
  let mazeGrid = [], mazePlayer = { x: 0, y: 0 }, mazeMoves = 0, mazeStartedAt = null, mazeWon = false, mazeTimer = null;
  const mazeBoard = $("#maze-board");
  const mazeExpandedSize = MAZE_SIZE * 2 + 1;
  const generateMazeData = () => {
    const visited = Array.from({ length: MAZE_SIZE }, () => Array(MAZE_SIZE).fill(false));
    const matrix = Array.from({ length: mazeExpandedSize }, () => Array(mazeExpandedSize).fill(1));
    const stack = [{ x: 0, y: 0 }];
    visited[0][0] = true;
    matrix[1][1] = 0;
    while (stack.length) {
      const current = stack[stack.length - 1];
      const options = [[0,-1],[1,0],[0,1],[-1,0]]
        .map(([dx,dy]) => ({ x: current.x + dx, y: current.y + dy, dx, dy }))
        .filter(next => next.x >= 0 && next.x < MAZE_SIZE && next.y >= 0 && next.y < MAZE_SIZE && !visited[next.y][next.x]);
      if (!options.length) { stack.pop(); continue; }
      const next = options[Math.floor(Math.random() * options.length)];
      visited[next.y][next.x] = true;
      matrix[next.y * 2 + 1][next.x * 2 + 1] = 0;
      matrix[current.y * 2 + 1 + next.dy][current.x * 2 + 1 + next.dx] = 0;
      stack.push({ x: next.x, y: next.y });
    }
    return matrix;
  };
  const formatMazeTime = seconds => String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  const updateMazeTime = () => {
    const seconds = mazeStartedAt ? Math.floor((Date.now() - mazeStartedAt) / 1000) : 0;
    $("#maze-time").textContent = formatMazeTime(seconds);
  };
  const drawMaze = () => {
    mazeBoard.innerHTML = "";
    mazeBoard.style.gridTemplateColumns = "repeat(" + mazeExpandedSize + ", minmax(0, 1fr))";
    mazeBoard.style.gridTemplateRows = "repeat(" + mazeExpandedSize + ", minmax(0, 1fr))";
    for (let y = 0; y < mazeExpandedSize; y++) {
      for (let x = 0; x < mazeExpandedSize; x++) {
        const tile = document.createElement("div");
        tile.className = mazeGrid[y][x] ? "maze-tile wall" : "maze-tile floor";
        if (x === 1 && y === 1) tile.classList.add("maze-start");
        if (x === mazeExpandedSize - 2 && y === mazeExpandedSize - 2) tile.classList.add("maze-exit");
        if (x === mazePlayer.x * 2 + 1 && y === mazePlayer.y * 2 + 1) {
          tile.classList.add("maze-player");
          tile.textContent = "●";
          tile.setAttribute("aria-label", "Your position");
        } else if (x === mazeExpandedSize - 2 && y === mazeExpandedSize - 2) {
          tile.textContent = "◎";
          tile.setAttribute("aria-label", "Exit");
        }
        mazeBoard.appendChild(tile);
      }
    }
    $("#maze-moves").textContent = mazeMoves;
  };
  const resetMazeClock = () => {
    mazeStartedAt = null;
    mazeWon = false;
    clearInterval(mazeTimer);
    mazeTimer = null;
    updateMazeTime();
  };
  const newMaze = () => {
    mazeGrid = generateMazeData();
    mazePlayer = { x: 0, y: 0 };
    mazeMoves = 0;
    resetMazeClock();
    $("#maze-status").textContent = "READY TO EXPLORE";
    $("#maze-message").textContent = "Your mission: reach the exit.";
    drawMaze();
  };
  const moveMazePlayer = direction => {
    if (mazeWon) return;
    const vectors = { up: [0,-1], right: [1,0], down: [0,1], left: [-1,0] };
    const vector = vectors[direction];
    if (!vector) return;
    const nx = mazePlayer.x + vector[0], ny = mazePlayer.y + vector[1];
    if (nx < 0 || nx >= MAZE_SIZE || ny < 0 || ny >= MAZE_SIZE) return;
    const betweenX = mazePlayer.x * 2 + 1 + vector[0];
    const betweenY = mazePlayer.y * 2 + 1 + vector[1];
    if (mazeGrid[betweenY][betweenX] !== 0) return;
    mazePlayer = { x: nx, y: ny };
    mazeMoves++;
    if (!mazeStartedAt) {
      mazeStartedAt = Date.now();
      mazeTimer = setInterval(updateMazeTime, 500);
    }
    if (nx === MAZE_SIZE - 1 && ny === MAZE_SIZE - 1) {
      mazeWon = true;
      clearInterval(mazeTimer);
      mazeTimer = null;
      $("#maze-status").textContent = "EXIT FOUND!";
      $("#maze-message").textContent = "You escaped in " + mazeMoves + " moves and " + $("#maze-time").textContent + ". Excellent navigation.";
      toast("Maze escaped! A new maze is waiting.");
    }
    drawMaze();
    updateMazeTime();
  };
  $("[data-move]").forEach(button => button.addEventListener("click", () => moveMazePlayer(button.dataset.move)));
  mazeBoard.addEventListener("keydown", event => {
    const keys = { ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left" };
    if (keys[event.key]) {
      event.preventDefault();
      moveMazePlayer(keys[event.key]);
    }
  });
  $("#maze-new").addEventListener("click", newMaze);
  $("#maze-reset").addEventListener("click", () => {
    mazePlayer = { x: 0, y: 0 }; mazeMoves = 0; resetMazeClock();
    $("#maze-status").textContent = "READY TO EXPLORE";
    $("#maze-message").textContent = "Back to the entrance. Same maze, fresh attempt.";
    drawMaze();
    mazeBoard.focus();
  });
  newMaze();

  console.info("The Internet Cabinet is open. Welcome in.");
})();