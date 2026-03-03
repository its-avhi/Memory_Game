import { data } from "./data.js";

// DOM elements
const playBtn = document.getElementById("play");
const gridSelection = document.getElementById("grid-options");
const startPageDom = document.getElementById("start-game");
const gamePageDom = document.getElementById("game-page");
const gridBoxDom = document.getElementById("grids");
const pairsFoundLabel = document.getElementById("pairs-found-label");
const movesLabel = document.getElementById("moves-label");
const timerLabel = document.getElementById("timer");
const timeBar = document.getElementById("time-bar");
const gameModal = document.getElementById("game-modal");
const toast = document.getElementById("game-toast");

// Game variables
let noOfGrids = 0,
    symbols = [],
    timerData = {},
    gridBox = [],
    pairs = 0,
    moves = 0,
    minutes = 0,
    seconds = 0,
    progress = 0,
    inc = 0,
    flippedElements = [],
    interval = null,
    count = 0,
    isPaused = false;

let myModal = null;

// DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
    myModal = new bootstrap.Modal("#game-modal", { backdrop: "static", keyboard: false });

    symbols = [...data.symbols];
    timerData = { ...data.timer };

    createGridSelectOption();

    // Top HOME button with confirmation
    document.getElementById("home-btn").addEventListener("click", () => goHome(false));

    // Play button
    playBtn.addEventListener("click", () => {
        if (gridSelection.value === "select") {
            alert("Please select a proper grid size.");
        } else {
            noOfGrids = Number(gridSelection.value);
            setStartPage(false);
        }
    });

    // Pause button
    document.getElementById("pause-btn").addEventListener("click", () => {
        isPaused = true;
        showModal(
            "Paused",
            `
        <div class="d-flex flex-column align-items-center gap-2">
            <img src="Images/pause.png" alt="pause image" style="width:80px;">
            <h4>Game Paused!</h4>
            <div class="d-flex justify-content-center align-items-center gap-3">
                <button class="btn btn-outline-primary px-4 py-0 rounded-2 d-flex align-items-center gap-2" id="modal-play-btn">
                    <span class="bi bi-play-circle-fill fs-3"></span>
                    <span class="fs-5">PLAY</span>
                </button>
                <button class="btn btn-success px-4 py-0 rounded-2 d-flex align-items-center gap-2" id="modal-home-btn">
                    <span class="bi bi-house-fill fs-3"></span>
                    <span class="fs-5">HOME</span>
                </button>
            </div>
        </div>
        `
        );

        // Modal buttons
        document.getElementById("modal-play-btn").onclick = () => {
            isPaused = false;
            myModal.hide();
        };

        // ✅ Show confirmation when HOME clicked from pause modal
        document.getElementById("modal-home-btn").onclick = () => goHome(false);
    });
});

// GO HOME function (skipConfirm true for modals)
function goHome(skipConfirm = false) {
    if (skipConfirm || confirm("Going back to Home will reset the game. Continue?")) {
        resetAll();
        startPageDom.style.display = "block";
        gamePageDom.hidden = true;
        if (myModal) myModal.hide();
    }
}

// Grid select options
function createGridSelectOption() {
    gridSelection.innerHTML = '<option value="select">Select Grid</option>';
    for (const value in timerData) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = `${value} x ${value}`;
        gridSelection.appendChild(option);
    }
}

// Start/stop page
function setStartPage(showStart) {
    startPageDom.style.display = showStart ? "block" : "none";
    gamePageDom.hidden = showStart;
    if (!showStart) setGame(noOfGrids);
}

// Shuffle array
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Create card
function createCard(className, value, isFirst) {
    const flipContainer = document.createElement("div");
    flipContainer.className = "game-card flip-container";
    flipContainer.id = isFirst ? value : `idx${value}`;

    const flipInner = document.createElement("div");
    flipInner.className = "flip-inner";

    const front = document.createElement("div");
    front.className = "flip-front front single-card card-hover";
    front.dataset.place = value;

    const back = document.createElement("div");
    back.className = `bi ${className} flip-back back single-card`;
    back.dataset.place = value;

    flipInner.append(front, back);
    flipContainer.appendChild(flipInner);

    return flipContainer;
}

// Update moves/pairs
function updateMoves(reset = false) {
    moves = reset ? 0 : moves + 1;
    movesLabel.textContent = moves;
}
function updatePairs(reset = false) {
    pairs = reset ? 0 : pairs + 1;
    pairsFoundLabel.textContent = pairs;
}

// Assign card click
function assignFunctionalityToCards() {
    document.querySelectorAll(".front").forEach(card => {
        card.addEventListener("click", cardClickHandler);
    });
}

// Card click handler
function cardClickHandler(e) {
    if (count === 2) return;

    count++;
    e.target.closest(".flip-container").classList.add("flipped");
    flippedElements.push(e.target);
    updateMoves();

    if (flippedElements.length >= 2) checkMatched();
}

