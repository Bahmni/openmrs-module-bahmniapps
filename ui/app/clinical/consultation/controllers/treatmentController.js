/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

angular.module('bahmni.clinical')
    .controller('TreatmentController', ['$scope', 'clinicalAppConfigService', 'treatmentConfig', '$stateParams', '$rootScope', 'cdssService', 'appService', '$filter',
        function ($scope, clinicalAppConfigService, treatmentConfig, $stateParams, $rootScope, cdssService, appService, $filter) {
            $scope.pharmacistBannerEnabled = !!appService.getAppDescriptor().getConfigValue('enablePharmacistReviewBanner');

            if ($scope.pharmacistBannerEnabled) {
                $scope.dispensePrivilege = Bahmni.Clinical.Constants.dispensePrivilege;
                $scope.pharmacistBanner = {confirmed: false, hasUndispensedOrders: false};

                $scope.confirmPharmacistReview = function () {
                    $scope.pharmacistBanner.confirmed = true;
                };
            }

            var init = function () {
                var drugOrderHistoryConfig = treatmentConfig.drugOrderHistoryConfig || {};
                $scope.drugOrderHistoryView = drugOrderHistoryConfig.view || 'default';
                $scope.tabConfigName = $stateParams.tabConfigName || 'default';
                var extensionParams = appService.getAppDescriptor().getExtensionById("bahmni.clinical.billing.treatment").extensionParams;
                $scope.medicationTabDisplayControls = extensionParams && extensionParams.sections ? extensionParams : {sections: {}};
                var dashboard = Bahmni.Common.DisplayControl.Dashboard.create($scope.medicationTabDisplayControls || {}, $filter);
                $scope.sectionGroups = dashboard.getSections([]);

                var initializeTreatments = function () {
                    $scope.consultation.newlyAddedTabTreatments = $scope.consultation.newlyAddedTabTreatments || {};
                    $scope.consultation.newlyAddedTabTreatments[$scope.tabConfigName] = $scope.consultation.newlyAddedTabTreatments[$scope.tabConfigName] || {treatments: [], orderSetTreatments: [], newOrderSet: {}};
                    $scope.treatments = $scope.consultation.newlyAddedTabTreatments[$scope.tabConfigName].treatments;
                    $scope.orderSetTreatments = $scope.consultation.newlyAddedTabTreatments[$scope.tabConfigName].orderSetTreatments;
                    $scope.newOrderSet = $scope.consultation.newlyAddedTabTreatments[$scope.tabConfigName].newOrderSet;
                    $scope.variableDoseTreatments = $scope.consultation.variableDoseTreatments = $scope.consultation.variableDoseTreatments || [];
                };

                var getDrugFromTreatment = function (drugOrder) {
                    return drugOrder.drug;
                };

                var getPreviousDrugAlerts = function (treatments, getDrug) {
                    treatments && treatments.forEach(function (drugOrder) {
                        var drug = getDrug(drugOrder);
                        var cdssAlerts = angular.copy($rootScope.cdssAlerts);
                        if (!cdssAlerts) return;
                        drugOrder.alerts = cdssAlerts.filter(function (cdssAlert) {
                            return cdssAlert.referenceMedications.some(function (
                            referenceMedication
                        ) {
                                return referenceMedication.coding.some(function (
                            coding
                            ) {
                                    return (
                                drug.uuid === coding.code ||
                                drug.name === coding.display
                                    );
                                });
                            });
                        });
                        drugOrder.alerts = cdssService.sortInteractionsByStatus(drugOrder.alerts);
                    });
                };

                $scope.$watch('consultation.newlyAddedTabTreatments', initializeTreatments);
                $rootScope.$watch('cdssAlerts', function () {
                    if (!$rootScope.cdssAlerts) return;
                    getPreviousDrugAlerts($scope.treatments, getDrugFromTreatment);
                    getPreviousDrugAlerts($scope.variableDoseTreatments, getDrugFromTreatment);
                }, true);

                $scope.enrollment = $stateParams.enrollment;
                $scope.treatmentConfig = treatmentConfig;
            };
            init();
        }]);
