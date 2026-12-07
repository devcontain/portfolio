
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Language } from '../shared/language/language';


type Direction = 'left' | 'right';

interface CardGeometry {
    x: string;
    width: string;
    height: string;
}

@Component({
    selector: 'app-reevaluation',
    imports: [],
    templateUrl: './reevaluation.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './reevaluation.component.scss'
})
export class ReevaluationComponent {

    public img = {
        quotes: '../../assets/img/quotes.png',
        leftDefault: '../../assets/img/left-arrow.png',
        leftHover: '../../assets/img/left-arrow-move.png',
        rightDefault: '../../assets/img/right-arrow.png',
        rightHover: '../../assets/img/right-arrow-move.png'
    };

    public isLeftHovered = false;
    public isRightHovered = false;

    private swipeThreshold = 50;
    private swipeRestraint = 80;
    private swipeTime = 600;

    private tracking = false;
    private startX = 0;
    private startY = 0;
    private startTime = 0;

    animationDuration = '1s';
    animationTiming = 'ease-in-out';

    currentIndex = 0;
    slideIndex = 0;

    slides = ['', '', ''];
    cardSlots = [0, 1, 2, 3, 4];

    direction: Direction | null = null;

    constructor(public languageService: Language) { }

    get isAnimating(): boolean {
        return this.direction !== null;
    }

    get leftArrowSrc(): string {
        return this.isLeftHovered
            ? this.img.leftHover
            : this.img.leftDefault;
    }

    get rightArrowSrc(): string {
        return this.isRightHovered
            ? this.img.rightHover
            : this.img.rightDefault;
    }

    /**
     * Sets the hover state of the left arrow to true.
     */
    onLeftEnter(): void {
        this.isLeftHovered = true;
    }

    /**
     * Sets the hover state of the left arrow to false.
     */
    onLeftLeave(): void {
        this.isLeftHovered = false;
    }

    /**
     * Sets the hover state of the right arrow to true.
     */
    onRightEnter(): void {
        this.isRightHovered = true;
    }

    /**
     * Sets the hover state of the right arrow to false.
     */
    onRightLeave(): void {
        this.isRightHovered = false;
    }

    /**
     * Starts a slide animation if no animation is currently running.
     * @param {Direction} direction - The direction of the slide animation.
     * @returns {void}
     */
    public changeSlide(direction: Direction): void {
        if (this.isAnimating) return;
        this.direction = direction;
    }

    /**
     * Updates the slider position and resets the animation state after completion.
     * @param {AnimationEvent} event - The completed animation event.
     * @param {number} index - The index of the animated card.
     * @returns {void}
     */
    public finishAnimation(event: AnimationEvent, index: number): void {
        if (index !== 2 || !this.direction) return;

        if (event.target !== event.currentTarget) return;

        const direction = this.direction;
        const length = this.languageService.reevaluation.length;

        this.currentIndex = this.wrap(
            this.currentIndex + (direction === 'left' ? 1 : -1),
            length
        );

        this.slideIndex = this.computeSegment();
        this.direction = null;
    }

    /**
     * Calculates the active slider indicator based on the current index.
     * @returns {number} The active segment index between 0 and 2.
     */
    private computeSegment(): number {
        const n = this.languageService.reevaluation.length || 1;
        const segment = Math.floor((this.currentIndex * 3) / n);

        return Math.max(0, Math.min(2, segment));
    }


    /**
     * Wraps an index around the boundaries of a list.
     * @param {number} index - The index to wrap.
     * @param {number} length - The total number of elements. 
     * @returns {number} The wrapped index within the valid range.
     */
    private wrap(index: number, length: number): number {
        return (index % length + length) % length;
    }

    /**
     * Retrieves the reevaluation text based on the current index and offset.
     * @param {number} offset - The relative position from the current index. 
     * @returns {string} The corresponding reevaluation text.
     */
    getReevaluationText(offset: number): string {
        const index = this.wrap(
            this.currentIndex + offset,
            this.languageService.reevaluation.length
        );

        return this.languageService.reevaluation[index].text;
    }

    /**
     * Retrieves the reevaluation name based on the current index and offset.
     * @param {number} offset - The relative position from the current index.
     * @returns {string} The corresponding reevaluation name.
     */
    getReevaluationName(offset: number): string {
        const index = this.wrap(
            this.currentIndex + offset,
            this.languageService.reevaluation.length
        );

        return this.languageService.reevaluation[index].name;
    }

    /**
     * Returns the position and dimensions of a slider card.
     * @param {number} slot - The relative card position.
     * @returns {CardGeometry} The calculated card geometry.
     */
    getCardGeometry(slot: number): CardGeometry {
        return {
            x: this.getCardPosition(slot),
            width: this.getCardWidth(slot),
            height: this.getCardHeight(slot)
        };
    }

    /**
     * Determines the horizontal position of a slider card.
     * @param {number} slot - The relative card position.
     * @returns {string} The calculated CSS position.
     */
    private getCardPosition(slot: number): string {
        if (slot === 0) return this.getCenterPosition();
        if (slot > 0) return this.getRightPosition(slot);

        return this.getLeftPosition(slot);
    }

