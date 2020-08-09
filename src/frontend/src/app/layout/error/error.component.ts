import { Component } from '@angular/core';
import { ErrorService } from 'src/app/services/error.service';

@Component({
  selector: 'app-error',
  template: `
    <h1>Oops... {{ errorService.code }}</h1>
    <div>{{ errorService.msg }}</div>
    <div class="mt-8 text-gray-500 text-sm">
      <pre class="max-w-screen-lg whitespace-pre-wrap break-words">{{ errorService.details | json }}</pre>
    </div>
  `,
  styles: [],
})
export class ErrorComponent {
  constructor(public errorService: ErrorService) {}
}
