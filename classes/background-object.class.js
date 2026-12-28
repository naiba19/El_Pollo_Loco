class BackgroundObject extends MovableObject {

    width = 720;
    height = 480;

    /**
     * Creates a background layer image anchored to the bottom of the canvas.
     * @param {string} imagePath - The background image path.
     * @param {number} x - The horizontal position.
     */
    constructor(imagePath, x) {
        super().loadImage(imagePath);
        this.x = x;
        this.y = 480 - this.height;
    }
}