// Check matched
function checkMatched() {
    if (flippedElements[0].dataset.place === flippedElements[1].dataset.place) {
        updatePairs();
        showToast("You found a new pair!", "bi-check-circle-fill");
        flippedElements = [];
        count = 0;
        if (checkIsWinner()) clearInterval(interval);
    } else {
        setTimeout(flipBack, 400);
    }
}

// Flip back unmatched
function flipBack() {
    flippedElements.forEach(el => el.closest(".flip-container").classList.remove("flipped"));
    flippedElements = [];
    count = 0;
}

// Set game
function setGame(grids) {
    symbols = shuffleArray([...symbols]);
    minutes = timerData[grids];
    gridBoxDom.style.gridTemplateColumns = `repeat(${grids}, auto)`;
    inc = 100 / (minutes * 60);
    gridBox = [];

    for (let i = 0; i < (grids * grids) / 2; i++) {
        gridBox.push(createCard(symbols[i], i, true));
        gridBox.push(createCard(symbols[i], i, false));
    }

    gridBox = shuffleArray(gridBox);
    gridBox.forEach(card => gridBoxDom.appendChild(card));
    assignFunctionalityToCards();
    startInterval();
}

// Timer interval
function startInterval() {
    interval = setInterval(() => {
        if (!isPaused) {
            if (seconds === 0) {
                if (minutes > 0) { minutes--; seconds = 59; }
                else { minutes = 0; seconds = 0; }
            } else seconds--;

            timerLabel.innerHTML = `<b>${minutes}</b> min : <b>${seconds}</b> secs`;
            progress += inc;
            timeBar.style.width = `${progress}%`;

            if (minutes === 0 && seconds === 0) {
                clearInterval(interval);
                if (!checkIsWinner()) showTimeoutModal();
            }
        }
    }, 1000);
}

// Timeout modal
function showTimeoutModal() {
    showModal(
        "Time OUT !",
        `
        <div class="d-flex flex-column align-items-center gap-2">
            <img src="Images/timeout.png" alt="timeout image" style="width:80px;">
            <h4>You LOST !</h4>
            <span>Time Given: <b>${timerData[noOfGrids]}</b> min : <b>00</b> secs</span>
            <span>Moves : <b>${moves}</b></span>
            <span>Pairs Found : <b>${pairs}</b></span>
        </div>
        `,
        { showFooter: true }
    );
}

// Show modal
function showModal(title, html, options = {}) {
    const modalTitle = gameModal.querySelector(".modal-title");
    const modalBody = gameModal.querySelector(".modal-body");
    const modalFooter = gameModal.querySelector(".modal-footer");

    modalTitle.textContent = title;
    modalBody.innerHTML = html;

    modalFooter.innerHTML = "";

    if (options.showFooter) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-outline-success";
        btn.textContent = "Back To Main Page";
        btn.onclick = () => goHome(true);
        modalFooter.appendChild(btn);
    }

    myModal.show();
}

// Check winner
function checkIsWinner() {
    if (pairs === (noOfGrids * noOfGrids) / 2) {
        const totalSeconds = timerData[noOfGrids] * 60;
        const remainingSeconds = minutes * 60 + seconds;
        const diffMinutes = Math.floor((totalSeconds - remainingSeconds) / 60);
        const diffSeconds = (totalSeconds - remainingSeconds) % 60;

        showModal(
            "Congratulations !",
            `
            <div class="d-flex gap-3 justify-content-center flex-column align-items-center">
              <img src="Images/winner.png" class="img-modal-body" alt="winner image">
              <h4>You Won !!</h4>
              <div class="d-flex gap-2 flex-column">
                <span>Time Taken: <b>${diffMinutes}</b> min : <b>${diffSeconds}</b> secs</span>
                <span>Moves : <b>${moves}</b></span>
                <span>Pairs Found : <b>${pairs}</b></span>
              </div>
            </div>
            `,
            { showFooter: true }
        );
        clearInterval(interval);
        return true;
    }
    return false;
}

// Toast
function toggleToast(show) {
    toast.classList.toggle("show-toast", show);
    toast.classList.toggle("hide-toast", !show);
}
function showToast(text, iconClass) {
    toggleToast(true);
    document.getElementById("toast-body").textContent = text;
    document.getElementById("toast-icon").className = `bi fs-5 text-success ${iconClass}`;
    setTimeout(() => toggleToast(false), 2800);
}

// Reset all
function resetAll() {
    flippedElements = [];
    minutes = seconds = pairs = moves = progress = inc = noOfGrids = 0;
    gridBox = [];
    gridSelection.value = "select";
    timerLabel.innerHTML = `<b>00</b> min : <b>00</b> secs`;
    timeBar.style.width = "0%";
    updateMoves(true);
    updatePairs(true);
    gridBoxDom.innerHTML = "";
    isPaused = false;
    clearInterval(interval);
}