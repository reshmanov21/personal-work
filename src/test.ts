// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js/dist/zone-testing';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';

// TODO: Uncomment when @angular-builders/custom-webpack is out of beta and fixes
// the issue with angular not loading when chunked

// import 'anychart/dist/js/anychart-base.min.js';
// import 'anychart/dist/js/anychart-circular-gauge.min.js';
// import 'anychart/dist/js/anychart-treemap.min.js';
// import 'anychart/dist/js/anychart-exports.min.js';
// import 'anychart/dist/js/anychart-ui.min.js';
// import 'anychart/dist/js/anychart-map.min.js';
// import 'anychart/dist/js/anychart-stock.min.js';

anychart.licenseKey('cr-x.com-e93bc32c-7750cf68');

declare const require: {
  context(
    path: string,
    deep?: boolean,
    filter?: RegExp
  ): {
    keys(): string[];
    <T>(id: string): T;
  };
};

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
// Then we find all the tests.
const context = require.context('./', true, /\.spec\.ts$/);
// And load the modules.
context.keys().map(context);
