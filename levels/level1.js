/** Width of one background tile, one pixel less than the image so no gap is visible. */
const TILE_WIDTH = 719;

/**
 * Builds a fresh level 1.
 * @returns {Level} A new level instance.
 */
function createLevel1() {
    return new Level(createEnemies(), createClouds(), createBackground(), createCoins(), createBottles());
}

/**
 * Creates the chickens, spread over the level, and the endboss.
 * @returns {MovableObject[]} The enemies.
 */
function createEnemies() {
    return [
        new Chicken({ min: 720, max: 900 }),
        new Chicken({ min: 1000, max: 1180 }),
        new Chicken({ min: 1280, max: 1460 }),
        new Chicken({ min: 1500, max: 1620 }),
        new SmallChicken({ min: 800, max: 980 }),
        new SmallChicken({ min: 1080, max: 1260 }),
        new SmallChicken({ min: 1360, max: 1540 }),
        new SmallChicken({ min: 1560, max: 1640 }),
        new Endboss()
    ];
}

/**
 * Creates the clouds.
 * @returns {Cloud[]} The clouds.
 */
function createClouds() {
    return [new Cloud(-200, 30), new Cloud(500, 80), new Cloud(1200, 40), new Cloud(1900, 90)];
}

/**
 * Creates five background tiles that alternate between the two image variants.
 * @returns {BackgroundObject[]} The background layers from back to front.
 */
function createBackground() {
    return [-1, 0, 1, 2, 3].flatMap(tile => {
        let variant = tile % 2 === 0 ? 1 : 2;
        let layers = ['air', `3_third_layer/${variant}`, `2_second_layer/${variant}`, `1_first_layer/${variant}`];
        return layers.map(layer => new BackgroundObject(`images/5_background/layers/${layer}.png`, tile * TILE_WIDTH));
    });
}

/**
 * Creates ten coins that alternate between two heights.
 * @returns {Coin[]} The coins.
 */
function createCoins() {
    return Array.from({ length: 10 }, (_, i) => new Coin(300 + i * 200, i % 2 === 0 ? 300 : 250));
}

/**
 * Creates twelve bottles on the ground.
 * @returns {Bottle[]} The bottles.
 */
function createBottles() {
    return Array.from({ length: 12 }, (_, i) => new Bottle(300 + i * 150, 350));
}
