import { Component } from '@angular/core';

import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './shared/footer/footer/footer.component';
import { HeaderComponent } from './shared/header/header/header.component';
import { TwoGithubComponent } from './shared/two-github/two-github.component';

@Component({
    selector: 'app-root',
    imports: [
    RouterOutlet,
    FooterComponent,
    HeaderComponent,
    TwoGithubComponent
],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'portfolio';
}
