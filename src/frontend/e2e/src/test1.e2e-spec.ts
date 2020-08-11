
import {browser, by, logging} from 'protractor';
import * as data from './test1data.json';

describe('Keycloak Log in and out', () => {
    jasmine.DEFAULT_TIMEOUT_INTERVAL = data.testSettings.timeoutInterval;

    // login and logout test
    it('login and logout test', () => {
        browser.driver.get(data.testSettings.url);
        browser.driver.sleep(data.testSettings.sleepTime1);

        const usernameInput = browser.driver.findElement(by.id('username'));
        usernameInput.sendKeys(data.testSettings.userDetails.userName);

        const passwordInput = browser.driver.findElement(by.id('password'));
        passwordInput.sendKeys(data.testSettings.userDetails.userPassword);

        // this is a better way of accessing controls
        const signInButton = browser.driver.findElement(by.id(data.userTestEvents[0].controlData));
        signInButton.click();
        browser.driver.sleep(data.testSettings.sleepTime1);

        const dropDownButton = browser.driver.findElement(by.css(data.userTestEvents[1].controlData));
        dropDownButton.click();
        browser.driver.sleep(data.testSettings.sleepTime2);

        const logoutButton = browser.driver.findElement(by.id(data.userTestEvents[2].controlData));
        logoutButton.click();
        browser.driver.sleep(data.testSettings.sleepTime2);
    });

});
