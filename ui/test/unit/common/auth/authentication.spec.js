/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

describe("Authentication", function () {
    var sessionService, userService, $bahmniCookieStore, $q, scope;

    beforeEach(module('authentication'));
    beforeEach(module(function ($provide) {
        var currentUserCookie = {};
        $bahmniCookieStore = jasmine.createSpyObj('$bahmniCookieStore', ['get', 'put', 'remove']);
        $q = jasmine.createSpyObj('$q', ['defer', 'when']);
        $q.when.and.returnValue(syncThenable);
        $bahmniCookieStore.get.and.callFake(function (cookieName) {
            if (cookieName == Bahmni.Common.Constants.currentUser) {
                return currentUserCookie;
            }
        });
        userService = jasmine.createSpyObj('userService', ['getUser', 'getProviderForUser']);

        var userResponse = {results: [{uuid: "36b6ea1f-3f5a-11e5-b380-0050568236ae"}]};
        var providers = {};

        var getUserPromise = specUtil.createServicePromise('getUser');
        getUserPromise.then = function (successFn) {
            successFn(userResponse);
            return getUserPromise;
        };

        var getProviderForUserPromise = specUtil.createServicePromise('getProviderForUser');
        getProviderForUserPromise.then = function (successFn) {
           successFn(providers);
           return getProviderForUserPromise;
        };

        userService.getUser.and.returnValue(getUserPromise);
        userService.getProviderForUser.and.returnValue(getProviderForUserPromise);

        $provide.value('$bahmniCookieStore', $bahmniCookieStore);
        $provide.value('userService', userService);
        $provide.value('$q', $q);
    }));


    describe("Should show error message ", function () {
        it("to the user when user doesn't select the location for the first time login", inject(['sessionService', '$rootScope', function (sessionService, $rootScope) {
            var deferrable = jasmine.createSpyObj('deferrable', ['reject']);
            $q.defer.and.returnValue(deferrable);
            spyOn(sessionService, 'destroy');

            sessionService.loadCredentials();

            expect(deferrable.reject).toHaveBeenCalledWith("YOU_HAVE_NOT_BEEN_SETUP_PROVIDER");
        }]));
    });


    var syncThenable = {
        then: function (callback) {
            return callback();
        }
    };

    var stubSessionCleanup = function ($http) {
        spyOn($http, 'delete').and.returnValue({
            then: function () {
                return syncThenable;
            }
        });
    };

    describe("loginUser", function () {
        it("should createSession and authenticate the user then save currentUser and cookie in the $bahmniCookieStore", inject(['sessionService', '$rootScope', '$http', function (sessionService, $rootScope, $http) {
            var deferrable = jasmine.createSpyObj('deferrable', ['reject', 'resolve']);
            deferrable.promise = {
                then: function (callback) {
                    callback({authenticated: true})
                }
            };

            $q.defer.and.returnValue(deferrable);

            var fakeHttpGetPromise = {
                then: function(success, failure) {
                    success({"status" : 204});
                }
            };
            stubSessionCleanup($http);
            spyOn($http, 'get').and.returnValue(fakeHttpGetPromise);

            sessionService.loginUser("userName", "password", "location");
            expect($bahmniCookieStore.put).toHaveBeenCalled();
            expect($bahmniCookieStore.put.calls.count()).toBe(2);
            expect($bahmniCookieStore.remove).toHaveBeenCalledWith(Bahmni.Common.Constants.locationCookieName);
        }]));


    });

    describe("loginUserWithOTP", function () {
        it("should authenticate the user and show otp page", inject(['sessionService', '$rootScope', '$http',function (sessionService, $rootScope, $http) {
            var deferrable = jasmine.createSpyObj('deferrable', ['reject', 'resolve']);
            deferrable.promise = {
                then: function (callback) {
                    callback({firstFactAuthorization: true})
                }
            };

            $q.defer.and.returnValue(deferrable);

            var fakeHttpGetPromise = {
                then: function(success, failure) {
                    success({"status" : 204});
                }
            };
            stubSessionCleanup($http);
            spyOn($http, 'get').and.returnValue(fakeHttpGetPromise);

            sessionService.loginUser("userName", "password", "location");
            expect($bahmniCookieStore.put).not.toHaveBeenCalled();
            expect($bahmniCookieStore.put.calls.count()).toBe(0);
            expect($bahmniCookieStore.remove).not.toHaveBeenCalledWith(Bahmni.Common.Constants.locationCookieName);
        }]));


        it("should createSession and authenticate the user with OTP then save currentUser and cookie in the $bahmniCookieStore", inject(['sessionService', '$rootScope', '$http',function (sessionService, $rootScope, $http) {
            var deferrable = jasmine.createSpyObj('deferrable', ['reject', 'resolve']);
            deferrable.promise = {
                then: function (callback) {
                    callback({authenticated: true})
                }
            };

            $q.defer.and.returnValue(deferrable);
            var fakeHttpGetPromise = {
                then: function(success, failure) {
                    success({"status" : 204});
                }
            };
            spyOn($http, 'get').and.returnValue(fakeHttpGetPromise);

            sessionService.loginUser("userName", "password", "location", "123456");
            expect($bahmniCookieStore.put).toHaveBeenCalled();
            expect($bahmniCookieStore.put.calls.count()).toBe(2);
            expect($bahmniCookieStore.remove).toHaveBeenCalledWith(Bahmni.Common.Constants.locationCookieName);
        }]));

        it("should show login page if the user is locked out after too may invalid OTP attempts", inject(['sessionService', '$rootScope', '$http',function (sessionService, $rootScope, $http) {
            var deferrable = jasmine.createSpyObj('deferrable', ['reject', 'resolve']);
            deferrable.promise = {
                then: function (callback) {
                    callback({authenticated: true})
                }
            };

            $q.defer.and.returnValue(deferrable);

            var fakeHttpPromise = {
                error: function(callback) {
                    callback("Error")
                },
                success: function(callback){
                    callback();
                    return {
                        error: function(callback) {
                            callback("Error")
                        },
                        success: function(callback){
                            callback("Sucess")
                        }
                    };
                }
            };

            var fakeHttpGetPromise = {
                then: function(success, failure) {
                    failure({"status" : 429});
                }
            };
            spyOn($http, 'delete').and.returnValue(fakeHttpPromise);
            spyOn($http, 'get').and.returnValue(fakeHttpGetPromise);

            sessionService.loginUser("userName", "password", "location", "123456");
            expect(deferrable.reject).toHaveBeenCalledWith("LOGIN_LABEL_MAX_FAILED_ATTEMPTS");
        }]));

        it("should send the resend otp request", inject(['$http', 'sessionService', function ($http, sessionService) {
            spyOn($http, 'get');

            sessionService.resendOTP("userName", "password");

            expect($http.get).toHaveBeenCalledWith('/openmrs/ws/rest/v1/session?v=custom:(uuid)&resendOTP=true', {
                headers: {Authorization: 'Basic dXNlck5hbWU6cGFzc3dvcmQ='},
                cache: false
            })
        }]));
        it("should set bahmniCookie on destroySessionFromServer", inject(['sessionService', '$rootScope', '$window','$http', function (sessionService, $rootScope, $window, $http) {
            var deferrable = jasmine.createSpyObj('deferrable', ['reject', 'resolve']);
            
            deferrable.promise = {
                 function (callback) {
                    callback({authenticated: true})
                }
            };
            $q.defer.and.returnValue(deferrable);

            var _window = $window

            var fakeHttpPromise = {
                then: function(success, failure) {
                    success({"status" : 204});
                }
            };
            _window.location.hash = "#/ipd";
            $rootScope.cookieExpiryTime = 30;
            var currentDate = new Date();
            currentDate.setMinutes(currentDate.getMinutes() + $rootScope.cookieExpiryTime);
            $rootScope.currentProvider= {uuid:"123"}
            spyOn($http, 'delete').and.returnValue(fakeHttpPromise);
            sessionService.destroy();
            expect($bahmniCookieStore.put).toHaveBeenCalled();
            expect($bahmniCookieStore.put.calls.count()).toBe(1);
        }]));
    });

});