    /**
     * Calculates the horizontal position of the center card.
     * @returns {string} The calculated CSS position.
     */
    private getCenterPosition(): string {
        return `calc(50% - var(--card-center-width) / 2)`;
    }

    /**
     * Calculates the horizontal position of a right-side card.
     * @param {number} slot - The relative card position.
     * @returns {string} The calculated CSS position.
     */
    private getRightPosition(slot: number): string {
        return `calc(
        50% + var(--card-center-width) / 2 + var(--card-gap)
        + ${slot - 1} * (var(--card-side-width) + var(--card-gap))
        )`;
    }

    /**
     * Calculates the horizontal position of a left-side card.
     * @param {number} slot - The relative card position.
     * @returns {string} The calculated CSS position.
     */
    private getLeftPosition(slot: number): string {
        return `calc(
        50% - var(--card-center-width) / 2
        - ${Math.abs(slot)} * (var(--card-side-width) + var(--card-gap))
        )`;
    }

    /**
     * Returns the width of a slider card based on its position.
     * @param {number} slot - The relative card position.
     * @returns {string} The CSS variable for the card width.
     */
    private getCardWidth(slot: number): string {
        return slot === 0
            ? 'var(--card-center-width)'
            : 'var(--card-side-width)';
    }

    /**
     * Returns the height of a slider card based on its position.
     * @param {number} slot - The relative card position.
     * @returns {string} The CSS variable for the card height.
     */
    private getCardHeight(slot: number): string {
        return slot === 0
            ? 'var(--card-center-height)'
            : 'var(--card-side-height)';
    }

    /**
     * Calculates the initial position and dimensions of a slider card.
     * @param {number} index - The index of the card. 
     * @returns {CardGeometry} The initial card geometry.
     */
    getStartGeometry(index: number): CardGeometry {
        return this.getCardGeometry(index - 2);
    }

    /**
     * Calculates the final position and dimensions of a slider card based on the animation direction.
     * @param {number} index - The index of the card. 
     * @returns {CardGeometry} The final card geometry.
     */
    getEndGeometry(index: number): CardGeometry {
        let slot = index - 2;

        if (this.direction === 'left') {
            slot--;
        }

        if (this.direction === 'right') {
            slot++;
        }

        return this.getCardGeometry(slot);
    }

    /**
     * Determines whether a card will be in the center after the animation.
     * @param {number} index - The index of the card. 
     * @returns {boolean} True if the card is or will be in the center.
     */
    isCenterAfterAnimation(index: number): boolean {
        if (this.direction === 'left') return index === 3;
        if (this.direction === 'right') return index === 1;

        return index === 2;
    }

    /**
     * Checks whether the slider indicator is currently active.
     * @param {number} index - The index of the slider indicator. 
     * @returns {boolean} True if the indicator is active.
     */
    isActive(index: number): boolean {
        return this.slideIndex === index;
    }

    /**
     * Initializes swipe tracking on the center card and captures the pointer.
     * @param {PointerEvent} ev - The pointer event containing the initial coordinates. 
     * @param {number} index - The index of the selected card. 
     * @returns {void}
     */
    onPointerDown(ev: PointerEvent, index: number): void {
        if (index !== 2 || !ev.isPrimary || this.isAnimating) return;

        this.tracking = true;
        this.startX = ev.clientX;
        this.startY = ev.clientY;
        this.startTime = Date.now();

        (ev.currentTarget as HTMLElement)
            .setPointerCapture(ev.pointerId);
    }

    /**
     * Cancels swipe tracking if the vertical movement exceeds the allowed limit.
     * @param {PointerEvent} ev - The pointer event containing the current coordinates. 
     * @param number} index - The index of the selected card. 
     * @returns {void}
     */
    onPointerMove(ev: PointerEvent, index: number): void {
        if (index !== 2 || !this.tracking) return;

        const dy = Math.abs(ev.clientY - this.startY);

        if (dy > this.swipeRestraint) {
            this.tracking = false;
        }
    }

    /**
     * Ends swipe tracking and changes the slide if the swipe meets the defined conditions.
     * @param {PointerEvent} ev - The pointer event containing the final coordinates. 
     * @param {number} index - The index of the selected card. 
     * @returns {void}
     */
    onPointerUp(ev: PointerEvent, index: number): void {
        if (index !== 2 || !this.tracking) return;

        this.tracking = false;

        const dx = ev.clientX - this.startX;
        const dy = Math.abs(ev.clientY - this.startY);
        const dt = Date.now() - this.startTime;

        if (
            dt <= this.swipeTime &&
            dy <= this.swipeRestraint &&
            Math.abs(dx) >= this.swipeThreshold
        ) {
            this.changeSlide(dx < 0 ? 'left' : 'right');
        }
    }

    /**
     * Cancels swipe tracking on the center card.
     * @param PointerEvent} _ - The unused pointer event.
     * @param {number} index - The index of the selected card. 
     * @returns {void}
     */
    onPointerCancel(_: PointerEvent, index: number): void {
        if (index !== 2) return;

        this.tracking = false;
    }
}
