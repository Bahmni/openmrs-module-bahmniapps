/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

Bahmni.Common.Auth = Bahmni.Common.Auth || {};

// loginUrl may be overridden per deployment via home/app.json (cached in localStorage). Only a same-origin
// path is trusted, so a value planted in localStorage cannot redirect to another site or a javascript: URI.
Bahmni.Common.Auth.getLoginUrl = function () {
    var url = localStorage.getItem('loginUrl');
    var isSameOriginPath = url && url.charAt(0) === '/' && url.charAt(1) !== '/' && url.charAt(1) !== '\\';
    return isSameOriginPath ? url : Bahmni.Common.Constants.loginUrl;
};

angular.module('authentication')
    .config(['$httpProvider', function ($httpProvider) {
        var interceptor = ['$rootScope', '$q', function ($rootScope, $q) {
            function success (response) {
                return response;
            }

            function error (response) {
                var skipAuthRedirect = response.config && response.config.skipAuthRedirect;
                if (response.status === 401 && !skipAuthRedirect) {
                    $rootScope.$broadcast('event:auth-loginRequired');
                }
                return $q.reject(response);
            }

            return {
                response: success,
                responseError: error
            };
        }];
        $httpProvider.interceptors.push(interceptor);
    }]).run(['$rootScope', '$window', '$timeout', function ($rootScope, $window, $timeout) {
        $rootScope.homeURL = localStorage.getItem('homeUrl') || Bahmni.Common.Constants.homeUrl;
        $rootScope.$on('event:auth-loginRequired', function () {
            $timeout(function () {
                $window.location = Bahmni.Common.Auth.getLoginUrl();
            });
        });
    }]).service('sessionService', ['$rootScope', '$http', '$q', '$bahmniCookieStore', 'userService', '$window', function ($rootScope, $http, $q, $bahmniCookieStore, userService, $window) {
        var sessionResourcePath = Bahmni.Common.Constants.RESTWS_V1 + '/session?v=custom:(uuid)';

        var getAuthFromServer = function (username, password, otp) {
            var btoa = otp ? username + ':' + password + ':' + otp : username + ':' + password;
            return $http.get(sessionResourcePath, {
                headers: {'Authorization': 'Basic ' + window.btoa(btoa)},
                cache: false
            });
        };

        this.resendOTP = function (username, password) {
            var btoa = username + ':' + password;
            return $http.get(sessionResourcePath + '&resendOTP=true', {
                headers: {'Authorization': 'Basic ' + window.btoa(btoa)},
                cache: false
            });
        };

        var clearExistingSession = function () {
            return $http.delete(sessionResourcePath, {skipAuthRedirect: true, skipGlobalErrorHandler: true})
                .then(null, function (response) {
                    if (response && response.status === 401) {
                        return null;
                    }
                    return $q.reject('LOGIN_LABEL_LOGIN_ERROR_MESSAGE_KEY');
                });
        };

        var createSession = function (username, password, otp) {
            var deferrable = $q.defer();

            var ready = otp ? $q.when() : clearExistingSession();

            ready.then(function () {
                return getAuthFromServer(username, password, otp);
            }).then(function (response) {
                if (response.status == 204) {
                    deferrable.resolve({"firstFactAuthorization": true});
                }
                deferrable.resolve(response.data);
            }, function (response) {
                if (response.status == 401) {
                    deferrable.reject('LOGIN_LABEL_WRONG_OTP_MESSAGE_KEY');
                } else if (response.status == 410) {
                    deferrable.reject('LOGIN_LABEL_OTP_EXPIRED');
                } else if (response.status == 429) { // Too many requests
                    deferrable.reject('LOGIN_LABEL_MAX_FAILED_ATTEMPTS');
                }
                deferrable.reject('LOGIN_LABEL_LOGIN_ERROR_MESSAGE_KEY');
            });
            return deferrable.promise;
        };

        var hasAnyActiveProvider = function (providers) {
            return _.filter(providers, function (provider) {
                return (provider.retired == undefined || provider.retired == "false");
            }).length > 0;
        };

        var self = this;

        var destroySessionFromServer = function () {
            if ($rootScope.cookieExpiryTime && $rootScope.cookieExpiryTime > 0) {
                var currentTime = new Date();
                var expiryTime = new Date(currentTime.getTime() + $rootScope.cookieExpiryTime * 60000);
                var params = (decodeURIComponent($window.location.search.substring(1)));
                $bahmniCookieStore.put($rootScope.currentProvider.uuid, $window.location.pathname + (params ? '?' + params : '') + $window.location.hash, {path: '/', expires: expiryTime});
            }
            return $http.delete(sessionResourcePath);
        };

        var sessionCleanup = function () {
            delete $.cookie(Bahmni.Common.Constants.currentUser, null, {path: "/"});
            delete $.cookie(Bahmni.Common.Constants.currentUser, null, {path: "/"});
            delete $.cookie(Bahmni.Common.Constants.retrospectiveEntryEncounterDateCookieName, null, {path: "/"});
            delete $.cookie(Bahmni.Common.Constants.grantProviderAccessDataCookieName, null, {path: "/"});
            $rootScope.currentUser = undefined;
        };

        this.destroy = function () {
            var deferrable = $q.defer();
            destroySessionFromServer().then(function () {
                sessionCleanup();
                deferrable.resolve();
            });
            return deferrable.promise;
        };

        this.loginUser = function (username, password, location, otp) {
            var deferrable = $q.defer();
            createSession(username, password, otp).then(function (data) {
                if (data.authenticated) {
                    $bahmniCookieStore.put(Bahmni.Common.Constants.currentUser, username, {path: '/', expires: 7});
                    if (location != undefined) {
                        $bahmniCookieStore.remove(Bahmni.Common.Constants.locationCookieName);
                        $bahmniCookieStore.put(Bahmni.Common.Constants.locationCookieName, {name: location.display, uuid: location.uuid}, {path: '/', expires: 7});
                    }
                    deferrable.resolve(data);
                } else if (data.firstFactAuthorization) {
                    deferrable.resolve(data);
                } else {
                    deferrable.reject('LOGIN_LABEL_LOGIN_ERROR_MESSAGE_KEY');
                }
            }, function (errorInfo) {
                deferrable.reject(errorInfo);
            });
            return deferrable.promise;
        };

        this.get = function () {
            return $http.get(sessionResourcePath, { cache: false });
        };

        this.loadSsoSession = function () {
            return $http.get(Bahmni.Common.Constants.RESTWS_V1 + '/session', { cache: false }).then(function (response) {
                var session = response.data;
                if (!session || !session.authenticated || !session.user) {
                    return null;
                }
                $bahmniCookieStore.put(Bahmni.Common.Constants.currentUser, session.user.username, {path: '/', expires: 7});
                if (session.sessionLocation) {
                    $bahmniCookieStore.remove(Bahmni.Common.Constants.locationCookieName);
                    $bahmniCookieStore.put(Bahmni.Common.Constants.locationCookieName, {
                        name: session.sessionLocation.display,
                        uuid: session.sessionLocation.uuid
                    }, {path: '/', expires: 7});
                }
                return session;
            });
        };

        this.loadCredentials = function () {
            var deferrable = $q.defer();
            var currentUser = $bahmniCookieStore.get(Bahmni.Common.Constants.currentUser);
            if (!currentUser) {
                this.destroy().finally(function () {
                    $rootScope.$broadcast('event:auth-loginRequired');
                    deferrable.reject("No User in session. Please login again.");
                });
                return deferrable.promise;
            }
            userService.getUser(currentUser).then(function (data) {
                if (!data || _.isEmpty(data.results)) {
                    self.destroy();
                    deferrable.reject('Could not get roles for the current user.');
                    return;
                }
                userService.getProviderForUser(data.results[0].uuid).then(function (providers) {
                    if (!_.isEmpty(providers.results) && hasAnyActiveProvider(providers.results)) {
                        $rootScope.currentUser = new Bahmni.Auth.User(data.results[0]);
                        $rootScope.currentUser.provider = providers.results[0];
                        var location = $bahmniCookieStore.get(Bahmni.Common.Constants.locationCookieName);
                        if (location) {
                            $rootScope.currentUser.currentLocation = location.name;
                        }
                        $rootScope.$broadcast('event:user-credentialsLoaded', data.results[0]);
                        deferrable.resolve(data.results[0]);
                    } else {
                        self.destroy();
                        deferrable.reject("YOU_HAVE_NOT_BEEN_SETUP_PROVIDER");
                    }
                },
               function () {
                   self.destroy();
                   deferrable.reject("COULD_NOT_GET_PROVIDER");
               });
            }, function () {
                self.destroy();
                deferrable.reject('Could not get roles for the current user.');
            });
            return deferrable.promise;
        };

        this.getLoginLocationUuid = function () {
            return $bahmniCookieStore.get(Bahmni.Common.Constants.locationCookieName) ? $bahmniCookieStore.get(Bahmni.Common.Constants.locationCookieName).uuid : null;
        };

        this.changePassword = function (currentUserUuid, oldPassword, newPassword) {
            return $http({
                method: 'POST',
                url: Bahmni.Common.Constants.passwordUrl,
                data: {
                    "oldPassword": oldPassword,
                    "newPassword": newPassword
                },
                headers: {'Content-Type': 'application/json'}
            });
        };

        this.loadProviders = function (userInfo) {
            return $http.get(Bahmni.Common.Constants.providerUrl, {
                method: "GET",
                params: {
                    user: userInfo.uuid
                },
                cache: false
            }).success(function (data) {
                var providerUuid = (data.results.length > 0) ? data.results[0].uuid : undefined;
                $rootScope.currentProvider = { uuid: providerUuid };
            });
        };

        this.updateSession = function (location, locale) {
            var requestData = {
                "sessionLocation": location.uuid
            };
            if (locale) {
                requestData.locale = locale;
            }
            return $http({
                method: 'POST',
                url: Bahmni.Common.Constants.RESTWS_V1 + '/session',
                data: requestData,
                headers: {'Content-Type': 'application/json'}
            }).then(function (response) {
                $bahmniCookieStore.remove(Bahmni.Common.Constants.locationCookieName);
                $bahmniCookieStore.put(Bahmni.Common.Constants.locationCookieName, {name: location.display, uuid: location.uuid}, {path: '/', expires: 7});
            });
        };
    }]).factory('authenticator', ['$rootScope', '$q', '$window', 'sessionService', function ($rootScope, $q, $window, sessionService) {
        var authenticateUser = function () {
            var defer = $q.defer();
            var sessionDetails = sessionService.get();
            sessionDetails.then(function (response) {
                if (response.data.authenticated) {
                    defer.resolve();
                } else {
                    defer.reject('User not authenticated');
                    $rootScope.$broadcast('event:auth-loginRequired');
                }
            });
            return defer.promise;
        };

        return {
            authenticateUser: authenticateUser
        };
    }]).factory('logoutService', ['$rootScope', 'sessionService', '$window', 'auditLogService', 'formDraftService', 'ngDialog', '$log', '$http', function ($rootScope, sessionService, $window, auditLogService, formDraftService, ngDialog, $log, $http) {
        var isAttemptingLogout = false;
        var loginPageUrl = Bahmni.Common.Auth.getLoginUrl;

        function redirectAfterLogout (response) {
            var loginPage = (response && response.data && response.data.loginPage) || {};
            // End the Keycloak session as well, otherwise the SSO button logs the same user straight back in.
            if (loginPage.ssoEnabled === true) {
                $window.location = loginPage.ssoLogoutUrl || Bahmni.Common.Constants.ssoLogoutUrl;
            } else {
                $window.location = loginPageUrl();
            }
        }

        function logoutUser () {
            auditLogService.log(undefined, 'USER_LOGOUT_SUCCESS', undefined, 'MODULE_LABEL_LOGOUT_KEY').then(function () {
                sessionService.destroy().then(function () {
                    $http.get(Bahmni.Common.Constants.loginText, {headers: {Accept: 'text/plain'}}).then(redirectAfterLogout, function () {
                        $window.location = loginPageUrl();
                    });
                });
            });
        }

        function showDraftsWarning (scope, config) {
            var draftsWarningScope = scope.$new();
            draftsWarningScope.titleKey = config.titleKey;
            draftsWarningScope.messageKey = config.messageKey;
            draftsWarningScope.cancelBtnKey = config.cancelBtnKey;
            draftsWarningScope.confirmBtnKey = config.confirmBtnKey;

            var dialog = ngDialog.open({
                template: '../common/auth/views/logoutDraftsWarning.html',
                scope: draftsWarningScope,
                className: 'ngdialog-theme-default discard-draft-modal',
                showClose: false
            });
            draftsWarningScope.logout = function () {
                ngDialog.close(dialog.id);
                logoutUser();
            };
            draftsWarningScope.cancel = function () {
                ngDialog.close(dialog.id);
            };
        }

        function isLogoutDraftsWarningEnabled () {
            return !!$rootScope.formDraftFeatureEnabled;
        }

        function closePatientControlPanel () {
            try {
                var controlPanel = document.querySelector('aside.visit-history');
                if (controlPanel) {
                    controlPanel.classList.add('ng-hide');
                }
                var overlay = document.querySelector('.patient-control-panel .overlay');
                if (overlay) {
                    overlay.classList.add('ng-hide');
                }
                if (window.$ && window.$.fn) {
                    $('aside.visit-history').addClass('ng-hide');
                    $('.patient-control-panel .overlay').addClass('ng-hide');
                }
            } catch (e) {
                $log.debug('Error closing patient control panel:', e);
            }
        }

        function attemptLogout (scope) {
            if (isAttemptingLogout) {
                return;
            }
            isAttemptingLogout = true;
            closePatientControlPanel();
            if (!isLogoutDraftsWarningEnabled()) {
                isAttemptingLogout = false;
                logoutUser();
                return;
            }
            var config = {
                titleKey: 'LOGOUT_DRAFTS_WARNING_TITLE_KEY',
                messageKey: 'LOGOUT_DRAFTS_WARNING_MESSAGE_KEY',
                cancelBtnKey: 'LOGOUT_DRAFTS_WARNING_CANCEL_KEY',
                confirmBtnKey: 'LOGOUT_DRAFTS_WARNING_LOGOUT_KEY'
            };
            formDraftService.hasDraftsForProvider().then(function (hasDrafts) {
                isAttemptingLogout = false;
                if (hasDrafts) {
                    showDraftsWarning(scope, config);
                } else {
                    logoutUser();
                }
            }, function (error) {
                isAttemptingLogout = false;
                $log.error('Failed to check for drafts before logout', error);
                logoutUser();
            });
        }

        return {
            attemptLogout: attemptLogout
        };
    }]).directive('logOut', ['$rootScope', '$window', 'logoutService', function ($rootScope, $window, logoutService) {
        function handleKeyPress (event, scope) {
            if ((event.metaKey || event.ctrlKey) && event.key === $rootScope.quickLogoutComboKey) {
                logoutService.attemptLogout(scope);
            }
        }
        return {
            link: function (scope, element) {
                element.bind('click', function () {
                    logoutService.attemptLogout(scope);
                });
                var keyPressHandler = function (event) {
                    handleKeyPress(event, scope);
                };
                $window.addEventListener('keydown', keyPressHandler);
                scope.$on('$destroy', function () {
                    $window.removeEventListener('keydown', keyPressHandler);
                });
            }
        };
    }])
    .directive('btnUserInfo', [function () {
        return {
            restrict: 'CA',
            link: function (scope, elem) {
                elem.bind('click', function (event) {
                    $(this).next().toggleClass('active');
                    event.stopPropagation();
                });
                $(document).find('body').bind('click', function () {
                    $(elem).next().removeClass('active');
                });
            }
        };
    }
    ]);