describe("logoutService", function () {
    var logoutService, $rootScope, $log, sessionService, auditLogService, formDraftService, ngDialog, $window, $timeout, $q;

    beforeEach(module('authentication'));
    beforeEach(module(function ($provide) {
        auditLogService = jasmine.createSpyObj('auditLogService', ['log']);
        formDraftService = jasmine.createSpyObj('formDraftService', ['hasDraftsForProvider']);
        ngDialog = jasmine.createSpyObj('ngDialog', ['open', 'close']);
        sessionService = jasmine.createSpyObj('sessionService', ['destroy']);

        $provide.value('auditLogService', auditLogService);
        $provide.value('formDraftService', formDraftService);
        $provide.value('ngDialog', ngDialog);
        $provide.value('sessionService', sessionService);
    }));

    beforeEach(inject(function (_logoutService_, _$rootScope_, _$log_, _$window_, _$timeout_, _$q_) {
        logoutService = _logoutService_;
        $rootScope = _$rootScope_;
        $log = _$log_;
        $window = _$window_;
        $timeout = _$timeout_;
        $q = _$q_;

        auditLogService.log.and.returnValue($q.when({}));
        sessionService.destroy.and.returnValue($q.when({}));
    }));

    describe("closePatientControlPanel", function () {

        it("should add ng-hide class to visit-history element", function () {
            var mockControlPanel = {
                classList: { add: jasmine.createSpy('add') }
            };
            spyOn(document, 'querySelector').and.returnValue(mockControlPanel);

            logoutService.attemptLogout($rootScope);

            expect(mockControlPanel.classList.add).toHaveBeenCalledWith('ng-hide');
        });

        it("should handle errors gracefully", function () {
            spyOn(document, 'querySelector').and.throwError('DOM Error');
            spyOn($log, 'debug');

            expect(function () {
                logoutService.attemptLogout($rootScope);
            }).not.toThrow();
        });

    });

});

