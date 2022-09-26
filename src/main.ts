/// <reference types="anychart" />

import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

// TODO: Uncomment when @angular-builders/custom-webpack is out of beta and fixes
// the issue with angular not loading when chunked

// import 'anychart/dist/js/anychart-base.min.js';
// import 'anychart/dist/js/anychart-circular-gauge.min.js';
// import 'anychart/dist/js/anychart-treemap.min.js';
// // import 'anychart/dist/js/anychart-exports.min.js';
// // import 'anychart/dist/js/anychart-ui.min.js';
// import 'anychart/dist/js/anychart-map.min.js';
// import 'anychart/dist/js/anychart-stock.min.js';
// import './vendor/anychart-8.11.0/anychart-247ai-build.min.js'
import './vendor/anychart-8.11.0/anychart-247ai-build.min.js'

anychart.graphics.useAbsoluteReferences(false); 

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
