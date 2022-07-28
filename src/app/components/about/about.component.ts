import { Component, OnInit } from '@angular/core';
import { versions } from 'src/environments/versions';

@Component({
  selector: 'app-about',
  template: `
    <div class="p-4 bg-white shadow-lg">
      <img
        class="mx-auto object-contain"
        style="height: 10rem"
        src="assets/247ai-logo-color.svg"
      />

      <h2 class="my-4 text-2xl">About Conversation Insights</h2>
      <small class="text-gray-600">Version: {{ versions.version }}</small>
    </div>
  `,
  styles: [],
})
export class AboutComponent {
  versions = versions;
}