describe("sessionService SSO session", function () {
    var sessionService, $httpBackend, $bahmniCookieStore;
    var sessionUrl = Bahmni.Common.Constants.RESTWS_V1 + '/session';

    beforeEach(module('authentication'));
    beforeEach(module(function ($provide) {
        $bahmniCookieStore = jasmine.createSpyObj('$bahmniCookieStore', ['get', 'put', 'remove']);
        $provide.value('$bahmniCookieStore', $bahmniCookieStore);
        $provide.value('userService', jasmine.createSpyObj('userService', ['getUser', 'getProviderForUser']));
    }));

    beforeEach(inject(function (_sessionService_, _$httpBackend_) {
        sessionService = _sessionService_;
        $httpBackend = _$httpBackend_;
    }));

    var loadSession = function (responseData) {
        var result = 'not resolved';
        $httpBackend.expectGET(sessionUrl).respond(responseData);
        sessionService.loadSsoSession().then(function (session) {
            result = session;
        });
        $httpBackend.flush();
        return result;
    };

    it("should resolve null when the session is not authenticated", function () {
        expect(loadSession({authenticated: false})).toBeNull();
        expect($bahmniCookieStore.put).not.toHaveBeenCalled();
    });

    it("should resolve null when the authenticated session has no user", function () {
        expect(loadSession({authenticated: true})).toBeNull();
        expect($bahmniCookieStore.put).not.toHaveBeenCalled();
    });

    it("should store the user and location cookies for a valid session", function () {
        var session = {
            authenticated: true,
            user: {username: 'superman'},
            sessionLocation: {display: 'OPD', uuid: 'location-uuid'}
        };

        var result = loadSession(session);

        expect(result.user.username).toBe('superman');
        expect($bahmniCookieStore.put).toHaveBeenCalledWith(Bahmni.Common.Constants.currentUser, 'superman', {path: '/', expires: 7});
        expect($bahmniCookieStore.remove).toHaveBeenCalledWith(Bahmni.Common.Constants.locationCookieName);
        expect($bahmniCookieStore.put).toHaveBeenCalledWith(Bahmni.Common.Constants.locationCookieName, {name: 'OPD', uuid: 'location-uuid'}, {path: '/', expires: 7});
    });

    it("should not touch the location cookie when the session has no location", function () {
        loadSession({authenticated: true, user: {username: 'superman'}});

        expect($bahmniCookieStore.remove).not.toHaveBeenCalled();
        expect($bahmniCookieStore.put.calls.count()).toBe(1);
    });
});

