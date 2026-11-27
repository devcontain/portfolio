import { Component } from '@angular/core';

@Component({
  selector: 'app-workflow',
  standalone: true,
  imports: [],
  templateUrl: './workflow.component.html',
  styleUrl: './workflow.component.scss'
})
export class WorkflowComponent {
  calendarWeeks = Array.from({ length: 53 }, () =>
    Array.from({ length: 7 }, () =>
      Math.floor(Math.random() * 5)
    )
  );
}
