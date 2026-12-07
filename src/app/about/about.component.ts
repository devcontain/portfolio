import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Language } from '../shared/language/language';

@Component({
    selector: 'app-about',
    imports: [],
    templateUrl: './about.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './about.component.scss'
})
export class AboutComponent {

  constructor(
    public languageService: Language
  ) { }

  get toggleValue(): string {
    return this.languageService.toggleValue;
  }

  set toggleValue(value: string) {
    this.languageService.toggleValue = value;
  }
}