describe("logoutService SSO logout", function () {
    var logoutService, $rootScope, $q, $httpBackend, sessionService, auditLogService, mockWindow;

    beforeEach(function () {
        localStorage.removeItem('loginUrl');
    });

    afterEach(function () {
        localStorage.removeItem('loginUrl');
    });

    beforeEach(module('authentication'));
    beforeEach(module(function ($provide) {
        mockWindow = {location: '', document: window.document, navigator: window.navigator, history: window.history, localStorage: window.localStorage};
        auditLogService = jasmine.createSpyObj('auditLogService', ['log']);
        sessionService = jasmine.createSpyObj('sessionService', ['destroy']);

        $provide.value('$window', mockWindow);
        $provide.value('auditLogService', auditLogService);
        $provide.value('formDraftService', jasmine.createSpyObj('formDraftService', ['hasDraftsForProvider']));
        $provide.value('ngDialog', jasmine.createSpyObj('ngDialog', ['open', 'close']));
        $provide.value('sessionService', sessionService);
    }));

    beforeEach(inject(function (_logoutService_, _$rootScope_, _$q_, _$httpBackend_) {
        logoutService = _logoutService_;
        $rootScope = _$rootScope_;
        $q = _$q_;
        $httpBackend = _$httpBackend_;
        auditLogService.log.and.returnValue($q.when({}));
        sessionService.destroy.and.returnValue($q.when({}));
        $rootScope.formDraftFeatureEnabled = false;
    }));

    var logoutWith = function (respond) {
        $httpBackend.expectGET(Bahmni.Common.Constants.loginText).respond(respond.status || 200, respond.data);
        logoutService.attemptLogout($rootScope);
        $rootScope.$digest();
        $httpBackend.flush();
    };

    it("should end the Keycloak session with the server-configured logout url when SSO is enabled", function () {
        logoutWith({data: {loginPage: {ssoEnabled: true, ssoLogoutUrl: '/custom/logout'}}});

        expect(sessionService.destroy).toHaveBeenCalled();
        expect(mockWindow.location).toBe('/custom/logout');
    });

    it("should fall back to the default logout url when SSO is enabled without one configured", function () {
        logoutWith({data: {loginPage: {ssoEnabled: true}}});

        expect(mockWindow.location).toBe(Bahmni.Common.Constants.ssoLogoutUrl);
    });

    it("should go to the login page when SSO is not enabled", function () {
        logoutWith({data: {loginPage: {ssoEnabled: false}}});

        expect(sessionService.destroy).toHaveBeenCalled();
        expect(mockWindow.location).toBe(Bahmni.Common.Constants.loginUrl);
    });

    it("should go to the login page when the login text cannot be loaded", function () {
        logoutWith({status: 500, data: {}});

        expect(mockWindow.location).toBe(Bahmni.Common.Constants.loginUrl);
    });

    it("should go to the configured login page when a loginUrl override is stored", function () {
        localStorage.setItem('loginUrl', '/bahmni/home/index.html#/login');

        logoutWith({data: {loginPage: {ssoEnabled: false}}});

        expect(mockWindow.location).toBe('/bahmni/home/index.html#/login');
    });

    it("should ignore a logout url stored in localStorage", function () {
        localStorage.setItem('bahmni.sso.logoutUrl', 'https://attacker.example/');

        logoutWith({data: {loginPage: {ssoEnabled: false}}});

        expect(mockWindow.location).toBe(Bahmni.Common.Constants.loginUrl);
        localStorage.removeItem('bahmni.sso.logoutUrl');
    });
});

