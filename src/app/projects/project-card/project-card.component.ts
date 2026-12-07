import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { ProjectCardsService, ProjectId } from '../../shared/services/project-cards.service';
import { Language } from '../../shared/language/language';
import { LanguageCards } from '../../shared/language/languageCards'; 
import { TwoGithubService } from '../../shared/services/two-github.service';

type LinkKind = 'github' | 'live';

@Component({
  selector: 'app-project-card',
  imports: [],
  templateUrl: './project-card.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './project-card.component.scss'
})
export class ProjectCardComponent {

  public img = {
    scssCard: '../../../assets/img/scss-card.png',
    htmlCard: '../../../assets/img/html-card.png',
    angularCard: '../../../assets/img/Angular-card.png',
    typeScriptCard: '../../../assets/img/typeScript-card.png',
    javaScriptCard: '../../../assets/img/javaScript-card.png',
    firebaseCard: '../../../assets/img/firebase-card.png',

    pythonCart: '../../../assets/img/python-green.svg',
    fastApiCart: '../../../assets/img/fastapi-green.svg',
    postgreSqlCart: '../../../assets/img/postgresql-green.svg',

    dockerCart: '../../../assets/img/docker-green.svg',
    githubActions: '../../../assets/img/githubactions-green.svg',
    grafanaCart: '../../../assets/img/grafana-green.svg',
    prometheusCart: '../../../assets/img/prometheus-green.svg',

    joinPreviewCart: '../../assets/img/joinPreview-card.png',
    polloPreviewCart: '../../assets/img/elPolloPreview-card.png',
    glueckPreviewCart: '../../assets/img/glueck-card.png',
    devnextPreviewCart: '../../assets/img/devnext-card.png',
    deVaultPreviewCart: '../../assets/img/deVault-card.png',

    nextFirst: '../../assets/img/arrow-horizontale.png',
    nextSecond: '../../assets/img/arrow-horizontale-moved.png',

    closeDefault: '../../../assets/img/close_small.png',
    closeHover: '../../../assets/img/close.png',

    arrowBtnDefault: '../../../assets/img/arrow_btn.png',
    arrowBtnHover: '../../../assets/img/arrow_btn_out.png'
  };

  public technologies = [
    // 0 - JOIN
    [
      { name: 'javaScript', img: this.img.javaScriptCard },
      { name: 'Firebase', img: this.img.firebaseCard },
      { name: 'Angular', img: this.img.angularCard }
    ],

    // 1 - El Pollo Loco
    [
      { name: 'HTML', img: this.img.htmlCard },
      { name: 'CSS', img: this.img.scssCard },
      { name: 'JavaScript', img: this.img.javaScriptCard }
    ],

    // 2 - Glück-Selbermachen
    [
      { name: 'Angular', img: this.img.angularCard },
      { name: 'TypeScript', img: this.img.typeScriptCard }
    ],

    // 3 - devnext
    [
      { name: 'Docker', img: this.img.dockerCart },
      { name: 'CI/CD', img: this.img.githubActions },
      { name: 'Prometheus', img: this.img.prometheusCart },
      { name: 'Grafana', img: this.img.grafanaCart }
    ],

    // 4 - devnext Vault
    [
      { name: 'Python', img: this.img.pythonCart },
      { name: 'FastAPI', img: this.img.fastApiCart },
      { name: 'PostgreSQL', img: this.img.postgreSqlCart }
    ]
  ];

  readonly isNextHovered = signal(false);
  readonly isCloseHovered = signal(false);
  readonly arrowBtnHover = signal<boolean[]>([false, false]);

  private readonly order: ProjectId[] = [
    'Join',
    'ElPolloLoco',
    'Glueck',
    'Devnext',
    'DeVault'
  ];

