import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Language } from '../global/language';
import { ToggleScroll } from '../global/togglescroll';

@Component({
  selector: 'app-skills',
  imports: [],
  templateUrl: './skills.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './skills.component.scss'
})
export class SkillsComponent {

  constructor(
    public languageService: Language,
    private scrollbarService: ToggleScroll
  ) { }

  get toggleValue(): string {
    return this.languageService.toggleValue;
  }

  set toggleValue(value: string) {
    this.languageService.toggleValue = value;
  }

  /**
   * Smoothly scroll the window to the top of a given element by ID
   * @param {string} id - DOM element ID to scroll into view
   */
  scrollToId(id: string): void {
    this.scrollbarService.scrollToIdNative(id);
  }
}