describe("session timeout redirect", function () {
    var $rootScope, $timeout, mockWindow;

    beforeEach(function () {
        localStorage.removeItem('loginUrl');
    });

    afterEach(function () {
        localStorage.removeItem('loginUrl');
    });

    beforeEach(module('authentication'));
    beforeEach(module(function ($provide) {
        mockWindow = {location: '', document: window.document, navigator: window.navigator, history: window.history, localStorage: window.localStorage};
        $provide.value('$window', mockWindow);
    }));

    beforeEach(inject(function (_$rootScope_, _$timeout_) {
        $rootScope = _$rootScope_;
        $timeout = _$timeout_;
    }));

    it("should send the user to the React login page when auth-loginRequired fires", function () {
        $rootScope.$broadcast('event:auth-loginRequired');
        $timeout.flush();

        expect(mockWindow.location).toBe(Bahmni.Common.Constants.loginUrl);
    });

    it("should send the user to the configured login page when a loginUrl override is stored", function () {
        localStorage.setItem('loginUrl', '/bahmni/home/index.html#/login');

        $rootScope.$broadcast('event:auth-loginRequired');
        $timeout.flush();

        expect(mockWindow.location).toBe('/bahmni/home/index.html#/login');
    });

    it("should not redirect before the timeout callback runs", function () {
        $rootScope.$broadcast('event:auth-loginRequired');

        expect(mockWindow.location).toBe('');
    });
});

describe("Bahmni.Common.Auth.getLoginUrl", function () {
    afterEach(function () {
        localStorage.removeItem('loginUrl');
    });

    it("should return the constant when no loginUrl is stored", function () {
        expect(Bahmni.Common.Auth.getLoginUrl()).toBe(Bahmni.Common.Constants.loginUrl);
    });

    it("should return a stored same-origin path", function () {
        localStorage.setItem('loginUrl', '/custom/login');

        expect(Bahmni.Common.Auth.getLoginUrl()).toBe('/custom/login');
    });

    ['https://attacker.example/fake-login', '//attacker.example/fake-login', '/\\attacker.example', 'javascript:alert(1)', '../home/index.html#/login'].forEach(function (value) {
        it("should ignore the stored value " + value, function () {
            localStorage.setItem('loginUrl', value);

            expect(Bahmni.Common.Auth.getLoginUrl()).toBe(Bahmni.Common.Constants.loginUrl);
        });
    });
});

