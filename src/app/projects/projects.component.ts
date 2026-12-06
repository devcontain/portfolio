import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ProjectCardComponent } from './project-card/project-card.component';
import { ProjectCardsService } from '../global/project-cards.service';
import { Language } from '../global/language';
import { ToggleScroll } from '../global/togglescroll';

@Component({
    selector: 'app-projects',
    imports: [ProjectCardComponent],
    templateUrl: './projects.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './projects.component.scss'
})
export class ProjectsComponent {

  arrowOutward = '../../assets/img/arrow_outward.png';

  joinPreview = '../../assets/img/joinPreview.png';
  polloLocoPreview = '../../assets/img/pollo-locoPreview.png';
  glueckPreview = '../../assets/img/glueck.png';
  devnextPreview = '../../assets/img/devnext.png';
  deVaultPreview = '../../assets/img/deVault.png';

  singleProjectBackground = '../../assets/img/single-project-back-ground.png';

  constructor(
    public cards: ProjectCardsService,
    public languageService: Language,
    public scrollbarService: ToggleScroll
  ) { }

  /**
   * Set hover state for a project preview on mouse enter
   * @param {string} projectId - project identifier
   * ('preJoin' | 'preElPollo' | 'preGlueck' | 'preDevnext' | 'preDeVault')
   */
  mouseEnter(projectId: string): void {
    this.cards.hoverJoin = projectId === 'preJoin' ? true : this.cards.hoverJoin;
    this.cards.hoverElPollo = projectId === 'preElPollo' ? true : this.cards.hoverElPollo;
    this.cards.hoverGlueck = projectId === 'preGlueck' ? true : this.cards.hoverGlueck;
    this.cards.hoverDevnext = projectId === 'preDevnext' ? true : this.cards.hoverDevnext;
    this.cards.hoverDeVault = projectId === 'preDeVault' ? true : this.cards.hoverDeVault;
  }

  /**
   * Reset hover state for a project preview on mouse leave
   * @param {string} projectId - project identifier
   * ('leaveJoin' | 'leaveElPollo' | 'leaveGlueck' | 'leaveDevnext' | 'leaveDeVault')
   */
  mouseLeave(projectId: string): void {
    this.cards.hoverJoin = projectId === 'leaveJoin' ? false : this.cards.hoverJoin;
    this.cards.hoverElPollo = projectId === 'leaveElPollo' ? false : this.cards.hoverElPollo;
    this.cards.hoverGlueck = projectId === 'leaveGlueck' ? false : this.cards.hoverGlueck;
    this.cards.hoverDevnext = projectId === 'leaveDevnext' ? false : this.cards.hoverDevnext;
    this.cards.hoverDeVault = projectId === 'leaveDeVault' ? false : this.cards.hoverDeVault;
  }

  /**
   * Handle project selection: disable page scroll, set the selected project
   * flag, and open the project modal
   * @param {string} projectId - project identifier
   * ('Join' | 'ElPolloLoco' | 'Glueck' | 'Devnext' | 'DeVault')
   */
  selectProject(projectId: string): void {
    const html = document.documentElement;
    html.classList.add('no-scroll');

    this.setSelectedProject(projectId);
    this.cards.toggleModal();
  }

  /**
   * Activate the selected project flag in the cards service
   * @param {string} projectId - project identifier
   * ('Join' | 'ElPolloLoco' | 'Glueck' | 'Devnext' | 'DeVault')
   * @returns {boolean | null} true if a matching project flag was set,
   * otherwise null
   */
  setSelectedProject(projectId: string): boolean | null {
    return projectId === 'Join' ? this.cards.setJoin = true :
      projectId === 'ElPolloLoco' ? this.cards.setElPolloLoco = true :
        projectId === 'Glueck' ? this.cards.setGlueck = true :
          projectId === 'Devnext' ? this.cards.setDevnext = true :
            projectId === 'DeVault' ? this.cards.setDeVault = true :
              null;
  }
}