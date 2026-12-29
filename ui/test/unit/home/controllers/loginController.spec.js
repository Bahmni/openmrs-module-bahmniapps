/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

describe('loginController', function () {
    var localeService, $aController, rootScopeMock, $window, $q, state, _spinner, initialData, scopeMock, sessionService, $bahmniCookieStore, currentUser, auditLogService;

    beforeEach(module('bahmni.home'));

    beforeEach(function () {
        localeService = jasmine.createSpyObj('localeService', ['getLoginText', 'allowedLocalesList', 'serverDateTime', 'getLocalesLangs', 'defaultLocale']);
        sessionService = jasmine.createSpyObj('sessionService', ['loginUser', 'loadCredentials', 'updateSession', 'get']);
        auditLogService = jasmine.createSpyObj('auditLogService', ['log']);
        currentUser = jasmine.createSpyObj('currentUser', ['addDefaultLocale', 'toContract']);
        _spinner = jasmine.createSpyObj('spinner', ['forPromise']);

        sessionService.loginUser();
        sessionService.loginUser.and.returnValue(specUtil.simplePromise());
        sessionService.loadCredentials.and.returnValue(specUtil.simplePromise());
        sessionService.updateSession.and.returnValue(specUtil.simplePromise());
        currentUser.addDefaultLocale.and.returnValue(specUtil.simplePromise({data: ""}));
        currentUser.toContract.and.returnValue(specUtil.simplePromise({data: ""}));
        localeService.allowedLocalesList.and.returnValue(specUtil.simplePromise({data: ""}));
        localeService.serverDateTime.and.returnValue(specUtil.simplePromise({data: { date: "Wed Aug 16 15:31:55 NZST 2017", offset: "+1200"  }}));
        localeService.getLoginText.and.returnValue(specUtil.simplePromise({data: {homePage: {logo: "bahmni logo"}, loginPage: {showHeaderText: "bahmni emr", logo: "bahmni logo"}, helpLink: {url: "192.168.33.10/homepage"}}}));
        localeService.getLocalesLangs.and.returnValue(specUtil.createFakePromise(
            {locales: [{code: "en", nativeName: "English"}, {code: "es", nativeName: "Español"}]
            }));
        localeService.defaultLocale.and.returnValue(specUtil.simplePromise({data: "en"}));
        $bahmniCookieStore = jasmine.createSpyObj('$bahmniCookieStore', ['get', 'remove', 'put']);
        $bahmniCookieStore.get.and.callFake(function () { return {}; });
        $window = jasmine.createSpyObj('$window', ['location', 'addEventListener', 'removeEventListener']);
        $window.location.and.callFake(function () { return {}; });
        initialData = {location: " "};
        _spinner.forPromise.and.returnValue(specUtil.simplePromise({}));
    });

    beforeEach(
        inject(function ($controller, $rootScope, $state, _$q_) {
            $aController = $controller;
            rootScopeMock = $rootScope;
            $q = _$q_;
            state = $state;
            scopeMock = rootScopeMock.$new();
            rootScopeMock.currentUser = currentUser;
        })
    );

    var loginController = function () {
        return $aController('LoginController', {
            $scope: scopeMock,
            $rootScope: rootScopeMock,
            initialData: initialData,
            $window: window,
            $state: state,
            $q: $q,
            spinner: _spinner,
            localeService: localeService,
            sessionService: sessionService,
            auditLogService: auditLogService,
            $bahmniCookieStore: $bahmniCookieStore,
            $window : $window
        });
    };

    describe("login", function () {
        beforeEach(function () {
            loginController();
        });

        it('should localServer exist', function () {
            expect(localeService.allowedLocalesList).toBeDefined();
            expect(localeService.serverDateTime).toHaveBeenCalled();
            expect(localeService.getLoginText.calls.count()).toBe(1);
        });

        it('should loginUser methode called', function () {
            expect(sessionService.loginUser).toBeDefined();
            expect(sessionService.loginUser).toHaveBeenCalled();
            expect(sessionService.loginUser.calls.count()).toBe(1);
        });

        it("should show error message if time zone is different", function () {
            expect(scopeMock.warning).toBe("Warning");
            expect(scopeMock.warningMessage).toBe("WARNING_SERVER_TIME_ZONE_MISMATCH");
        });

        it("getLoginText should give proper value", function () {
            expect(scopeMock.logo).toBe("bahmni logo");
            expect(scopeMock.headerText).toBe("bahmni emr");
            expect(scopeMock.helpLink).toBe("192.168.33.10/homepage");
        });

        it('login', function () {
            scopeMock.login();
            expect(sessionService.loginUser.calls.count()).toBe(2);
            expect(sessionService.loadCredentials.calls.count()).toBe(1);
            expect(scopeMock.errorMessageTranslateKey).toBe(null);
            expect($bahmniCookieStore.remove.calls.count()).toBe(2);
            expect($bahmniCookieStore.remove).toHaveBeenCalledWith(Bahmni.Common.Constants.JSESSIONID, {
                path: '/',
                expires: 1
            });
        });

        it('audit log the successful login attempt', function () {
            scopeMock.loginInfo = { username: 'superman' };
            scopeMock.login();
            expect(sessionService.loginUser.calls.count()).toBe(2);
            expect(sessionService.loadCredentials.calls.count()).toBe(1);
            expect(auditLogService.log.calls.count()).toBe(1);
            expect(auditLogService.log).toHaveBeenCalledWith(undefined, 'USER_LOGIN_SUCCESS', undefined, 'MODULE_LABEL_LOGIN_KEY');
        });

        it('audit log the failed login attempt with username', function () {
            var fakeHttpGetPromise = {
                then: function (success, failure) {
                    failure();
                }
            };

            scopeMock.loginInfo = { username: 'superman' };
            var messageParams = {'userName': scopeMock.loginInfo.username};
            sessionService.loginUser.and.returnValue(fakeHttpGetPromise);
            scopeMock.login();
            expect(auditLogService.log.calls.count()).toBe(1);
            expect(auditLogService.log).toHaveBeenCalledWith(undefined, 'USER_LOGIN_FAILED', messageParams, 'MODULE_LABEL_LOGIN_KEY');
        });

        it('should not audit log the login attempt if logging is disabled', function () {
            scopeMock.loginInfo = { username: undefined };

            scopeMock.login();
            expect(auditLogService.log.calls.count()).toBe(0);
        });

        it('should not audit log the login attempt if username is undefined', function () {
            scopeMock.login();
            expect(auditLogService.log.calls.count()).toBe(0);
        });
    });

    [
        {data: "en", expected: [{code: 'en', nativeName: 'English'}], desc: 'should map only allowed locales'},
        {data: "it", expected: [{code: 'it', nativeName: 'it'}], desc: 'should assign code when nativeName not found'},
        {data: "", expected: [{code: 'en', nativeName: 'English'}], desc: 'should default to English when allowed locales list is empty'}
    ].forEach(function (tc) {
        it(tc.desc, function () {
            localeService.allowedLocalesList.and.returnValue(specUtil.simplePromise({data: tc.data}));
            loginController();
            expect(scopeMock.locales).toEqual(tc.expected);
        });
    });

    it('should still populate locales from the allowed list when getLocalesLangs fails', function () {
        var failedLangsPromise = {
            then: function () { return this; },
            finally: function (callback) { callback(); return this; }
        };
        localeService.getLocalesLangs.and.returnValue(failedLangsPromise);
        localeService.allowedLocalesList.and.returnValue(specUtil.simplePromise({data: "en"}));
        loginController();
        expect(scopeMock.locales[0].code).toBe('en');
        expect(scopeMock.locales[0].nativeName).toBe('en');
    });

    it ("should fetch bahmniCore data and assign it to windows object ",function() {
            loginController();
            var fakeHttpGetPromise = {
                then: function (success, failure) {
                    success({currentProvider : {uuid: "providerUuid"}});
                }
            };
            scopeMock.loginInfo = { username: 'superman' };
            sessionService.loginUser.and.returnValue(fakeHttpGetPromise);
            $bahmniCookieStore.get.and.returnValue("/ipd");
            scopeMock.login();
            expect($bahmniCookieStore.get).toHaveBeenCalled();
            expect($bahmniCookieStore.get.calls.count()).toBe(2);
    });

    describe("when the login page is restored from the back/forward cache", function () {
        var pageShowHandler;

        beforeEach(function () {
            $window.addEventListener.and.callFake(function (eventName, handler) {
                if (eventName === 'pageshow') {
                    pageShowHandler = handler;
                }
            });
            loginController();
        });

        it("should redirect to the landing page when the user is already authenticated", function () {
            sessionService.get.and.returnValue(specUtil.simplePromise({data: {authenticated: true}}));

            pageShowHandler({persisted: true});

            expect($window.location.href).toBe(Bahmni.Common.Constants.homeUrl);
        });

        it("should stay on the login page when there is no active session", function () {
            sessionService.get.and.returnValue(specUtil.simplePromise({data: {authenticated: false}}));

            pageShowHandler({persisted: true});

            expect($window.location.href).toBeUndefined();
        });

        it("should not check the session on a normal page load", function () {
            pageShowHandler({persisted: false});

            expect(sessionService.get).not.toHaveBeenCalled();
        });

        it("should stop listening for pageshow once the controller is destroyed", function () {
            scopeMock.$destroy();

            expect($window.removeEventListener).toHaveBeenCalledWith('pageshow', pageShowHandler);
        });
    });
});
