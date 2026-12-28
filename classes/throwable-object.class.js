class ThrowableObject extends MovableObject {

    offset = { top: 0, left: 5, right: 5, bottom: 0 };
    isBroken = false;
    isFinished = false;

    IMAGES_ROTATION = [
        "images/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png",
        "images/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png",
        "images/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png",
        "images/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png"
    ];

    IMAGES_SPLASH = [
        "images/6_salsa_bottle/bottle_rotation/bottle_splash/1_bottle_splash.png",
        "images/6_salsa_bottle/bottle_rotation/bottle_splash/2_bottle_splash.png",
        "images/6_salsa_bottle/bottle_rotation/bottle_splash/3_bottle_splash.png",
        "images/6_salsa_bottle/bottle_rotation/bottle_splash/4_bottle_splash.png",
        "images/6_salsa_bottle/bottle_rotation/bottle_splash/5_bottle_splash.png",
        "images/6_salsa_bottle/bottle_rotation/bottle_splash/6_bottle_splash.png"
    ];

    /**
     * Creates a thrown bottle at the given position and launches it.
     * @param {number} x - The horizontal start position.
     * @param {number} y - The vertical start position.
     * @param {boolean} otherDirection - True when the bottle is thrown to the left.
     */
    constructor(x, y, otherDirection) {
        super().loadImage(this.IMAGES_ROTATION[0]);
        this.loadImages(this.IMAGES_ROTATION);
        this.loadImages(this.IMAGES_SPLASH);
        this.x = x;
        this.y = y;
        this.height = 60;
        this.width = 60;
        this.otherDirection = otherDirection;
        this.speed = 400 * World.STEP / 1000; // 400 pixels per second
        this.speedY = 30;
    }

    /**
     * Flies and spins, or shows the splash once the bottle is broken.
     * @returns {void}
     */
    update() {
        if (this.isBroken) {
            this.updateSplash();
        } else {
            this.fly();
        }
    }

    /**
     * Moves the bottle along its arc and spins it.
     * @returns {void}
     */
    fly() {
        if (this.otherDirection) {
            this.moveLeft();
        } else {
            this.moveRight();
        }
        this.updateVerticalPosition();
        if (this.isFrameDue(60)) {
            this.playAnimation(this.IMAGES_ROTATION);
        }
    }

    /**
     * Breaks the bottle: it stops and turns into a larger splash around the same center.
     * @returns {void}
     */
    break() {
        this.isBroken = true;
        this.currentImage = 0;
        this.frameTime = 0;
        this.x -= 35;
        this.y -= 20;
        this.width = 130;
        this.height = 100;
        this.playAnimation(this.IMAGES_SPLASH);
    }

    /**
     * Shows the next splash image and marks the bottle as finished after the last one.
     * @returns {void}
     */
    updateSplash() {
        if (!this.isFrameDue(60)) {
            return;
        }
        this.isFinished = this.currentImage >= this.IMAGES_SPLASH.length;
        this.playAnimationOnce(this.IMAGES_SPLASH);
    }
}
