import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { Language } from './../../global/language';
import { LanguageLaw } from '../../global/languageLaw';

@Component({
    selector: 'app-legal-notice',
    imports: [],
    templateUrl: './legal-notice.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './legal-notice.component.scss'
})
export class LegalNoticeComponent {
  public img = {
    leftDefault: '../../assets/img/left-arrow.png',
    leftHover: '../../assets/img/left-arrow-move.png'
  };

  public isLeftHovered = false;

  get leftArrowSrc(): string {
    return this.isLeftHovered ? this.img.leftHover : this.img.leftDefault;
  }

  constructor(private router: Router, public languageService: Language, public languageLaw: LanguageLaw) { }

  /**
   * Set left arrow hover state to active
   */
  onLeftEnter(): void {
    this.isLeftHovered = true;
  }

  /**
   * Reset left arrow hover state to inactive
   */
  onLeftLeave(): void {
    this.isLeftHovered = false;
  }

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
}
