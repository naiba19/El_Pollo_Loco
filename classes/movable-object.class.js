class MovableObject extends DrawableObject {
    speed = 0.15;
    otherDirection = false;
    speedY = 0;
    acceleration = 2.5;
    energy = 100;
    lastHit = 0;
    hurtDuration = 1500;

    /**
     * Applies gravity for one game step. Speeds are defined per 40 ms, so they are scaled to the step.
     * @returns {void}
     */
    updateVerticalPosition() {
        let scale = World.STEP / 40;
        this.previousBottom = this.getCollisionBox().bottom;
        if (this.isAboveGround() || this.speedY > 0) {
            this.y -= this.speedY * scale;
            this.speedY -= this.acceleration * scale;
            this.landOnGround();
        }
    }

    /**
     * Stops the object at ground level once it falls past it.
     * @returns {void}
     */
    landOnGround() {
        if (!(this instanceof ThrowableObject) && this.y >= 180) {
            this.y = 180;
            this.speedY = 0;
        }
    }

    /**
     * Checks whether the object is currently above the ground.
     * @returns {boolean} True when the object is in the air.
     */
    isAboveGround() {
        if (this instanceof ThrowableObject) {
            return true;
        } else {
            return this.y < 180;
        }
    }

    /**
     * Checks whether this object's collision box overlaps another object's box.
     * @param {DrawableObject} mo - The other object to test against.
     * @returns {boolean} True when the offset-adjusted boxes overlap.
     */
    isColliding(mo) {
        let a = this.getCollisionBox();
        let b = mo.getCollisionBox();
        return a.right > b.left &&
            a.bottom > b.top &&
            a.left < b.right &&
            a.top < b.bottom;
    }

    /**
     * Checks whether the object lands on another object from above.
     * Uses the same collision boxes as isColliding, so only a real touch counts.
     * @param {DrawableObject} mo - The object being landed on.
     * @returns {boolean} True when the feet come from above and touch the upper part of the target.
     */
    isFallingOn(mo) {
        if (this.speedY >= 0 || !this.isColliding(mo)) {
            return false;
        }
        let target = mo.getCollisionBox();
        let highestSideHit = target.top + (target.bottom - target.top) * 0.6;
        return this.previousBottom <= highestSideHit;
    }

    /**
     * Reduces energy by the given damage and records the hit time.
     * @param {number} [damage=5] - The amount of energy to subtract.
     * @returns {void}
     */
    hit(damage = 5) {
        this.energy -= damage;
        if (this.energy <= 0) {
            this.energy = 0;
        } else {
            this.lastHit = new Date().getTime();
        }
    }

    /**
     * Returns the time since the object was last hit.
     * @returns {number} The time in milliseconds.
     */
    getTimeSinceHit() {
        return new Date().getTime() - this.lastHit;
    }

    /**
     * Checks whether the object was hit recently.
     * @returns {boolean} True while the hurt animation should play.
     */
    isHurt() {
        return this.getTimeSinceHit() < this.hurtDuration;
    }

    /**
     * Checks whether the object has no energy left.
     * @returns {boolean} True when energy is zero.
     */
    isDead() {
        return this.energy == 0;
    }

    /**
     * Advances to the next frame of a looping animation.
     * @param {string[]} images - The animation frame paths.
     * @returns {void}
     */
    playAnimation(images) {
        let i = this.currentImage % images.length;
        let path = images[i];
        this.img = this.imageCache[path];
        this.currentImage++;
    }

    /**
     * Plays an animation once and holds on its last frame.
     * @param {string[]} images - The animation frame paths.
     * @returns {void}
     */
    playAnimationOnce(images) {
        if (this.currentImage >= images.length) {
            this.img = this.imageCache[images[images.length - 1]];
            return;
        }
        let path = images[this.currentImage];
        this.img = this.imageCache[path];
        this.currentImage++;
    }

    /**
     * Moves the object to the right by its speed.
     * @returns {void}
     */
    moveRight() {
        this.x += this.speed;
    }

    /**
     * Moves the object to the left by its speed.
     * @returns {void}
     */
    moveLeft() {
        this.x -= this.speed;
    }

    /**
     * Launches the object upward to start a jump.
     * @returns {void}
     */
    jump() {
        this.speedY = 30;
    }
}
