class Chicken extends ChickenBase {

    height = 55;
    width = 70;
    y = 360;
    offset = { top: 5, left: 5, right: 5, bottom: 5 };

    IMAGES_WALKING = [
        "images/3_enemies_chicken/chicken_normal/1_walk/1_w.png",
        "images/3_enemies_chicken/chicken_normal/1_walk/2_w.png",
        "images/3_enemies_chicken/chicken_normal/1_walk/3_w.png"
    ];
    IMAGE_DEAD = "images/3_enemies_chicken/chicken_normal/2_dead/dead.png";

    /**
     * Creates a normal chicken with a random position and speed.
     * @param {{min: number, max: number}} spawnRange - The horizontal spawn range.
     */
    constructor(spawnRange) {
        super();
        this.spawn(spawnRange, 0.25);
    }
}