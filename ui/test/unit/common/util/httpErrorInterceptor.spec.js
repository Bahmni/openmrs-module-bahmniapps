/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

describe("httpErrorInterceptor", function () {
    var $http, $httpBackend, $rootScope;
    var url = '/openmrs/ws/rest/v1/session';

    beforeEach(module('httpErrorInterceptor'));
    beforeEach(inject(function (_$http_, _$httpBackend_, _$rootScope_) {
        $http = _$http_;
        $httpBackend = _$httpBackend_;
        $rootScope = _$rootScope_;
        spyOn($rootScope, '$broadcast');
    }));

    var failWith = function (status, config) {
        var rejected = false;
        $httpBackend.expectDELETE(url).respond(status, {error: {message: 'Server: boom'}});
        $http.delete(url, config)['catch'](function () {
            rejected = true;
        });
        $httpBackend.flush();
        return rejected;
    };

    var serverErrorBroadcasts = function () {
        return $rootScope.$broadcast.calls.allArgs().filter(function (args) {
            return args[0] === 'event:serverError';
        });
    };

    it("should broadcast a server error on a 500", function () {
        expect(failWith(500)).toBe(true);

        expect($rootScope.$broadcast).toHaveBeenCalledWith('event:serverError', 'boom');
    });

    [500, 404].forEach(function (status) {
        it("should neither broadcast nor swallow a " + status + " when skipGlobalErrorHandler is set", function () {
            expect(failWith(status, {skipGlobalErrorHandler: true})).toBe(true);

            expect(serverErrorBroadcasts().length).toBe(0);
        });
    });
});
