import {browser, by, element, logging} from 'protractor';
import * as data from './test1data.json';

describe('Renaissance - Select Predefined Date Period', () => {
    jasmine.DEFAULT_TIMEOUT_INTERVAL = data.testSettings.timeoutInterval;

    // login and logout test
    it('Selecting default date periods', () => {
        browser.driver.get(data.testSettings.url);
        browser.driver.sleep(data.testSettings.sleepTime1);

        const usernameInput = browser.driver.findElement(by.id('username'));
        usernameInput.sendKeys(data.testSettings.userDetails.userName);

        const passwordInput = browser.driver.findElement(by.id('password'));
        passwordInput.sendKeys(data.testSettings.userDetails.userPassword);

        const signInButton = browser.driver.findElement(by.id(data.userTestEvents[0].controlData));
        signInButton.click();
        browser.driver.sleep(data.testSettings.sleepTime1);

        const selectDateRangeButton = browser.driver.findElement(by.id('filterDateBar'));
        selectDateRangeButton.get(0).click();

        browser.driver.sleep(data.testSettings.sleepTime1);

        const selectionDates = element.all(by.css('.datefilterCommonlyUsedDateRanges>a'));
        selectionDates.get(0).click();

        browser.driver.sleep(data.testSettings.sleepTime1);
    });

});
