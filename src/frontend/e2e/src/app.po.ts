import {browser, by, element, ElementFinder} from 'protractor';
import * as data from './test1data.json';

export class AppPage {

  navigateTo(): Promise<unknown> {
    return browser.get(data.testSettings.url) as Promise<unknown>;
  }

  getTitleText(): Promise<string> {
    return element(by.css('app-root .content span')).getText() as Promise<string>;
  }




}