  private readonly links: Record<ProjectId, Record<LinkKind, string | null>> = {
    Join: {
      github: 'https://github.com/Simon-Kral/join',
      live: 'https://join.devcontain.de'
    },

    ElPolloLoco: {
      github: 'https://github.com/beekeepaz/El-pollo-loco',
      live: 'https://devcontain.de/elpollo/'
    },

    Glueck: {
      github: 'https://github.com/devcontain/glueck-clean',
      live: 'https://glück-selbermachen.de/'
    },

    Devnext: {
      github: 'https://github.com/devcontain/devnext',
      live: null
    },

    DeVault: {
      github: null,
      live: null
    }
  };

  readonly currentIndex = computed(() => {
    const project = this.cards.selectedProject();
    return project ? this.order.indexOf(project) : 0;
  });

  constructor(
    public cards: ProjectCardsService,
    public languageService: Language,
    public languageServiceCard: LanguageCards,
    public githubService: TwoGithubService
  ) { }

  /**
   * Show “next” hover frame
   */
  onNextEnter(): void {
    this.isNextHovered.set(true);
  }

  /**
   * Hide “next” hover frame
   */
  onNextLeave(): void {
    this.isNextHovered.set(false);
  }

  /**
   * Set close icon to hover state
   */
  onCloseEnter(): void {
    this.isCloseHovered.set(true);
  }

  /**
   * Reset close icon hover state
   */
  onCloseLeave(): void {
    this.isCloseHovered.set(false);
  }

  /**
   * Set arrow button hover state by index
   * @param {number} idx - arrow button index (0 or 1)
   */
  onArrowBtnEnter(idx: number): void {
    this.arrowBtnHover.update(values =>
      values.map((value, index) => index === idx ? true : value)
    );
  }

  /**
   * Reset arrow button hover state by index
   * @param {number} idx - arrow button index (0 or 1)
   */
  onArrowBtnLeave(idx: number): void {
    this.arrowBtnHover.update(values =>
      values.map((value, index) => index === idx ? false : value)
    );
  }

  /**
   * Get close icon source based on hover state
   * @returns {string} image URL for the close icon
   */
  get closeIcon(): string {
    return this.isCloseHovered()
      ? this.img.closeHover
      : this.img.closeDefault;
  }

  /**
   * Get arrow image by index with hover fallback
   * @param {number} idx - arrow button index (0 or 1)
   * @returns {string} image URL for the arrow button
   */
  arrowBtnSrc(idx: number): string {
    return this.arrowBtnHover()[idx]
      ? this.img.arrowBtnHover
      : this.img.arrowBtnDefault;
  }

  /**
   * Whether to show the default “next” image (non-hover)
   * @returns {boolean} true when not hovered
   */
  get showNextFirst(): boolean {
    return !this.isNextHovered();
  }

  /**
   * Whether to show the hovered “next” image
   * @returns {boolean} true when hovered
   */
  get showNextSecond(): boolean {
    return this.isNextHovered();
  }

  /**
   * Close modal, reset project selection and remove page no-scroll class
   */
  close(): void {
    this.cards.toggleModal();
    this.cards.resetProjectSelection();
    setTimeout(() => this.unlockPageScroll(), 100);
  }

  /**
   * Remove 'no-scroll' class from <html> element
   */
  private unlockPageScroll(): void {
    const html = document.documentElement;
    html.classList.remove('no-scroll');
  }

  /**
   * Opens the selected project link or handles GitHub navigation through the GitHub service.
   * @param {LinkKind} kind - The type of project link to open.
   * @returns {void}
   */
  goTo(kind: LinkKind): void {
    const project = this.cards.selectedProject();
    if (!project) return;

    if (kind === 'github') {
      if (project === 'Join') {
        this.githubService.open('join');
        return;
      }

      if (project === 'ElPolloLoco') {
        this.githubService.open('pollo');
        return;
      }
    }

    const url = this.links[project][kind];
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  /**
   * Advance to the next project and update the selected project
   */
  nextProject(): void {
    const nextIndex = (this.currentIndex() + 1) % this.order.length;
    this.cards.selectProject(this.order[nextIndex]);
  }
}