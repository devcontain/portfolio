import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Language } from '../shared/language/language';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-contact',
    imports: [FormsModule, RouterLink],
    templateUrl: './contact.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './contact.component.scss'
})
export class ContactComponent {

  sentSuccess = false;

  http = inject(HttpClient);

  contactData = {
    name: "",
    email: "",
    message: "",
  }

  checked: boolean = false;
  mailTest = false;
  triedSubmit = false;

  sentError = false;
  isSending = false;

  post = {
    endPoint: 'https://devcontain.de/sendMail.php',
    body: (payload: any) => JSON.stringify(payload),
    options: {
      headers: {
        'Content-Type': 'text/plain',
      },
      responseType: 'text' as const,
    },
  };

  constructor(public languageService: Language) { }

  /**
   * Mark fields as touched when form invalid or checkbox not checked
   * @param {NgForm} form - template-driven form
   * @param {NgModel} name - name control
   * @param {NgModel} mail - email control
   * @param {NgModel} message - message control
   */
  onTrySubmit(form: NgForm, name: NgModel, mail: NgModel, message: NgModel): void {
    const formValid = form.form.valid;
    const allOk = formValid && this.checked;

    if (!allOk) {
      name.control.markAsTouched();
      mail.control.markAsTouched();
      message.control.markAsTouched();
      this.triedSubmit = true;
    }
  }

  /**
   * Validate the form and initiate the mail submission
   * @param {NgForm} form Angular contact form
   * @returns {void}
   */
  sendMail(form: NgForm): void {
    if (!this.canSendMail(form)) return;

    this.sentError = false;

    if (this.mailTest) {
      this.onSuccess(form);
      return;
    }

    this.submitMail(form);
  }

  /**
   * Check whether the form meets all submission requirements
   * @param {NgForm} form Angular contact form
   * @returns {boolean} Whether mail submission is allowed
   */
  private canSendMail(form: NgForm): boolean {
    return form.submitted
      && form.form.valid
      && this.checked
      && !this.isSending;
  }

  /**
   * Handle successful mail submission and reset the sending state
   * @param {NgForm} form Angular contact form
   * @returns {void}
   */
  private handleMailSuccess(form: NgForm): void {
    this.isSending = false;
    this.onSuccess(form);
  }

  /**
   * Handle failed mail submission and set the error state
   * @returns {void}
   */
  private handleMailError(): void {
    this.isSending = false;
    this.sentError = true;
  }

  /**
   * Execute the mail request and handle its response
   * @param {NgForm} form Angular contact form
   * @returns {void}
   */
  private submitMail(form: NgForm): void {
    this.isSending = true;

    this.sendRequest().subscribe({
      next: () => this.handleMailSuccess(form),
      error: () => this.handleMailError(),
    });
  }

  /**
   * Build and send the HTTP POST request
   * @returns {import('rxjs').Observable<any>} HTTP observable
   */
  private sendRequest() {
    const url = this.post.endPoint;
    const body = this.post.body(this.contactData);
    return this.http.post(url, body, this.post.options);
  }

  /**
   * Success handler: reset form and show success feedback
   * @param {NgForm} form - form to reset
   */
  private onSuccess(form: NgForm): void {
    form.resetForm();
    this.resetUiFlags();
    this.flashSuccess();
  }

  /**
   * Reset local UI flags after a submission
   */
  private resetUiFlags(): void {
    this.checked = false;
    this.triedSubmit = false;
  }

  /**
   * Show success flag for a limited time window
   * @param {number} [ms=2000] - display duration in milliseconds
   */
  private flashSuccess(ms: number = 2000): void {
    this.sentSuccess = true;
    setTimeout(() => (this.sentSuccess = false), ms);
  }

  /**
   * Focus a text input/textarea and move caret to the end
   * @param {HTMLInputElement | HTMLTextAreaElement} element - target element
   */
  focusInput(element: HTMLInputElement | HTMLTextAreaElement): void {
    element?.focus();
    if (
      element instanceof HTMLTextAreaElement ||
      (element instanceof HTMLInputElement && element.type === 'text')
    ) {
      const len = element.value.length;
      element.selectionStart = len;
      element.selectionEnd = len;
    }
  }
}
