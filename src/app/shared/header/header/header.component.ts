import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from "@angular/router";
import { Language } from '../../language/language'; 
import { ScrollService } from '../../../shared/services/scroll.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [FormsModule, CommonModule],
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  readonly languageService = inject(Language);

  constructor(
    private router: Router,
    public scrollbarService: ScrollService
  ) { }

  /**
   * Scroll to bottom of page
   */
  back(): void {
    this.router.navigate(['/'], { replaceUrl: true }).then(() => {
      setTimeout(() => {
        document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
    });
  }

  /**
   * Smoothly scroll to an element by ID; if not on root, navigate home first and then scroll
   * @param {string} id - target element ID to scroll into view
   * @param {number} [duration=800] - animation duration in milliseconds
   * @returns {void}
   */
  public scrollToId(id: string, duration = 800): void {
    this.scrollbarService.scrollToId(id, duration, true, true);
  }

  /**
   * Switch the current application language
   * @param {string} value - new language toggle value
   * @returns {void}
   */
  switchLanguage(value: string): void {
    this.languageService.toggleValue = value;
  }

  /**
   * Handle background click: reset scrollbar state and update DOM after delay
   * @returns {void}
   */
  backgroundClick() {
    this.scrollbarService.isChecked = false;
    setTimeout(() => {
      this.unlockPageScroll();
    }, 100);
  }

  get isChecked(): boolean {
    return this.scrollbarService.isChecked;
  }

  set isChecked(value: boolean) {
    this.scrollbarService.isChecked = value;
    this.unlockPageScroll();
  }

  /**
   * Update the <html> element class based on scrollbar state
   * Adds 'no-scroll' if checked, removes it otherwise
   */
  unlockPageScroll(): void {
    const html = document.documentElement;
    if (this.scrollbarService.isChecked) {
      html.classList.add('no-scroll');
    } else {
      html.classList.remove('no-scroll');
    }
  }

  get toggleValue(): string {
    return this.languageService.toggleValue;
  }

  set toggleValue(value: string) {
    this.languageService.toggleValue = value;
  }
}