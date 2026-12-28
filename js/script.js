let canvas;
let world;
let keyboard = new Keyboard();

/**
 * Loads all game images while the start screen is open, so nothing is missing in the first frame.
 * Creating the objects is enough: they load their images but only move inside a running world.
 * @returns {Object[]} The created objects, kept so the images stay in memory.
 */
function preloadImages() {
    let endscreens = ['9_intro_outro_screens/game_over/you lost.png', 'You won, you lost/You won A.png'];
    return [
        createLevel1(), new Character(), new ThrowableObject(0, 0, false),
        new StatusBar(), new BottleBar(), new CoinBar(), new EndbossBar(),
        ...endscreens.map(path => Object.assign(new Image(), { src: `images/${path}` }))
    ];
}

const preloadedImages = preloadImages();

/**
 * Grabs the canvas element. Called once before the game starts.
 * @returns {void}
 */
function init() {
    canvas = document.getElementById("canvas");
}

/**
 * Stores the current game state on the container; style.css shows the matching controls.
 * @param {'start'|'playing'|'ended'} state - The new game state.
 * @returns {void}
 */
function setGameState(state) {
    document.getElementById('canvas-container').dataset.state = state;
}

/**
 * Hides the start screen and creates the game world. Ignored if already running.
 * @returns {void}
 */
function startGame() {
    if (world) {
        return;
    }
    if (!canvas) {
        init();
    }
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('start').style.display = 'none';
    audioManager.play('gameStart');
    audioManager.playLoop('music');
    world = new World(canvas, keyboard);
    setGameState('playing');
}

/**
 * Returns to the start screen and discards the current game world.
 * @returns {void}
 */
function goHome() {
    if (world) {
        world.stopped = true;
    }
    document.getElementById('restart').style.display = 'none';
    document.getElementById('home').style.display = 'none';
    setGameState('start');
    document.getElementById('start-screen').style.display = 'block';
    document.getElementById('start').style.display = 'inline-flex';
    audioManager.stopAllLoops();
    world = null;
}

/**
 * Binds a touch button to a keyboard flag using touchstart/touchend/touchcancel.
 * @param {string} buttonId - The id of the touch button element.
 * @param {string} key - The keyboard flag to set while the button is held.
 * @returns {void}
 */
function bindTouchButton(buttonId, key) {
    let btn = document.getElementById(buttonId);
    btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        keyboard.press(key);
    }, { passive: false });
    btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        keyboard.release(key);
    });
    btn.addEventListener('touchcancel', () => {
        keyboard.release(key);
    });
}

/**
 * Wires up all on-screen touch buttons to their keyboard flags.
 * @returns {void}
 */
function initTouchControls() {
    bindTouchButton('btn-left', 'LEFT');
    bindTouchButton('btn-right', 'RIGHT');
    bindTouchButton('btn-jump', 'SPACE');
    bindTouchButton('btn-throw', 'D');
}

document.addEventListener('DOMContentLoaded', initTouchControls);

/**
 * Opens the instructions dialog.
 * @returns {void}
 */
function openInstructions() {
    document.getElementById('instructions-overlay').classList.add('open');
}

/**
 * Closes the instructions dialog.
 * @returns {void}
 */
function closeInstructions() {
    document.getElementById('instructions-overlay').classList.remove('open');
}

/**
 * Opens the Impressum modal overlay and locks background scrolling.
 * @returns {void}
 */
function openImpressum() {
    document.getElementById('impressum-overlay').classList.add('open');
    lockBackgroundScroll();
    window.addEventListener('scroll', lockBackgroundScroll);
}

/**
 * Closes the Impressum modal overlay and releases the scroll lock.
 * @returns {void}
 */
function closeImpressum() {
    document.getElementById('impressum-overlay').classList.remove('open');
    window.removeEventListener('scroll', lockBackgroundScroll);
}

/**
 * Keeps the page scrolled to the top while a modal locks the background.
 * @returns {void}
 */
function lockBackgroundScroll() {
    window.scrollTo(0, 0);
}


const KEY_MAP = {
    ArrowRight: 'RIGHT',
    ArrowLeft: 'LEFT',
    ArrowUp: 'UP',
    ArrowDown: 'DOWN',
    ' ': 'SPACE',
    d: 'D',
    D: 'D'
};

/**
 * Sets or releases the keyboard flag matching the pressed key.
 * @param {KeyboardEvent} event - The keyboard event.
 * @param {boolean} isPressed - True on keydown, false on keyup.
 * @returns {void}
 */
function setKey(event, isPressed) {
    let key = KEY_MAP[event.key];
    if (key && isPressed) {
        keyboard.press(key);
    } else if (key) {
        keyboard.release(key);
    }
}

window.addEventListener("keydown", (e) => setKey(e, true));
window.addEventListener("keyup", (e) => setKey(e, false));

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeImpressum();
    }
});

/**
 * Scales the canvas to fit the viewport while preserving its 720:480 aspect ratio.
 * @returns {void}
 */
function checkOrientation() {
    let container = document.getElementById('canvas-container');
    let canvas = document.getElementById('canvas');
    if (!container || !canvas) {
        return;
    }
    canvas.style.width = '';
    canvas.style.height = '';
    let availableWidth = Math.min(container.parentElement.clientWidth, 720);
    let reservedHeight = window.innerHeight - container.getBoundingClientRect().top - 16;
    let scale = Math.min(availableWidth / 720, reservedHeight / 480, 1);
    if (scale > 0 && scale < 1) {
        canvas.style.width = `${Math.floor(720 * scale)}px`;
        canvas.style.height = `${Math.floor(480 * scale)}px`;
    }
}

window.addEventListener("resize", checkOrientation);
window.addEventListener("load", checkOrientation);
window.addEventListener("orientationchange", checkOrientation);