class Endboss extends MovableObject {

    height = 400;
    width = 250;
    y = 60;
    energy = 100;
    hurtDuration = 1000;
    stunDuration = 400;
    alerted = false;
    offset = { top: 60, left: 30, right: 30, bottom: 20 };

    IMAGES_WALKING = [
        "images/4_enemie_boss_chicken/1_walk/G1.png",
        "images/4_enemie_boss_chicken/1_walk/G2.png",
        "images/4_enemie_boss_chicken/1_walk/G3.png",
        "images/4_enemie_boss_chicken/1_walk/G4.png",
        "images/4_enemie_boss_chicken/1_walk/G5.png",
        "images/4_enemie_boss_chicken/1_walk/G6.png",
        "images/4_enemie_boss_chicken/1_walk/G7.png",
        "images/4_enemie_boss_chicken/1_walk/G8.png",
        "images/4_enemie_boss_chicken/1_walk/G9.png",
        "images/4_enemie_boss_chicken/1_walk/G10.png",
        "images/4_enemie_boss_chicken/1_walk/G11.png",
        "images/4_enemie_boss_chicken/1_walk/G12.png",
    ];

    IMAGES_HURT = [
        "images/4_enemie_boss_chicken/4_hurt/G21.png",
        "images/4_enemie_boss_chicken/4_hurt/G22.png",
        "images/4_enemie_boss_chicken/4_hurt/G23.png"
    ];

    IMAGES_DEAD = [
        "images/4_enemie_boss_chicken/5_dead/G24.png",
        "images/4_enemie_boss_chicken/5_dead/G25.png",
        "images/4_enemie_boss_chicken/5_dead/G26.png"
    ];

    IMAGES_ATTACK = [
        "images/4_enemie_boss_chicken/3_attack/G13.png",
        "images/4_enemie_boss_chicken/3_attack/G14.png",
        "images/4_enemie_boss_chicken/3_attack/G15.png",
        "images/4_enemie_boss_chicken/3_attack/G16.png",
        "images/4_enemie_boss_chicken/3_attack/G17.png",
        "images/4_enemie_boss_chicken/3_attack/G18.png",
        "images/4_enemie_boss_chicken/3_attack/G19.png",
        "images/4_enemie_boss_chicken/3_attack/G20.png"
    ];

    /**
     * Creates the endboss, loads its sprites and sets its speeds and ranges.
     */
    constructor() {
        super().loadImage(this.IMAGES_WALKING[0]);
        this.loadImages(this.IMAGES_WALKING);
        this.loadImages(this.IMAGES_HURT);
        this.loadImages(this.IMAGES_DEAD);
        this.loadImages(this.IMAGES_ATTACK);
        this.x = 2100;
        this.baseSpeed = 2;
        this.enragedSpeed = 3.5;
        this.lungeSpeed = 5;
        this.alertRange = 550;
        this.attackRange = 300;
    }

    /**
     * Updates movement and animation for one game step.
     * @returns {void}
     */
    update() {
        if (!this.isDead() && !this.isStunned()) {
            this.updateAlertness();
            this.chaseCharacter();
        }
        if (this.isFrameDue(200)) {
            this.updateAnimation();
        }
    }

    /**
     * Checks whether the endboss is briefly frozen after a hit. Shorter than the hurt time,
     * so it already attacks again while it is still protected.
     * @returns {boolean} True while the endboss cannot move.
     */
    isStunned() {
        return this.getTimeSinceHit() < this.stunDuration;
    }

    /**
     * Takes damage unless still protected by the previous hit. A hit always alerts the endboss.
     * @param {number} damage - The amount of energy to subtract.
     * @returns {void}
     */
    hit(damage) {
        this.alerted = true;
        if (!this.isHurt()) {
            super.hit(damage);
        }
    }

    /**
     * Alerts the endboss once the character comes into range. It stays alerted afterwards.
     * @returns {void}
     */
    updateAlertness() {
        if (this.getDistanceToCharacter() < this.alertRange) {
            this.alerted = true;
        }
        if (this.alerted) {
            this.playApproachSoundOnce();
        }
    }

    /**
     * Turns the alerted endboss toward the character and moves it closer.
     * @returns {void}
     */
    chaseCharacter() {
        this.speed = this.getCurrentSpeed();
        if (!this.alerted || this.getDistanceToCharacter() <= this.speed) {
            return;
        }
        this.otherDirection = this.getOffsetToCharacter() > 0;
        if (this.otherDirection) {
            this.moveRight();
        } else {
            this.moveLeft();
        }
    }

    /**
     * Picks the speed: fastest when lunging, faster than normal once health is low.
     * @returns {number} The speed in pixels per game step.
     */
    getCurrentSpeed() {
        if (this.getDistanceToCharacter() < this.attackRange) {
            return this.lungeSpeed;
        }
        return this.energy <= 60 ? this.enragedSpeed : this.baseSpeed;
    }

    /**
     * Plays the endboss approach sound the first time the character comes into range.
     * @returns {void}
     */
    playApproachSoundOnce() {
        if (!this.approachSoundPlayed) {
            this.approachSoundPlayed = true;
            audioManager.play('endbossApproach');
        }
    }

    /**
     * Selects and plays the animation matching the endboss's current state.
     * @returns {void}
     */
    updateAnimation() {
        if (this.isDead()) {
            this.playDeathAnimation();
        } else if (this.isHurt()) {
            this.playAnimation(this.IMAGES_HURT);
        } else if (this.getDistanceToCharacter() < this.attackRange) {
            this.playAnimation(this.IMAGES_ATTACK);
        } else {
            this.playAnimation(this.IMAGES_WALKING);
        }
    }

    /**
     * Plays the death animation once, starting from the first frame.
     * @returns {void}
     */
    playDeathAnimation() {
        if (!this.deathAnimationStarted) {
            this.currentImage = 0;
            this.deathAnimationStarted = true;
        }
        this.playAnimationOnce(this.IMAGES_DEAD);
    }

    /**
     * Computes how far the character's center is from the endboss's center.
     * @returns {number} The offset in pixels, positive when the character is on the right.
     */
    getOffsetToCharacter() {
        let character = this.world.character;
        return character.x + character.width / 2 - (this.x + this.width / 2);
    }

    /**
     * Computes the horizontal distance to the character.
     * @returns {number} The distance in pixels.
     */
    getDistanceToCharacter() {
        return Math.abs(this.getOffsetToCharacter());
    }
}