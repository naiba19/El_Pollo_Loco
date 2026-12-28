class Keyboard {
    /**
     * Creates the shared keyboard state with all keys released.
     */
    constructor() {
        this.LEFT = false;
        this.RIGHT = false;
        this.UP = false;
        this.DOWN = false;
        this.SPACE = false;
        this.D = false;
        this.throwRequested = false;
    }

    /**
     * Marks a key as pressed. A throw is also remembered, so a very short tap is never lost.
     * @param {string} key - The name of the key flag.
     * @returns {void}
     */
    press(key) {
        if (key === 'D' && !this.D) {
            this.throwRequested = true;
        }
        this[key] = true;
    }

    /**
     * Marks a key as released.
     * @param {string} key - The name of the key flag.
     * @returns {void}
     */
    release(key) {
        this[key] = false;
    }
}