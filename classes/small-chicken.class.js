class SmallChicken extends ChickenBase {

    height = 40;
    width = 50;
    y = 375;
    offset = { top: 4, left: 4, right: 4, bottom: 4 };

    IMAGES_WALKING = [
        "images/3_enemies_chicken/chicken_small/1_walk/1_w.png",
        "images/3_enemies_chicken/chicken_small/1_walk/2_w.png",
        "images/3_enemies_chicken/chicken_small/1_walk/3_w.png"
    ];
    IMAGE_DEAD = "images/3_enemies_chicken/chicken_small/2_dead/dead.png";

    /**
     * Creates a small chicken with a random position and speed.
     * @param {{min: number, max: number}} spawnRange - The horizontal spawn range.
     */
    constructor(spawnRange) {
        super();
        this.spawn(spawnRange, 0.35);
    }
}
