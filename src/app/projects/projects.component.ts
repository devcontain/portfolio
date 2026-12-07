import { Component } from '@angular/core';
import { ProjectCardComponent } from './project-card/project-card.component';
import { ProjectCardsService, ProjectId } from '../shared/services/project-cards.service';
import { Language } from '../shared/language/language';
import { ScrollService } from '../shared/services/scroll.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [ProjectCardComponent],
  templateUrl: './projects.component.html',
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
    public scrollbarService: ScrollService
  ) { }

  /**
   * Set hover state for a project preview on mouse enter
   * @param {string} projectId - project identifier
   * ('preJoin' | 'preElPollo' | 'preGlueck' | 'preDevnext' | 'preDeVault')
   */
  mouseEnter(projectId: string): void {
    if (projectId === 'preJoin') this.cards.hoverJoin.set(true);
    if (projectId === 'preElPollo') this.cards.hoverElPollo.set(true);
    if (projectId === 'preGlueck') this.cards.hoverGlueck.set(true);
    if (projectId === 'preDevnext') this.cards.hoverDevnext.set(true);
    if (projectId === 'preDeVault') this.cards.hoverDeVault.set(true);
  }

  /**
   * Reset hover state for a project preview on mouse leave
   * @param {string} projectId - project identifier
   * ('leaveJoin' | 'leaveElPollo' | 'leaveGlueck' | 'leaveDevnext' | 'leaveDeVault')
   */
  mouseLeave(projectId: string): void {
    if (projectId === 'leaveJoin') this.cards.hoverJoin.set(false);
    if (projectId === 'leaveElPollo') this.cards.hoverElPollo.set(false);
    if (projectId === 'leaveGlueck') this.cards.hoverGlueck.set(false);
    if (projectId === 'leaveDevnext') this.cards.hoverDevnext.set(false);
    if (projectId === 'leaveDeVault') this.cards.hoverDeVault.set(false);
  }

  /**
   * Handle project selection: disable page scroll, set the selected project
   * and open the project modal
   * @param {ProjectId} projectId - project identifier
   * ('Join' | 'ElPolloLoco' | 'Glueck' | 'Devnext' | 'DeVault')
   */
  selectProject(projectId: ProjectId): void {
    this.scrollbarService.lockScroll('project-card');

    this.cards.selectProject(projectId);
    this.cards.toggleModal();
  }
}