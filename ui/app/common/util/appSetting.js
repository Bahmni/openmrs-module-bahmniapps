/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

var Bahmni = Bahmni || {};
Bahmni.Common = Bahmni.Common || {};
Bahmni.Common.Util = Bahmni.Common.Util || {};

/**
 * Reads curated global properties from the module-scoped settings API
 * (GET /bahmni/app/setting?module=<module>) instead of the deprecated SQL
 * global-property endpoint.
 *
 * The endpoint returns an array of {property, value} entries. This helper keeps
 * the historical contract used across the legacy UI: the promise resolves with
 * an object whose `data` is the raw value for the requested property. Values
 * that look like JSON are parsed, matching the old $http default transform.
 */
Bahmni.Common.Util.AppSetting = {
    get: function ($http, property, module, options) {
        options = options || {};
        var config = {
            params: {module: module},
            withCredentials: true
        };
        if (options.cache === false) {
            config.cache = false;
        }
        if (options.headers) {
            config.headers = options.headers;
        }
        if (options.suppressError) {
            config.suppressError = true;
        }
        return $http.get(Bahmni.Common.Constants.appSettingsUrl, config).then(function (response) {
            return {data: Bahmni.Common.Util.AppSetting.valueFor(response.data, property, options.parseJson)};
        });
    },

    valueFor: function (settings, property, parseJson) {
        var value;
        if (angular.isArray(settings)) {
            for (var i = 0; i < settings.length; i++) {
                if (settings[i] && settings[i].property === property) {
                    value = settings[i].value;
                    break;
                }
            }
        }
        if (parseJson === false || !angular.isString(value)) {
            return value;
        }
        var trimmed = value.trim();
        if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
            try {
                return angular.fromJson(trimmed);
            } catch (e) {
                return value;
            }
        }
        return value;
    }
};
