import { Injectable, signal } from '@angular/core';

export type ProjectId = 'Join' | 'ElPolloLoco' | 'Glueck' | 'Devnext' | 'DeVault';

@Injectable({
    providedIn: 'root',
})
export class ProjectCardsService {

    readonly modalOpen = signal(false);
    readonly hideModal = signal(false);

    readonly hoverJoin = signal(false);
    readonly hoverElPollo = signal(false);
    readonly hoverGlueck = signal(false);
    readonly hoverDevnext = signal(false);
    readonly hoverDeVault = signal(false);

    private readonly selection = signal<ProjectId | null>(null);
    readonly selectedProject = this.selection.asReadonly();

    public join: string = '';
    public elpolloloco: string = '';
    public glueck: string = '';
    public devnext: string = '';
    public deVault: string = '';

    /**
     * Toggle modal visibility flag
     * @returns {void}
     */
    toggleModal(): void {
        this.hideModal.update(value => !value);
    }

    /**
     * Set the currently selected project
     * @param {ProjectId} projectId - project identifier
     * @returns {void}
     */
    selectProject(projectId: ProjectId): void {
        this.selection.set(projectId);
    }

    /**
     * Reset the current project selection
     * @returns {void}
     */
    resetProjectSelection(): void {
        this.selection.set(null);
    }
}