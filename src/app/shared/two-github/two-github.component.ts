import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TwoGithubService, HubType } from '../services/two-github.service';

@Component({
    selector: 'app-two-github',
    imports: [],
    templateUrl: './two-github.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './two-github.component.scss'
})
export class TwoGithubComponent {
  private githubService = inject(TwoGithubService);

  github = 'assets/img/github_white.png';

  private img = {
    closeDefault: '../../../assets/img/close_small.png',
    closeHover: '../../../assets/img/close.png'
  }

  public isCloseHovered = false;

  /**
   * eturns the GitHub repository URL for the active project and selected version.
   * @param 'old' | 'new'} version - The repository version to retrieve. 
   * @returns {string} The corresponding GitHub repository URL.
   */
  public getGithubUrl(version: 'old' | 'new'): string {
    const links = {
      portfolio: {
        old: 'https://github.com/beekeepaz/portfolio',
        new: 'https://github.com/devcontain/portfolio'
      },
      join: {
        old: 'https://github.com/Simon-Kral/join',
        new: 'https://github.com/devcontain/join'
      },
      pollo: {
        old: 'https://github.com/beekeepaz/El-pollo-loco',
        new: 'https://github.com/devcontain/El-pollo-loco'
      }
    };

    return links[this.getHubType()][version];
  }

  /**
 * Set close icon to hover state
 */
  onCloseEnter(): void {
    this.isCloseHovered = true;
  }

  /**
   * Reset close icon hover state
   */
  onCloseLeave(): void {
    this.isCloseHovered = false;
  }

  get closeIcon(): string {
    return this.isCloseHovered ? this.img.closeHover : this.img.closeDefault;
  }

  /**
   * Closes the GitHub modal and restores page scrolling.
   */
  public close(): void {
    document.documentElement.classList.remove('no-scroll');
    this.githubService.close();
  }

  /**
   * Checks whether the GitHub modal is currently open.
   * @returns {boolean} True if the modal is open. 
   */
  public isOpen(): boolean {
    return this.githubService.isOpen();
  }

  /**
   * Returns the currently selected GitHub project type.
   * @returns {HubType} The active GitHub project type.
   */
  public getHubType(): HubType {
    return this.githubService.hubType();
  }
}