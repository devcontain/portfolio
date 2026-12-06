import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MainComponent } from './../main/main.component';
import { AboutComponent } from './../about/about.component';
import { SkillsComponent } from './../skills/skills.component';
import { ProjectsComponent } from "./../projects/projects.component";
import { ReevaluationComponent } from "./../reevaluation/reevaluation.component";
import { ContactComponent } from "./../contact/contact.component";
import { WorkflowComponent } from '../workflow/workflow.component';

@Component({
    selector: 'app-generate',
    imports: [
        MainComponent,
        AboutComponent,
        SkillsComponent,
        ProjectsComponent,
        WorkflowComponent,
        ReevaluationComponent,
        ContactComponent,
    ],
    templateUrl: './generate.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './generate.component.scss'
})
export class GenerateComponent {

}