describe("sessionService login and interceptor", function () {
    var sessionService, $http, $httpBackend, $rootScope, $bahmniCookieStore;
    var sessionUrl = Bahmni.Common.Constants.RESTWS_V1 + '/session?v=custom:(uuid)';

    beforeEach(module('authentication', 'httpErrorInterceptor'));
    beforeEach(module(function ($provide) {
        $bahmniCookieStore = jasmine.createSpyObj('$bahmniCookieStore', ['get', 'put', 'remove']);
        $provide.value('$bahmniCookieStore', $bahmniCookieStore);
        $provide.value('userService', jasmine.createSpyObj('userService', ['getUser', 'getProviderForUser']));
    }));

    beforeEach(inject(function (_sessionService_, _$http_, _$httpBackend_, _$rootScope_) {
        sessionService = _sessionService_;
        $http = _$http_;
        $httpBackend = _$httpBackend_;
        $rootScope = _$rootScope_;
    }));

    afterEach(function () {
        $httpBackend.verifyNoOutstandingExpectation();
        $httpBackend.verifyNoOutstandingRequest();
    });

    describe("session clean-up on login", function () {
        var login = function (otp) {
            var outcome = {};
            sessionService.loginUser('superman', 'secret', undefined, otp).then(function (data) {
                outcome.data = data;
            }, function (error) {
                outcome.error = error;
            });
            $httpBackend.flush();
            return outcome;
        };

        it("should delete the existing session before asking the server to authenticate", function () {
            $httpBackend.expectDELETE(sessionUrl).respond(204);
            $httpBackend.expectGET(sessionUrl).respond({authenticated: true});

            var outcome = login();

            expect(outcome.data.authenticated).toBe(true);
            expect($bahmniCookieStore.put).toHaveBeenCalledWith(Bahmni.Common.Constants.currentUser, 'superman', {path: '/', expires: 7});
        });

        it("should still log in when the existing session is already invalid (401)", function () {
            $httpBackend.expectDELETE(sessionUrl).respond(401);
            $httpBackend.expectGET(sessionUrl).respond({authenticated: true});

            expect(login().data.authenticated).toBe(true);
        });

        [500, 403, 404, 0].forEach(function (deleteStatus) {
            it("should reject the login without authenticating when deleting the existing session answers " + deleteStatus, function () {
                // No expectGET: an unexpected GET /session would make $httpBackend throw.
                $httpBackend.expectDELETE(sessionUrl).respond(deleteStatus);

                var outcome = login();

                expect(outcome.error).toBe('LOGIN_LABEL_LOGIN_ERROR_MESSAGE_KEY');
                expect($bahmniCookieStore.put).not.toHaveBeenCalled();
            });
        });

        it("should not show a server error when deleting the existing session fails", function () {
            spyOn($rootScope, '$broadcast').and.callThrough();
            $httpBackend.expectDELETE(sessionUrl).respond(500, {error: {message: 'Server: boom'}});

            login();

            var serverErrorBroadcasts = $rootScope.$broadcast.calls.allArgs().filter(function (args) {
                return args[0] === 'event:serverError';
            });
            expect(serverErrorBroadcasts.length).toBe(0);
        });

        it("should reject wrong credentials with the login error message key", function () {
            $httpBackend.expectDELETE(sessionUrl).respond(204);
            $httpBackend.expectGET(sessionUrl).respond({authenticated: false});

            var outcome = login();

            expect(outcome.error).toBe('LOGIN_LABEL_LOGIN_ERROR_MESSAGE_KEY');
            expect($bahmniCookieStore.put).not.toHaveBeenCalled();
        });

        it("should not delete the session on the OTP step", function () {
            // No expectDELETE: an unexpected DELETE request would make $httpBackend throw.
            $httpBackend.expectGET(sessionUrl).respond({authenticated: true});

            expect(login('123456').data.authenticated).toBe(true);
        });
    });

    describe("http interceptor", function () {
        var url = '/openmrs/ws/rest/v1/session';

        beforeEach(function () {
            // Stubbed on purpose: the real listener would redirect the browser running the specs.
            spyOn($rootScope, '$broadcast');
        });

        it("should broadcast auth-loginRequired on a 401", function () {
            $httpBackend.expectDELETE(url).respond(401);

            $http.delete(url)['catch'](angular.noop);
            $httpBackend.flush();

            expect($rootScope.$broadcast).toHaveBeenCalledWith('event:auth-loginRequired');
        });

        it("should not broadcast auth-loginRequired on a 401 when skipAuthRedirect is set", function () {
            $httpBackend.expectDELETE(url).respond(401);

            $http.delete(url, {skipAuthRedirect: true})['catch'](angular.noop);
            $httpBackend.flush();

            expect($rootScope.$broadcast).not.toHaveBeenCalledWith('event:auth-loginRequired');
        });
    });
});
