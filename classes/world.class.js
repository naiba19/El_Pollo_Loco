class World {
    /** Length of one game step in milliseconds (60 steps per second on every monitor). */
    static STEP = 1000 / 60;

    /** Height at which thrown bottles hit the ground. */
    static GROUND_Y = 430;

    /** Coins needed for one healing, and the health it restores. */
    static COINS_PER_HEAL = 5;
    static HEAL_AMOUNT = 20;

    character = new Character();
    level = createLevel1();
    keyboard;
    camera_x = 0;
    statusBar = new StatusBar();
    bottleBar = new BottleBar();
    coinBar = new CoinBar();
    endbossBar = new EndbossBar();
    throwableObjects = [];
    collectedBottles = 0;
    collectedCoins = 0;
    lastThrowTime = 0;
    throwCooldown = 500;
    lastContactTime = 0;
    contactCooldown = 200;
    lastFrameTime = performance.now();
    unprocessedTime = 0;
    gameOver = false;
    gameOverImage = null;

    /**
     * Creates the game world, and starts the game loop.
     * @param {HTMLCanvasElement} canvas - The canvas element to render on.
     * @param {Keyboard} keyboard - The shared keyboard state.
     */
    constructor(canvas, keyboard) {
        this.renderer = new WorldRenderer(canvas);
        this.keyboard = keyboard;
        this.setWorld();
        this.runLoop(this.lastFrameTime);
    }

    /**
     * Links the world to the character and the endboss so they can read game state.
     * @returns {void}
     */
    setWorld() {
        this.character.world = this;
        this.level.enemies.forEach(enemy => enemy.world = this);
    }

    /**
     * The only loop of the game: runs all game steps that are due, draws and schedules itself again.
     * Long pauses (such as a hidden tab) are cut to 100 ms, so the game continues where it stopped.
     * @param {number} now - The current time in milliseconds.
     * @returns {void}
     */
    runLoop(now) {
        if (this.stopped) {
            return;
        }
        this.unprocessedTime += Math.min(Math.max(now - this.lastFrameTime, 0), 100);
        this.lastFrameTime = now;
        while (this.unprocessedTime >= World.STEP) {
            this.update();
            this.unprocessedTime -= World.STEP;
        }
        this.renderer.render(this);
        requestAnimationFrame(time => this.runLoop(time));
    }

    /**
     * Advances every object by one game step and then checks the game rules.
     * @returns {void}
     */
    update() {
        let { enemies, clouds, coins } = this.level;
        [this.character, ...enemies, ...clouds, ...coins, ...this.throwableObjects].forEach(o => o.update());
        this.throwableObjects = this.throwableObjects.filter(bottle => !bottle.isFinished);
        if (!this.gameOver) {
            this.runGameLogicChecks();
        }
    }

    /**
     * Runs the recurring collision, collection and game-over checks.
     * @returns {void}
     */
    runGameLogicChecks() {
        this.checkJumpKills();
        this.checkCollisions();
        this.checkThrowableObjects();
        this.checkThrowableObjectsCollisions();
        this.checkCoinCollisions();
        this.exchangeCoinsForHealth();
        this.checkBottleCollisions();
        this.refillBottles();
        this.checkGameOver();
    }

    /**
     * Defeats non-boss enemies the character lands on from above and bounces the character.
     * @returns {void}
     */
    checkJumpKills() {
        this.level.enemies.forEach(enemy => {
            if (enemy.isDead() || enemy instanceof Endboss) {
                return;
            }
            if (this.character.isFallingOn(enemy)) {
                enemy.hit(20);
                audioManager.play('chickenDead');
                this.character.jump();
            }
        });
    }

    /**
     * Throws a bottle when the throw key is pressed, a bottle is available and the cooldown passed.
     * @returns {void}
     */
    checkThrowableObjects() {
        let now = new Date().getTime();
        if (this.canThrowBottle(now)) {
            this.throwBottle(now);
        } else if (this.collectedBottles === 0) {
            this.keyboard.throwRequested = false;
        }
    }

    /**
     * Checks whether a bottle can be thrown at the given time.
     * @param {number} now - The current timestamp in milliseconds.
     * @returns {boolean} True when a throw is requested, a bottle is available and the cooldown passed.
     */
    canThrowBottle(now) {
        let requested = this.keyboard.D || this.keyboard.throwRequested;
        return requested && this.collectedBottles > 0 && now - this.lastThrowTime > this.throwCooldown;
    }

    /**
     * Throws a bottle in the character's facing direction and updates the bottle bar.
     * @param {number} now - The current timestamp in milliseconds.
     * @returns {void}
     */
    throwBottle(now) {
        this.lastThrowTime = now;
        this.keyboard.throwRequested = false;
        this.collectedBottles--;
        this.bottleBar.setPercentage(this.collectedBottles * 20);
        let otherDirection = this.character.otherDirection;
        let bottleX = otherDirection ? this.character.x - 50 : this.character.x + 100;
        this.throwableObjects.push(new ThrowableObject(bottleX, this.character.y + 100, otherDirection));
        this.character.recordActivity();
        audioManager.play('bottleThrow');
    }

    /**
     * Applies contact damage from all touching enemies, at most once per contact cooldown.
     * @returns {void}
     */
    checkCollisions() {
        let now = new Date().getTime();
        if (now - this.lastContactTime < this.contactCooldown) {
            return;
        }
        this.level.enemies.filter(enemy => this.isHurtBy(enemy)).forEach(enemy => {
            this.lastContactTime = now;
            this.character.hit(enemy instanceof Endboss ? 10 : 5);
            audioManager.play('damage');
            this.statusBar.setPercentage(this.character.energy);
        });
    }

    /**
     * Checks whether a living enemy touches the character without being jumped on.
     * @param {MovableObject} enemy - The enemy to check.
     * @returns {boolean} True when the enemy hurts the character.
     */
    isHurtBy(enemy) {
        if (enemy.isDead() || !this.character.isColliding(enemy)) {
            return false;
        }
        return enemy instanceof Endboss || !this.character.isFallingOn(enemy);
    }

    /**
     * Breaks flying bottles that hit a living enemy or the ground.
     * @returns {void}
     */
    checkThrowableObjectsCollisions() {
        this.throwableObjects.filter(bottle => !bottle.isBroken).forEach(bottle => {
            let hitEnemy = this.level.enemies.find(enemy => !enemy.isDead() && bottle.isColliding(enemy));
            if (hitEnemy) {
                this.handleBottleHit(hitEnemy);
                bottle.break();
            } else if (bottle.y > World.GROUND_Y - bottle.height) {
                audioManager.play('bottleBreak');
                bottle.break();
            }
        });
    }

    /**
     * Applies bottle damage and plays the matching break and hurt/death sounds once.
     * @param {MovableObject} enemy - The enemy the bottle hit.
     * @returns {void}
     */
    handleBottleHit(enemy) {
        audioManager.play('bottleBreak');
        let energyBefore = enemy.energy;
        enemy.hit(20);
        if (enemy instanceof Endboss) {
            this.endbossBar.setPercentage(enemy.energy);
        }
        if (enemy.isDead()) {
            audioManager.play('chickenDead');
        } else if (enemy.energy < energyBefore) {
            audioManager.play('chickenHurt');
        }
    }

    /**
     * Collects coins the character touches and updates the coin status bar.
     * @returns {void}
     */
    checkCoinCollisions() {
        this.checkCollectibles(this.level.coins, 'collectedCoins', this.coinBar, 'coin');
    }

    /**
     * Trades a full coin bar for health once enough health is missing, so no coin is wasted.
     * @returns {void}
     */
    exchangeCoinsForHealth() {
        let needsHealth = !this.character.isDead() && this.character.energy <= 100 - World.HEAL_AMOUNT;
        if (!needsHealth || this.collectedCoins < World.COINS_PER_HEAL) {
            return;
        }
        this.collectedCoins -= World.COINS_PER_HEAL;
        this.character.energy += World.HEAL_AMOUNT;
        this.coinBar.setPercentage(this.collectedCoins * 20);
        this.statusBar.setPercentage(this.character.energy);
        audioManager.play('bottleCollect');
    }

    /**
     * Collects bottles the character touches and updates the bottle status bar.
     * @returns {void}
     */
    checkBottleCollisions() {
        this.checkCollectibles(this.level.bottles, 'collectedBottles', this.bottleBar, 'bottleCollect');
    }

    /**
     * Collects touched items of one kind, counts them, updates the bar and plays a sound.
     * @param {DrawableObject[]} items - The collectible items to check.
     * @param {string} counterKey - The world field counting the collected items.
     * @param {StatusBarBase} bar - The status bar to update.
     * @param {string} soundName - The collection sound key.
     * @returns {void}
     */
    checkCollectibles(items, counterKey, bar, soundName) {
        items.forEach((item, index) => {
            if (this.character.isColliding(item)) {
                items.splice(index, 1);
                this[counterKey]++;
                bar.setPercentage(this[counterKey] * 20);
                audioManager.play(soundName);
            }
        });
    }

    /**
     * Places a new bottle when none is left anywhere, so the endboss can always be defeated.
     * @returns {void}
     */
    refillBottles() {
        let bottlesLeft = this.collectedBottles + this.level.bottles.length + this.throwableObjects.length;
        if (bottlesLeft === 0) {
            this.level.bottles.push(new Bottle(200 + Math.random() * 1800, 350));
        }
    }

    /**
     * Sets the game-over state and picks the win or loss endscreen image.
     * @returns {void}
     */
    checkGameOver() {
        if (this.gameOver) {
            return;
        }
        if (this.character.isDead()) {
            this.endGame("images/9_intro_outro_screens/game_over/you lost.png", 'gameLose');
        }
        let endboss = this.getEndboss();
        if (endboss && endboss.isDead()) {
            this.endGame("images/You won, you lost/You won A.png", 'gameWin');
        }
    }

    /**
     * Returns the endboss of the current level.
     * @returns {Endboss|undefined} The endboss, or undefined when the level has none.
     */
    getEndboss() {
        return this.level.enemies.find(e => e instanceof Endboss);
    }

    /**
     * Ends the game once: sets the endscreen image, stops loops and plays the end sound.
     * @param {string} imageSrc - The win or loss image path.
     * @param {string} soundName - The win or loss sound key.
     * @returns {void}
     */
    endGame(imageSrc, soundName) {
        this.gameOver = true;
        this.gameOverImage = new Image();
        this.gameOverImage.src = imageSrc;
        setGameState('ended');
        audioManager.stopAllLoops();
        audioManager.play(soundName);
    }

    /**
     * Restarts the music after unmuting and lets running or snoring sounds start again.
     * @returns {void}
     */
    resumeSounds() {
        if (this.gameOver) {
            return;
        }
        this.character.isRunningSoundPlaying = false;
        this.character.isSnoreSoundPlaying = false;
        audioManager.playLoop('music');
    }

    /**
     * Resets the world to a fresh level so the game can be restarted without a reload.
     * @returns {void}
     */
    restart() {
        document.getElementById('restart').style.display = 'none';
        document.getElementById('home').style.display = 'none';
        setGameState('playing');
        this.gameOver = false;
        this.gameOverImage = null;
        this.resetCharacter();
        this.resetProgress();
        this.level = createLevel1();
        this.setWorld();
        audioManager.playLoop('music');
    }

    /**
     * Restores the character's position, energy and animation state.
     * @returns {void}
     */
    resetCharacter() {
        Object.assign(this.character, {
            energy: 100,
            x: 120,
            y: 80,
            speedY: 0,
            currentAnimation: null,
            otherDirection: false,
            lastHit: 0,
            lastMoveTime: new Date().getTime(),
            isRunningSoundPlaying: false,
            isSnoreSoundPlaying: false
        });
    }

    /**
     * Resets collected items, status bars, thrown bottles and the camera.
     * @returns {void}
     */
    resetProgress() {
        this.collectedBottles = 0;
        this.collectedCoins = 0;
        this.throwableObjects = [];
        this.statusBar.setPercentage(100);
        this.bottleBar.setPercentage(0);
        this.coinBar.setPercentage(0);
        this.endbossBar.setPercentage(100);
        this.camera_x = 0;
    }
}
