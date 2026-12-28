class StatusBarBase extends DrawableObject {

    IMAGES = [];
    percentage = 0;

    /**
     * Creates a status bar with the given images, position and initial fill.
     * @param {string[]} images - The six bar images for 0, 20, 40, 60, 80 and 100 percent.
     * @param {number} x - The horizontal position on the canvas.
     * @param {number} y - The vertical position on the canvas.
     * @param {number} percentage - The initial fill percentage (0-100).
     */
    constructor(images, x, y, percentage) {
        super();
        this.IMAGES = images;
        this.loadImages(this.IMAGES);
        this.x = x;
        this.y = y;
        this.width = 200;
        this.height = 60;
        this.setPercentage(percentage);
    }

    /**
     * Updates the bar to reflect the given percentage.
     * @param {number} percentage - The new fill percentage (0-100).
     * @returns {void}
     */
    setPercentage(percentage) {
        this.percentage = percentage;
        let path = this.IMAGES[this.resolveImageIndex()];
        this.img = this.imageCache[path];
    }

    /**
     * Maps the current percentage to the matching status bar image index.
     * Rounds up, so the bar only looks empty when the value is really zero.
     * @returns {number} The image index from 0 (empty) to 5 (full).
     */
    resolveImageIndex() {
        return Math.min(Math.ceil(this.percentage / 20), 5);
    }
}
