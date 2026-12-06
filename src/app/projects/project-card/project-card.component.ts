import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ProjectCardsService } from '../../global/project-cards.service';
import { Language } from '../../global/language';
import { LanguageCards } from '../../global/languageCards';
import { TwoGithubService } from '../../shared/services/two-github.service';

type CardKey = 'setJoin' | 'setElPolloLoco' | 'setGlueckSelbermachen' | 'setDevnext' | 'setDevnextVault';
type LinkKind = 'github' | 'live';

@Component({
    selector: 'app-project-card',
    imports: [],
    templateUrl: './project-card.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './project-card.component.scss'
})
export class ProjectCardComponent implements OnInit {

  public img = {
    scssCard: '../../../assets/img/scss-cart.png',
    htmlCard: '../../../assets/img/html-cart.png',
    angularCard: '../../../assets/img/Angular-cart.png',
    typeScriptCard: '../../../assets/img/typeScript-cart.png',
    javaScriptCard: '../../../assets/img/javaScript-cart.png',
    firebaseCard: '../../../assets/img/firebase-cart.png',

    pythonCart: '../../../assets/img/python-green.svg',
    fastApiCart: '../../../assets/img/fastapi-green.svg',
    postgreSqlCart: '../../../assets/img/postgresql-green.svg',

    dockerCart: '../../../assets/img/docker-green.svg',
    githubActions: '../../../assets/img/githubactions-green.svg',
    grafanaCart: '../../../assets/img/grafana-green.svg',
    prometheusCart: '../../../assets/img/prometheus-green.svg',

    joinPreviewCart: '../../assets/img/joinPreview-cart.png',
    polloPreviewCart: '../../assets/img/elPolloPreview-cart.png',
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

  public isNextHovered = false;
  public isCloseHovered = false;
  public arrowBtnHover: boolean[] = [false, false];
  public currentIndex = 0;

  private readonly order: CardKey[] = [
    'setJoin',
    'setElPolloLoco',
    'setGlueckSelbermachen',
    'setDevnext',
    'setDevnextVault'
  ];

  private readonly links: Record<CardKey, Record<LinkKind, string | null>> = {
    setJoin: {
      github: 'https://github.com/Simon-Kral/join',
      live: 'https://join.devcontain.de'
    },

    setElPolloLoco: {
      github: 'https://github.com/beekeepaz/El-pollo-loco',
      live: 'https://devcontain.de/elpollo/'
    },

    setGlueckSelbermachen: {
      github: 'https://github.com/devcontain/glueck-clean',
      live: 'https://glück-selbermachen.de/'
    },

    setDevnext: {
      github: 'https://github.com/devcontain/devnext',
      live: null
    },

    setDevnextVault: {
      github: null,
      live: null
    }

  };

  constructor(
    public cards: ProjectCardsService,
    public languageService: Language,
    public languageServiceCard: LanguageCards,
    public githubService: TwoGithubService
  ) { }

  /**
   * Initialize view state from service flags
   */
  ngOnInit(): void {
    this.syncIndexFromFlags();
  }

  /**
   * Show “next” hover frame
   */
  onNextEnter(): void {
    this.isNextHovered = true;
  }

  /**
   * Hide “next” hover frame
   */
  onNextLeave(): void {
    this.isNextHovered = false;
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

  /**
   * Set arrow button hover state by index
   * @param {number} idx - arrow button index (0 or 1)
   */
  onArrowBtnEnter(idx: number): void {
    this.arrowBtnHover[idx] = true;
  }

  /**
   * Reset arrow button hover state by index
   * @param {number} idx - arrow button index (0 or 1)
   */
  onArrowBtnLeave(idx: number): void {
    this.arrowBtnHover[idx] = false;
  }

  /**
   * Get close icon source based on hover state
   * @returns {string} image URL for the close icon
   */
  get closeIcon(): string {
    return this.isCloseHovered ? this.img.closeHover : this.img.closeDefault;
  }

  /**
   * Get arrow image by index with hover fallback
   * @param {number} idx - arrow button index (0 or 1)
   * @returns {string} image URL for the arrow button
   */
  arrowBtnSrc(idx: number): string {
    return this.arrowBtnHover[idx] ? this.img.arrowBtnHover : this.img.arrowBtnDefault;
  }

  /**
   * Whether to show the default “next” image (non-hover)
   * @returns {boolean} true when not hovered
   */
  get showNextFirst(): boolean {
    return !this.isNextHovered;
  }

  /**
   * Whether to show the hovered “next” image
   * @returns {boolean} true when hovered
   */
  get showNextSecond(): boolean {
    return this.isNextHovered;
  }

  /**
   * Close modal and clear flags / remove page no-scroll class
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
   * Get active project key based on current index
   * @returns {CardKey} the active project key
   */
  private get activeKey(): CardKey {
    return this.order[this.currentIndex];
  }

  /**
   * Opens the selected project link or handles GitHub navigation through the GitHub service.
   * @param {LinkKind} kind - The type of project link to open. 
   * @returns {void}
   */
  goTo(kind: LinkKind): void {
    if (kind === 'github') {
      if (this.cards.setJoin) {
        this.githubService.open('join');
        return;
      }

      if (this.cards.setElPolloLoco) {
        this.githubService.open('pollo');
        return;
      }
    }

    const url = this.links[this.activeKey][kind];
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  /**
   * Advance to the next project and sync service flags
   */
  nextProject(): void {
    this.currentIndex = (this.currentIndex + 1) % this.order.length;
    this.applyFlagsFromIndex();
  }

  /**
   * Read service flags to set the current index
   */
  private syncIndexFromFlags(): void {
    if (this.cards.setElPolloLoco) {
      this.currentIndex = 1;
    } else if (this.cards.setGlueck) {
      this.currentIndex = 2;
    } else if (this.cards.setDevnext) {
      this.currentIndex = 3;
    } else if (this.cards.setDeVault) {
      this.currentIndex = 4;
    } else {
      this.currentIndex = 0;
    }

    this.applyFlagsFromIndex();
  }

  /**
   * Reflect current index back into the cards service flags
   */
  private applyFlagsFromIndex(): void {
    this.cards.setJoin = this.currentIndex === 0;
    this.cards.setElPolloLoco = this.currentIndex === 1;
    this.cards.setGlueck = this.currentIndex === 2;
    this.cards.setDevnext = this.currentIndex === 3;
    this.cards.setDeVault = this.currentIndex === 4;
  }
}
