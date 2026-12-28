class Cloud extends MovableObject {
    height = 250;
    width = 500;

    /**
     * Creates a cloud at the given position with a random drift speed.
     * @param {number} x - The horizontal start position.
     * @param {number} [y=50] - The vertical position.
     */
    constructor(x, y = 50) {
        super().loadImage("images/5_background/layers/4_clouds/1.png");
        this.x = x;
        this.y = y;
        this.speed = 0.1 + Math.random() * 0.25;
    }

    /**
     * Moves the cloud slowly to the left, looping back to the right when it leaves the level.
     * @returns {void}
     */
    update() {
        this.moveLeft();
        if (this.x + this.width < -719) {
            this.x = 719 * 3;
        }
    }
}