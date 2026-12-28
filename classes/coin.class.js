class Coin extends DrawableObject {

    IMAGES = [
        "images/8_coin/coin_1.png",
        "images/8_coin/coin_2.png"
    ];

    /**
     * Creates a collectible coin at the given position.
     * @param {number} x - The horizontal position.
     * @param {number} y - The vertical position.
     */
    constructor(x, y) {
        super();
        this.loadImages(this.IMAGES);
        this.loadImage(this.IMAGES[0]);
        this.x = x;
        this.y = y;
        this.width = 100;
        this.height = 100;
    }

    /**
     * Shows the next frame of the coin animation when it is due.
     * @returns {void}
     */
    update() {
        if (this.isFrameDue(300)) {
            let i = this.currentImage % this.IMAGES.length;
            this.img = this.imageCache[this.IMAGES[i]];
            this.currentImage++;
        }
    }
}
