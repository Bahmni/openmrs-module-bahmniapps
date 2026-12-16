/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

angular.module('bahmni.common.domain')
    .service('localeService', ['$http', function ($http) {
        var noCacheHeaders = {
            Accept: 'text/plain',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
        };

        // The app settings endpoint returns JSON, so it must not be asked for
        // text/plain (the deprecated SQL global-property endpoint did).
        const noCacheJsonHeaders = {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
        };

        this.allowedLocalesList = function () {
            return Bahmni.Common.Util.AppSetting.get($http, 'locale.allowed.list', 'commons', {
                cache: false,
                headers: noCacheJsonHeaders
            });
        };

        this.defaultLocale = function () {
            return Bahmni.Common.Util.AppSetting.get($http, 'default_locale', 'commons');
        };

        this.serverDateTime = function () {
            return $http.get(Bahmni.Common.Constants.serverDateTimeUrl, {
                method: "GET",
                headers: {
                    Accept: 'text/plain'
                }
            });
        };

        this.getLoginText = function () {
            return $http.get(Bahmni.Common.Constants.loginText, {
                method: "GET",
                headers: {
                    Accept: 'text/plain'
                }
            });
        };

        this.getLocalesLangs = function () {
            return $http.get(Bahmni.Common.Constants.localeLangs, {
                method: "GET",
                cache: false,
                headers: noCacheHeaders
            });
        };
    }]);
