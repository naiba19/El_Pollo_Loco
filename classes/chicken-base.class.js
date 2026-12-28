/**
 * Shared behavior of all normal chickens. Subclasses define size, images and speed.
 */
class ChickenBase extends MovableObject {

    energy = 20;

    /**
     * Loads the images and places the chicken at a random position with a random speed.
     * @param {{min: number, max: number}} spawnRange - The horizontal spawn range.
     * @param {number} speedVariation - The largest random amount added to the base speed.
     * @returns {void}
     */
    spawn(spawnRange, speedVariation) {
        this.loadImage(this.IMAGES_WALKING[0]);
        this.loadImages([...this.IMAGES_WALKING, this.IMAGE_DEAD]);
        this.x = spawnRange.min + Math.random() * (spawnRange.max - spawnRange.min);
        this.speed = 0.15 + Math.random() * speedVariation;
    }

    /**
     * Walks the chicken to the left and animates it for one game step.
     * @returns {void}
     */
    update() {
        if (!this.isDead()) {
            this.moveLeft();
        }
        if (this.isFrameDue(200)) {
            this.updateAnimation();
        }
    }

    /**
     * Shows the dead image or the next walking frame.
     * @returns {void}
     */
    updateAnimation() {
        if (this.isDead()) {
            this.img = this.imageCache[this.IMAGE_DEAD];
        } else {
            this.playAnimation(this.IMAGES_WALKING);
        }
    }
}
