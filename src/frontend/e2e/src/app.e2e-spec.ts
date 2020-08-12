import { AppPage } from './app.po';
import {browser, by, logging} from 'protractor';
import * as data from './test1data.json';

describe('workspace-project App', () => {
  let page: AppPage;
  jasmine.DEFAULT_TIMEOUT_INTERVAL = 1000000;

  beforeEach(() => {
    page = new AppPage();
  });

});
