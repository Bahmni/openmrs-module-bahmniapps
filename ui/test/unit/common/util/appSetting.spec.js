/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

describe('Bahmni.Common.Util.AppSetting', function () {
    var appSetting = Bahmni.Common.Util.AppSetting;
    var _$http;

    beforeEach(function () {
        _$http = jasmine.createSpyObj('$http', ['get']);
    });

    describe('valueFor', function () {
        it('should return the value for the requested property', function () {
            var settings = [
                {property: 'mrs.genders', value: '{"M":"Male"}'},
                {property: 'default_locale', value: 'en'}
            ];

            expect(appSetting.valueFor(settings, 'default_locale')).toEqual('en');
        });

        it('should parse JSON object values like the old $http transform', function () {
            var settings = [{property: 'mrs.genders', value: '{"M":"Male","F":"Female"}'}];

            expect(appSetting.valueFor(settings, 'mrs.genders')).toEqual({M: 'Male', F: 'Female'});
        });

        it('should parse JSON array values', function () {
            var settings = [{property: 'bahmni.relationshipTypeMap', value: '["provider"]'}];

            expect(appSetting.valueFor(settings, 'bahmni.relationshipTypeMap')).toEqual(['provider']);
        });

        it('should keep plain strings as strings', function () {
            var settings = [{property: 'bahmni.quickLogoutComboKey', value: 'Escape'}];

            expect(appSetting.valueFor(settings, 'bahmni.quickLogoutComboKey')).toEqual('Escape');
        });

        it('should not parse when parseJson is false', function () {
            var settings = [{property: 'mrs.genders', value: '{"M":"Male"}'}];

            expect(appSetting.valueFor(settings, 'mrs.genders', false)).toEqual('{"M":"Male"}');
        });

        it('should return undefined when the property is missing', function () {
            expect(appSetting.valueFor([{property: 'other', value: 'x'}], 'mrs.genders')).toBeUndefined();
        });

        it('should return undefined when the payload is not an array', function () {
            expect(appSetting.valueFor('not-an-array', 'mrs.genders')).toBeUndefined();
        });
    });

    describe('get', function () {
        it('should call the module-scoped app settings endpoint', function () {
            _$http.get.and.returnValue(specUtil.respondWith({
                data: [{property: 'mrs.genders', value: '{"M":"Male"}'}]
            }));

            var result;
            appSetting.get(_$http, 'mrs.genders', 'commons').then(function (response) {
                result = response;
            });

            expect(_$http.get.calls.mostRecent().args[0]).toBe(Bahmni.Common.Constants.appSettingsUrl);
            expect(_$http.get.calls.mostRecent().args[1].params).toEqual({module: 'commons'});
            expect(_$http.get.calls.mostRecent().args[1].withCredentials).toBe(true);
        });

        it('should resolve with the raw value under data', function (done) {
            _$http.get.and.returnValue(specUtil.respondWith({
                data: [{property: 'default_locale', value: 'fr'}]
            }));

            appSetting.get(_$http, 'default_locale', 'commons').then(function (response) {
                expect(response.data).toEqual('fr');
                done();
            });
        });

        it('should pass through cache, headers and suppressError options', function () {
            _$http.get.and.returnValue(specUtil.respondWith({data: []}));

            appSetting.get(_$http, 'locale.allowed.list', 'commons', {
                cache: false,
                headers: {Accept: 'text/plain'},
                suppressError: true
            });

            var config = _$http.get.calls.mostRecent().args[1];
            expect(config.cache).toBe(false);
            expect(config.headers).toEqual({Accept: 'text/plain'});
            expect(config.suppressError).toBe(true);
        });
    });
});
