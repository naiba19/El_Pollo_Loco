class ThrowableObject extends MovableObject {

    /**
     * Creates a thrown bottle at the given position and launches it.
     * @param {number} x - The horizontal start position.
     * @param {number} y - The vertical start position.
     * @param {boolean} otherDirection - True when the bottle is thrown to the left.
     */
    constructor(x, y, otherDirection) {
        super().loadImage("images/6_salsa_bottle/salsa_bottle.png");
        this.x = x;
        this.y = y;
        this.height = 60;
        this.width = 50;
        this.otherDirection = otherDirection;
        this.speed = 400 * World.STEP / 1000; // 400 pixels per second
        this.speedY = 30;
    }

    /**
     * Moves the bottle along its arc for one game step.
     * @returns {void}
     */
    update() {
        if (this.otherDirection) {
            this.moveLeft();
        } else {
            this.moveRight();
        }
        this.updateVerticalPosition();
    }
}