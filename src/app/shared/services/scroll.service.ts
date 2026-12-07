import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class ScrollService {

    public isChecked: boolean = false;

    private readonly scrollLocks = new Set<string>();

    constructor(private router: Router) { }

    /**
     * Registers a scroll lock for the specified source.
     * @param {string} source - Identifier of the scroll lock source
     * @returns {void}
     */
    lockScroll(source: string): void {
        this.scrollLocks.add(source);
        this.updateScrollState();
    }

    /**
     * Removes the scroll lock for the specified source.
     * @param {string} source - Identifier of the scroll lock source
     * @returns {void}
     */
    unlockScroll(source: string): void {
        this.scrollLocks.delete(source);
        this.updateScrollState();
    }

    /**
     * Updates the document scroll state based on active scroll locks.
     * @returns {void}
     */
    private updateScrollState(): void {
        document.documentElement.classList.toggle(
            'no-scroll',
            this.scrollLocks.size > 0
        );
    }

    /**
     * Smoothly scrolls to an element by ID with optional navigation and centering.
     * @param {string} id - ID of the target element
     * @param {number} [duration=800] - Animation duration in milliseconds
     * @param {boolean} [navigateHome=false] - Navigate to the root route if the target is missing
     * @param {boolean} [centerWorkflow=false] - Vertically center the workflow section
     * @returns {void}
     */
    scrollToId(
        id: string,
        duration = 800,
        navigateHome = false,
        centerWorkflow = false
    ): void {
        if (this.tryScroll(id, duration, centerWorkflow)) return;
        if (!navigateHome) return;

        this.router.navigate(['/']).then(() =>
            setTimeout(() => this.tryScroll(id, duration, centerWorkflow), 0)
        );
    }

    /**
     * Attempts to scroll to the specified element using an easing animation.
     * @param {string} id - ID of the target element
     * @param {number} duration - Animation duration in milliseconds
     * @param {boolean} centerWorkflow - Whether to center the workflow section
     * @returns {boolean} Whether the target was found and scrolling was initiated
     */
    private tryScroll(
        id: string,
        duration: number,
        centerWorkflow: boolean
    ): boolean {
        const el = document.getElementById(id);
        if (!el) return false;

        const { start, distance } = this.scrollMetrics(el, centerWorkflow);

        this.rafTween(duration, t =>
            window.scrollTo(0, start + distance * this.easeInOut(t))
        );

        return true;
    }

    /**
     * Calculates the current scroll position and distance to the target element.
     * @param {HTMLElement} el - Target element to measure
     * @param {boolean} centerWorkflow - Whether to center the workflow section
     * @returns {{start: number, distance: number}} Initial scroll position and distance
     */
    private scrollMetrics(
        el: HTMLElement,
        centerWorkflow: boolean
    ): { start: number; distance: number } {
        const start = window.pageYOffset;
        const rect = el.getBoundingClientRect();

        let end = rect.top + start;

        if (centerWorkflow && el.id === 'workflow') {
            end += (rect.height - window.innerHeight) / 2;
        }

        return { start, distance: end - start };
    }

    /**
     * Applies quadratic ease-in-out interpolation to animation progress.
     * @param {number} t - Normalized animation progress between 0 and 1
     * @returns {number} Eased animation progress
     */
    private easeInOut(t: number): number {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    /**
     * Runs a requestAnimationFrame loop for the specified duration.
     * @param {number} duration - Animation duration in milliseconds
     * @param {(t: number) => void} frame - Callback receiving normalized animation progress
     * @returns {void}
     */
    private rafTween(duration: number, frame: (t: number) => void): void {
        const t0 = performance.now();

        const step = (now: number) => {
            const t = Math.min((now - t0) / duration, 1);
            frame(t);

            if (t < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    }

    /**
     * Scrolls to the specified element using native browser smooth scrolling.
     * @param {string} id - ID of the target element
     * @returns {void}
     */
    scrollToIdNative(id: string): void {
        const el = document.getElementById(id);

        if (el) {
            window.scrollTo({
                top: el.offsetTop,
                behavior: 'smooth'
            });
        }
    }
}