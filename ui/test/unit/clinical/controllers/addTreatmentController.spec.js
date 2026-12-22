/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

'use strict';

describe("AddTreatmentController", function () {

    beforeEach(module('bahmni.common.uiHelper'));
    beforeEach(module('bahmni.common.services'));
    beforeEach(module('bahmni.clinical'));
    beforeEach(module(function ($provide) {
        var translate = jasmine.createSpyObj('$translate', ['instant']);
        translate.instant.and.callFake(function (key) {
            return key;
        });
        $provide.value('$translate', translate);
    }));
    var DateUtil = Bahmni.Common.Util.DateUtil;

    var medicationConfig = {
        "commonConfig": {},
        "tabConfig": {
            "allMedicationTabConfig": {
                "orderSet": {
                    "calculateDoseOnlyOnCurrentVisitValues": false,
                    "showRulesInMedication": true,
                    "dosageRuleUnitsMap": {
                        "mg/kg": ["mg", "ml"],
                        "mcg/kg": ["mcg"]
                    }
                }
            }
        }
    };

    var activeDrugOrder = {
        "uuid": "activeOrderUuid",
        "action": "NEW",
        "careSetting": "Outpatient",
        "orderType": "Drug Order",
        "orderNumber": "ORD-1234",
        "autoExpireDate": null,
        "scheduledDate": null,
        "dateStopped": null,
        "instructions": null,
        "visit": {
            "startDateTime": 1397028261000,
            "uuid": "002efa33-4c4f-469f-968a-faedfe3a5e0c"
        },
        "drug": {
            "form": "Injection",
            "uuid": "8d7e3dc0-f4ad-400c-9468-5a9e2b1f4230",
            "strength": null,
            "name": "Methylprednisolone 2ml"
        },
        "dosingInstructions": {
            "quantity": 100,
            "route": "Intramuscular",
            "frequency": "Twice a day",
            "doseUnits": "Tablespoon",
            "asNeeded": false,
            "quantityUnits": "Tablet",
            "dose": 5,
            "administrationInstructions": "{\"instructions\":\"In the evening\",\"additionalInstructions\":\"helylo\"}",
            "numberOfRefills": null
        },
        "durationUnits": "Days",
        "dateActivated": 1410322624000,
        "commentToFulfiller": null,
        "effectiveStartDate": 1410322624000,
        "effectiveStopDate": null,
        "orderReasonConcept": null,
        "dosingInstructionType": "org.openmrs.module.bahmniemrapi.drugorder.dosinginstructions.FlexibleDosingInstructions",
        "previousOrderUuid": null,
        "orderReasonText": null,
        "duration": 10,
        "concept": {
            "shortName": "Methylprednisolone 2ml"
        },
        "provider": { name: "superman" }
    };

    var scheduledOrder = {
        "uuid": "scheduledOrderUuid",
        "action": "NEW",
        "careSetting": "Outpatient",
        "orderType": "Drug Order",
        "orderNumber": "ORD-2345",
        "autoExpireDate": null,
        "scheduledDate": null,
        "dateStopped": null,
        "instructions": null,
        "visit": {
            "startDateTime": 1397028261000,
            "uuid": "002efa33-4c4f-469f-968a-faedfe3a5e0c"
        },
        "drug": {
            "form": "Injection",
            "uuid": "8d7e3dc0-f4ad-400c-9468-5a9e2b1f4230",
            "strength": null,
            "name": "Methylprednisolone 200ml"
        },
        "dosingInstructions": {
            "quantity": 100,
            "route": "Intramuscular",
            "frequency": "Twice a day",
            "doseUnits": "Tablespoon",
            "asNeeded": false,
            "quantityUnits": "Tablet",
            "dose": 5,
            "administrationInstructions": "{\"instructions\":\"In the evening\",\"additionalInstructions\":\"helylo\"}",
            "numberOfRefills": null
        },
        "durationUnits": "Days",
        "dateActivated": DateUtil.addDays(new Date(), 2).valueOf(),
        "commentToFulfiller": null,
        "effectiveStartDate": DateUtil.addDays(new Date(), 2).valueOf(),
        "effectiveStopDate": null,
        "orderReasonConcept": null,
        "dosingInstructionType": "org.openmrs.module.bahmniemrapi.drugorder.dosinginstructions.FlexibleDosingInstructions",
        "previousOrderUuid": null,
        "orderReasonText": null,
        "duration": 10,
        "concept": {
            "shortName": "Methylprednisolone 2ml"
        },
        "provider": { name: "superman" }
    };

    var cdssBundle = {
        "resourceType": "Bundle",
        "type": "collection",
        "entry": [
            {
                "resource": {
                    "resourceType": "Condition",
                    "clinicalStatus": {
                        "coding": [
                            {
                                "code": "active",
                                "display": "Active",
                                "system": "http://terminology.hl7.org/CodeSystem/condition-clinical"
                            }
                        ]
                    },
                    "code": {
                        "coding": [
                            {
                                "system": "http://snomed.info/sct",
                                "code": "123456789",
                                "display": "Placeholder Diagnosis"
                            }
                        ],
                        "text": "Placeholder Diagnosis"
                    },
                    "subject": {
                        "reference": "Patient/dc9444c6-ad55-4200-b6e9-407e025eb948"
                    }
                }
            },
            {
                "resource": {
                    "resourceType": "MedicationRequest",
                    "status": "active",
                    "intent": "order",
                    "subject": {
                        "reference": "Patient/dc9444c6-ad55-4200-b6e9-407e025eb948"
                    },
                    "medicationCodeableConcept": {
                        "id": "987654321",
                        "coding": [
                            {
                                "system": "http://snomed.info/sct",
                                "code": "987654321",
                                "display": "Placeholder Medication"
                            },
                            {
                                "code": "987654321",
                                "system": "https://example.com",
                                "display": "Placeholder Medication"
                            }
                        ],
                        "text": "Placeholder Medication"
                    },
                    "dosageInstruction": [
                        {
                            "text": "{\"instructions\":\"As directed\"}",
                            "timing": {
                                "event": [
                                    "2023-10-01T05:58:27.000Z"
                                ],
                                "repeat": {
                                    "duration": 3,
                                    "durationUnit": "d"
                                },
                                "code": {
                                    "coding": [
                                        {
                                            "code": "987654321",
                                            "display": "Twice a day"
                                        }
                                    ],
                                    "text": "Twice a day"
                                }
                            },
                            "asNeededBoolean": false,
                            "doseAndRate": [
                                {
                                    "doseQuantity": {
                                        "value": 3,
                                        "unit": "Tablet(s)",
                                        "code": "987654321"
                                    }
                                }
                            ]
                        }
                    ]
                }
            }
        ]
    };

    var cdssResponse = [{
        "uuid": "7b544b67-fbc7-48af-af95-ddaee09e836b",
        "indicator": "warning",
        "summary": "Contraindication: \"Placeholder Medication\" and \"Placeholder Medication\" with patient condition \"Placeholder Condition\" and \"Placeholder Condition\".",
        "detail": "The use of Placeholder Medication is contraindicated when the patient has Placeholder Condition.",
        "source": {
            "label": "Wikipedia",
            "url": "https://en.wikipedia.org/wiki/Atorvastatin#Contraindications"
        },
        "referenceMedications": [
            {
                "coding": [
                    {
                        "system": "http://snomed.info/sct",
                        "code": "987654321",
                        "display": "Placeholder Medication"
                    },
                    {
                        "system": "https://example.com",
                        "code": "987654321",
                        "display": "Placeholder Medication"
                    }
                ]
            }
        ],
        "referenceConditions": [{
            "coding": [
                {
                    "system": "https://example.com",
                    "code": "123456789",
                    "display": "Placeholder Condition"
                },
                {
                    "system": "http://snomed.info/sct",
                    "code": "123456789",
                    "display": "Placeholder Condition"
                }
            ]
        }]
    }];

    var $q, scope, stateParams, rootScope, contextChangeHandler, newTreatment,
        editTreatment, clinicalAppConfigService, ngDialog, drugService, drugs,
        encounterDateTime, appService, appConfig, defaultDrugsPromise, orderSetService, locationService, $state, cdssService, calculateQuantityAndUnit, diagnosisService;

    stateParams = {
        tabConfigName: null
    };

    var orderSets;
    let appDescriptor;

    var treatmentConfig = {
        getDrugConceptSet: function () {
            return "All TB Drugs";
        },
        isDropDownForGivenConceptSet: function () {
            return false;
        },
        isAutoCompleteForGivenConceptSet: function () {
            return false;
        },
        isAutoCompleteForAllConcepts: function () {
            return true;
        },
        getDoseFractions: function () {
            return [{ "value": 0.50, "label": "½" }];
        },
        frequencies: [{ name: 'Twice a day', frequencyPerDay: 2 }],
        durationUnits: [
            { name: "Day(s)", factor: 1 },
            { name: "Week(s)", factor: 7 },
            { name: "Month(s)", factor: 30 }
        ],
        inputOptionsConfig: {},
        orderSet: {},
        getDoseUnits: function () {
            return ["mg", "ml"];
        },
        getRoutes: function () {
            return ["Oral", "IV"];
        },
        getDosingInstructions: function () {
            return ["As directed"];
        },
        getFrequencies: function () {
            return this.frequencies;
        },
        getDurationUnits: function () {
            return this.durationUnits;
        }
    };

    var initController = function (configOverrides) {
        inject(function ($controller, $rootScope, _$q_) {
            $q = _$q_;
            scope = $rootScope.$new();
            rootScope = $rootScope;
            encounterDateTime = moment("2014-03-02").toDate();
            scope.consultation = { preSaveHandler: new Bahmni.Clinical.Notifier(), encounterDateTime: encounterDateTime };
            ngDialog = jasmine.createSpyObj('ngDialog', ['open', 'close']);
            newTreatment = new Bahmni.Clinical.DrugOrderViewModel({}, {}, encounterDateTime);
            editTreatment = new Bahmni.Clinical.DrugOrderViewModel(null, null);
            scope.currentBoard = { extension: {}, extensionParams: {} };
            contextChangeHandler = jasmine.createSpyObj('contextChangeHandler', ['add']);
            scope.addForm = { $invalid: false, $valid: true };
            clinicalAppConfigService = jasmine.createSpyObj('clinicalAppConfigService', ['getTreatmentActionLink']);
            clinicalAppConfigService.getTreatmentActionLink.and.returnValue([]);
            appService = jasmine.createSpyObj('appService', ['getAppDescriptor']);
            appConfig = jasmine.createSpyObj('appConfig', ['getConfig']);
            appDescriptor = jasmine.createSpyObj('appDescriptor', ['getConfigForPage', 'getConfigValue']);
            orderSetService = jasmine.createSpyObj('orderSetService', ['getCalculatedDose', 'getOrderSetsByQuery']);
            scope.patient = { uuid: "patient.uuid" };
            calculateQuantityAndUnit = jasmine.createSpy('calculateQuantityAndUnit');
            orderSetService.getCalculatedDose.and.returnValue(specUtil.respondWithPromise($q, {
                dose: 20, doseUnit: 'mg'
            }));
            locationService = jasmine.createSpyObj('locationService', ['getLoggedInLocation']);

            drugService = jasmine.createSpyObj('drugService', ['getSetMembersOfConcept', 'sendDiagnosisDrugBundle', 'getCdssEnabled', 'cdssAudit', 'getDrugConceptSourceMapping']);
            diagnosisService = jasmine.createSpyObj('diagnosisService', ['getPatientDiagnosis']);
            drugs = [
                { name: "T", dosageForm: { display: "something" }, uuid: "123-12321" },
                { name: "A", dosageForm: { display: "something" }, uuid: "123-12321" },
                { name: "P", dosageForm: { display: "something" }, uuid: "123-12321" }
            ];
            defaultDrugsPromise = specUtil.respondWith(drugs);
            drugService.getSetMembersOfConcept.and.returnValue(defaultDrugsPromise);
            drugService.sendDiagnosisDrugBundle.and.returnValue(specUtil.respondWith([]));
            drugService.getCdssEnabled.and.returnValue(specUtil.respondWith(true));
            drugService.cdssAudit.and.returnValue(specUtil.respondWith(true));
            drugService.getDrugConceptSourceMapping.and.returnValue(specUtil.respondWithPromise($q, {entry: []}));

            cdssService = jasmine.createSpyObj('cdssService', ['createFhirBundle', 'sendDiagnosisDrugBundle', 'createParams', 'addNewAlerts', 'removeAlertsForDrug', 'restoreAlerts', 'sortInteractionsByStatus', 'getAlerts']);
            cdssService.getAlerts.and.returnValue(specUtil.respondWith(cdssResponse));
            cdssService.sortInteractionsByStatus.and.returnValue(specUtil.respondWith(cdssResponse));
            diagnosisService.getPatientDiagnosis.and.returnValue([]);

            appService.getAppDescriptor.and.returnValue(appConfig);
            appService.getAppDescriptor.and.returnValue(appDescriptor);
            appDescriptor.getConfigForPage.and.returnValue(medicationConfig);
            appDescriptor.getConfigValue.and.callFake(function (key) {
                return (configOverrides && configOverrides.hasOwnProperty(key)) ? configOverrides[key] : undefined;
            });
            orderSets = [{
                "orderSetId": 3,
                "uuid": "497b959b-101b-41a8-8154-3f252b2771d7",
                "name": "test",
                "description": "test",
                "operator": "ALL",
                "orderSetMembers": [
                    {
                        "orderSetMemberId": 6,
                        "uuid": "7b375220-50c9-4193-a238-33a588caa0f3",
                        "orderTemplate": "{\"drug\":{\"name\":\"Paracetamol 500mg\",\"uuid\":\"d9c230a5-89d8-4e4d-b08b-2af3b1234c80\",\"form\":\"Tablet\"},\"dosingInstructions\":{\"dose\":2,\"frequency\":\"Twice a day\",\"doseUnits\":\"Capsule(s)\",\"route\":\"Intramuscular\"},\"duration\":2,\"durationUnits\":\"Day(s)\",\"administrationInstructions\":\"Before meals\",\"additionalInstructions\":\"Additional Instructions\"}",
                        "sortWeight": 1,
                        "retired": false,
                        "concept": {
                            "name": "Paracetamol"
                        }
                    },
                    {
                        "orderSetMemberId": 5,
                        "uuid": "6a204704-e18b-457a-9ed3-da2ef57524dd",
                        "orderTemplate": "{\"drug\":{\"name\":\"Aspirin 75mg\",\"uuid\":\"49f0c5c2-4738-4382-9928-69fd330d4624\",\"form\":\"Tablet\"},\"dosingInstructions\":{\"dose\":1,\"doseUnits\":\"Tablet(s)\",\"frequency\":\"Twice a day\",\"route\":\"Nasal\"},\"duration\":1,\"durationUnits\":\"Day(s)\",\"administrationInstructions\":\"Before meals\",\"additionalInstructions\":\"Additional Instructions\"}",
                        "sortWeight": 2,
                        "retired": false,
                        "concept": {
                            "name": "Rifampacin"
                        }
                    }
                ],
                "retired": false
            }];

            var fakePromise = {
                response: {
                    data: {
                        results: orderSets
                    }
                },
                then: function (cb) {
                    cb(this.response);
                }
            };
            orderSetService.getOrderSetsByQuery.and.returnValue(fakePromise);
            $controller('AddTreatmentController', {
                $scope: scope,
                $stateParams: stateParams,
                $rootScope: rootScope,
                treatmentService: null,
                activeDrugOrders: [activeDrugOrder, scheduledOrder],
                contextChangeHandler: contextChangeHandler,
                clinicalAppConfigService: clinicalAppConfigService,
                ngDialog: ngDialog,
                appService: appService,
                appDescriptor: appDescriptor,
                locationService: locationService,
                drugService: drugService,
                treatmentConfig: treatmentConfig,
                orderSetService: orderSetService,
                $state: $state,
                cdssService: cdssService,
                diagnosisService: diagnosisService
            });
            scope.treatments = [];
            scope.orderSetTreatments = [];
            scope.newOrderSet = {};
            scope.getFilteredOrderSets('dumm');
        });
    };
    beforeEach(function () {
        initController();
    });

    describe("DosingUnitsFractions()", function () {
        it("should return true if mantissa available", function () {
            scope.doseFractions = [
                { "value": 0.50, "label": "½" },
                { "value": 0.33, "label": "⅓" },
                { "value": 0.25, "label": "¼" },
                { "value": 0.75, "label": "¾" }
            ];
            expect(scope.isDoseFractionsAvailable()).toBeTruthy();
        });

        it("should return false if mantissa not available", function () {
            scope.doseFractions = undefined;
            expect(scope.isDoseFractionsAvailable()).toBeFalsy();
        });
    });

    describe("verifyAdd()", function () {
        it("should continue normal flow when treatments can be added without any restrictions from patient weight and diagnosis", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            treatment.dosingRule = 'mg/kg';
            scope.calculateDose = jasmine.createSpy('calculateDose');
            expect(scope.verifyAdd(treatment)).toBe(true);
            // The dose is calculated by add(), so that every submit path is gated, not by verifyAdd.
            expect(scope.calculateDose).not.toHaveBeenCalled();
        });

        it("should return false when patient weight is not captured and user is trying to add treatments", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.treatment = treatment;
            scope.addTreatmentWithPatientWeight = {
                "duration": 604800,
                conceptNames: ["Weight"]
            };
            scope.obs = [];
            const response = scope.verifyAdd(treatment);
            expect(response).toBeFalsy();
        });

        it("should return false when patient diagnosis is not captured and user is trying to add treatments", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.treatment = treatment;
            scope.addTreatmentWithDiagnosis = {
                order: "PRIMARY"
            };
            scope.confirmedDiagnoses = [];
            const response = scope.verifyAdd(treatment);
            expect(response).toBe(false);
        });
    });

    describe("add()", function () {
        beforeEach(function () {
            scope.treatments = [];
        });

        it("should not add treatment object to list of treatments if diagnosis is not captured", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.treatment = treatment;
            scope.addTreatmentWithDiagnosis = {
                order: "PRIMARY"
            };
            scope.confirmedDiagnoses = [];
            scope.add();
            expect(scope.treatments.length).toBe(0);
        });

        it("should add treatment object to list of treatments if primary diagnosis is captured", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.treatment = treatment;
            scope.addTreatmentWithDiagnosis = {
                "duration": 604800
            };
            scope.confirmedDiagnoses = [{diagnosisName: "test diagnosis", id: 1, order: "PRIMARY"}];
            scope.add();
            expect(scope.treatments.length).toBe(1);
        });

        it("should not add treatment object to list of treatments if no patient weight is captured", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.treatment = treatment;
            scope.addTreatmentWithPatientWeight = {
                "duration": 604800,
                conceptNames: ["Weight"]
            };
            scope.obs = [];
            scope.add();
            expect(scope.treatments.length).toBe(0);
        });

        it("should add treatment object to list of treatments if patient weight is captured in given timeframe", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.treatment = treatment;
            scope.addTreatmentWithPatientWeight = {
                "duration": 604800,
                "conceptNames": ["Weight"]
            };
            scope.currentEpoch = 1900000;
            scope.obs = [{observationDateTime: 1890000}];
            scope.add();
            expect(scope.treatments.length).toBe(1);
        });

        it("adds treatment object to list of treatments if newOrderSet flag is false", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            treatment.isNewOrderSet = false;
            scope.treatment = treatment;
            scope.add();
            expect(scope.orderSetTreatments.length).toBe(0);
            expect(scope.treatments.length).toBe(1);
            expect(scope.treatments[0]).toBe(treatment);
        });

        it("adds treatment object to list of treatments if newOrderSet flag is true", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            treatment.isNewOrderSet = true;
            scope.treatment = treatment;
            scope.add();
            expect(scope.treatments.length).toBe(0);
            expect(scope.orderSetTreatments.length).toBe(1);
            expect(scope.orderSetTreatments[0]).toBe(treatment);
        });

        it("should not set effective stop date when duration is not specified", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            treatment.effectiveStopDate = null;
            treatment.durationInDays = null;
            scope.treatment = treatment;
            scope.add();
            expect(scope.treatments.length).toBe(1);
            expect(scope.treatments[0].effectiveStopDate).toBe(null);
        });

        it("should set effective stop date when duration is specified", function () {
            var treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            treatment.effectiveStopDate = null;
            treatment.durationInDays = 2;
            treatment.effectiveStartDate = '2015-01-15';
            scope.treatment = treatment;
            scope.add();
            expect(scope.treatments.length).toBe(1);
            expect(scope.treatments[0].effectiveStopDate).toEqual(moment("2015-01-17").toDate());
        });

        it("should empty treatment", function () {
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.add();
            expect(scope.treatment.drug).toBeFalsy();
        });

        it("clears existing treatment object", function () {
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.add();
            expect(scope.treatment.drug).toBeFalsy();
        });

        it("should set auto focus on drug name", function () {
            scope.treatments = [];
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: true } });
            scope.add();
            expect(scope.startNewDrugEntry).toBeTruthy();
        });

        it("should not allow to add new order if there is already existing order", function () {
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "abc" },
                effectiveStartDate: "2011-11-26",
                durationInDays: 2
            });
            scope.consultation.activeAndScheduledDrugOrders = [Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "abc" },
                effectiveStartDate: "2011-11-26",
                durationInDays: 2,
                effectiveStopDate: "2011-11-28",
                uuid: "abcdef"
            })];
            expect(scope.treatments.length).toEqual(0);
            scope.add();
            expect(scope.treatments.length).toEqual(0);
            expect(ngDialog.open).toHaveBeenCalled();
        });

        it("should allow to add new drug order if new order is scheduled to start on same day as stop date of already existing order", function () {
            scope.consultation.activeAndScheduledDrugOrders = [Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-04"),
                durationInDays: 2,
                uuid: "abcdef"
            })];
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "abc", uuid: "123" },
                effectiveStartDate: DateUtil.parse("2014-12-04"),
                effectiveStopDate: DateUtil.parse("2014-12-06"),
                durationInDays: 2
            });
            expect(scope.treatments.length).toEqual(0);

            scope.add();
            expect(scope.treatments.length).toEqual(1);
            expect(scope.treatments[0].effectiveStartDate.getTime() == DateUtil.addSeconds("2014-12-04", 1).getTime()).toBeTruthy();
        });

        it("should allow to add new drug order if new order is scheduled to end on same day as start date of already existing order", function () {
            scope.consultation.activeAndScheduledDrugOrders = [Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-04"),
                durationInDays: 2,
                uuid: "abcdef"
            })];
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "abc", uuid: "123" },
                effectiveStartDate: DateUtil.parse("2014-11-30"),
                effectiveStopDate: DateUtil.parse("2014-12-02"),
                durationInDays: 2
            });
            expect(scope.treatments.length).toEqual(0);

            scope.add();
            expect(scope.treatments.length).toEqual(1);
            expect(scope.treatments[0].effectiveStopDate.getTime() == DateUtil.subtractSeconds("2014-12-02", 1).getTime()).toBeTruthy();
        });

        it("should allow to add new drug order if new order is scheduled to end on same day as start date of unsaved order", function () {
            scope.treatments = [Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-04"),
                durationInDays: 2
            })];
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "abc", uuid: "123" },
                effectiveStartDate: DateUtil.parse("2014-11-30"),
                effectiveStopDate: DateUtil.parse("2014-12-02"),
                durationInDays: 2
            });
            expect(scope.treatments.length).toEqual(1);

            scope.add();
            expect(scope.treatments.length).toEqual(2);
            var drugOrderToBeSaved = scope.treatments.filter(function (treatment) {
                return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-11-30")
            })[0];
            expect(DateUtil.isSameDateTime(drugOrderToBeSaved.effectiveStopDate, DateUtil.subtractSeconds("2014-12-02", 1))).toBeTruthy();
        });

        it("should replace a drug order being edited in the same index it was originally in", function () {
            scope.treatments = [
                Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    }
                }),
                Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "def",
                        uuid: "1234"
                    }
                }),
                Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "ghi",
                        uuid: "12345"
                    }
                })
            ];
            scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "abc", uuid: "123" },
                isBeingEdited: true
            });
            expect(scope.treatments.length).toEqual(3);

            scope.add();
            expect(scope.treatments.length).toEqual(3);
            expect(scope.treatments[0].drug.name).toEqual("abc");
            expect(scope.treatments[1].drug.name).toEqual("def");
            expect(scope.treatments[2].drug.name).toEqual("ghi");
        });


        describe("create FHIR bundle", function () {
            var data = {
                conditions: [],
                diagnosis: [
                    {
                        codedAnswer: {
                            name: 'Disease X',
                            uuid: '235856003',
                            conceptSystem: 'http://snomed.info/sct'
                        },
                        certainty: 'CONFIRMED',
                        conceptName: 'Disease X'
                    }
                ],
                medications: [
                    {
                        drugNameDisplay: 'Medication A 10 mg (Tablet)',
                        drug: {
                            name: 'Medication A 10 mg',
                            uuid: 'ea21e269-0129-42ec-b769-346d7085157c',
                            drugReferenceMaps: [
                                {
                                    display: 'Medication A 10 mg - SAME-AS',
                                    uuid: 'a8c89f08-5eb0-428f-b934-201fabe8221b',
                                    drug: {
                                        uuid: 'ea21e269-0129-42ec-b769-346d7085157c',
                                        display: 'Medication A 10 mg'
                                    },
                                    conceptReferenceTerm: {
                                        uuid: '041bbed8-8319-445a-baa8-ef994898edd9',
                                        display: 'SNOMED: 108600003'
                                    },
                                    conceptMapType: {
                                        uuid: '35543629-7d8c-11e1-909d-c80aa9edcf4e',
                                        display: 'SAME-AS'
                                    }
                                }
                            ]
                        }
                    }
                ]
            };
        });

        describe("add free text drug order()", function () {
            it("should save as a free text drug order on click of accept button", function () {
                var treatment = { drugNameDisplay: "Some New Drug", drug: { name: "CodedDrug" } };
                scope.treatment = treatment;
                scope.onAccept();
                expect(scope.treatment.selectedItem).toBeFalsy();
                expect(scope.treatment.drug).toBeUndefined();
                expect(scope.treatment.isNonCodedDrug).toBe(true);
                expect(scope.treatment.drugNonCoded).toBe(treatment.drugNameDisplay);
            });

            it("should save as a coded-drug after the entered free text drug is edited to coded", function () {
                var treatment = { drugNameDisplay: "Some New Drug", drug: { name: "CodedDrug" } };
                scope.treatment = treatment;
                treatment.changeDrug = jasmine.createSpy(treatment, 'changeDrug');
                scope.consultation = {
                    patient: {
                        uuid: 'a751f0da-39ab-45a3-db52-21706f5ed201'
                    },
                    conditions: [],
                    newlyAddedDiagnoses: []
                };

                scope.onSelect({
                    drug: {
                        name: "CodedDrug",
                        uuid: "CodedDrugUuid",
                        dosageForm: {
                            display: "Once"
                        }
                    }
                });

                scope.onChange();
                expect(treatment.changeDrug).toHaveBeenCalledWith({
                    name: "CodedDrug",
                    form: "Once",
                    uuid: "CodedDrugUuid",
                    drugReferenceMaps: undefined
                });

                expect(scope.treatment.selectedItem).toBeUndefined();
                expect(scope.treatment.isNonCodedDrug).toBeFalsy();
            });

            it("should remove the added coded-drug on changing the drug name", function () {
                scope.treatment = { drugNameDisplay: "Some New Drug", drug: { name: "CodedDrug" } };

                scope.onChange();

                expect(scope.treatment).toEqual({
                    drugNameDisplay: "Some New Drug"
                });
            });

            it("should enable accept button on editing an accepted drug", function () {
                var treatment = { drugNameDisplay: "Some Coded Drug", drug: { name: "CodedDrug" } };
                scope.treatment = treatment;
                treatment.changeDrug = jasmine.createSpy(treatment, 'changeDrug');

                scope.treatment.drugNameDisplay = "Some NonCoded Drug";
                scope.onChange();

                scope.onAccept();
                expect(scope.treatment.isNonCodedDrug).toBeTruthy();

                scope.treatment.drugNameDisplay = "Some another NonCoded Drug";
                scope.onChange();

                scope.onAccept();
                expect(scope.treatment.isNonCodedDrug).toBeFalsy();
            });
        });

        describe("cdss alerts", function () {
            var alerts = [
                {
                    uuid: 'some-uuid',
                    indicator: 'critical',
                    summary: 'Contraindication: Some Coded Drug is contraindicated with Some condition',
                    detail: 'Some Coded Drug is contraindicated with Some condition'
                }
            ];

            beforeEach(function () {
                scope.cdssAlerts = alerts;
                scope.newAlerts = alerts;
            });

            it("should close alert on clicking close button", function () {
                scope.closeAlert(0);
                expect(scope.newAlerts.length).toBe(0);
            });

            it("should toggle alert details on clicking toggle button", function () {
                scope.toggleAlertDetails(0);
                expect(scope.newAlerts[0].showDetails).toBeTruthy();
                scope.toggleAlertDetails(0);
                expect(scope.newAlerts[0].showDetails).toBeFalsy();
            });

            it("should dismiss critical alert on submitting an audit", function () {
                scope.patient = {uuid: 'some-user-uuid'};
                scope.treatment = {audit: "some-audit"};
                scope.submitAudit(0).then(function () {
                    expect(scope.newAlerts.length).toBe(0);
                });
            });
        });

        describe("isEffectiveStartDateSameAsToday", function () {
            var originalDateUtilNow = DateUtil.now;
            var today = new Date("December 17, 2007 03:24:00");
            beforeEach(function () {
                DateUtil.now = function () {
                    return new Date(today);
                };
            });
            afterEach(function () {
                DateUtil.now = originalDateUtilNow;
            });
            it("should change the effectiveStartDate to null when it is today", function () {
                scope.treatments = [];
                scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    encounterDate: today,
                    effectiveStartDate: today
                });

                scope.add();
                expect(scope.treatments.length).toBe(1);
                expect(scope.treatments[0].scheduledDate).toBeNull();
            });

            it("should not change the effectiveStartDate when it is not today", function () {
                scope.treatments = [];
                var fiveDaysBack = new Date("December 12, 2007 02:24:00");
                scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    encounterDate: fiveDaysBack,
                    effectiveStartDate: fiveDaysBack
                });

                scope.add();
                expect(scope.treatments.length).toBe(1);
                expect(scope.treatments[0].scheduledDate).toEqual(fiveDaysBack);
            });

            it("should not change the effectiveStartDate when it is not today on retro", function () {
                scope.treatments = [];
                var fiveDaysBack = new Date("December 12, 2007 02:24:00");
                var fourDaysBack = new Date("December 13, 2007 02:24:00");
                scope.treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    encounterDate: fiveDaysBack,
                    effectiveStartDate: fourDaysBack
                });

                scope.add();
                expect(scope.treatments.length).toBe(1);
                expect(scope.treatments[0].scheduledDate).toEqual(fourDaysBack);
            });
        });
    });
    describe("Detect Overlapping orders amongst new orders on Save", function () {

        describe("should allow potentially overlapping order whose dates can be set and be resolved", function () {

            var encounterDate = DateUtil.parse("2014-12-02");

            beforeEach(function () {
                scope.treatments = [];
            })

            it("new drug orders for dates 2-4 and 5-6 and 4-5 in this order", function () {
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-02"),
                        effectiveStopDate: DateUtil.parse("2014-12-04"),
                        durationInDays: 2
                    },
                    encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-05"),
                        effectiveStopDate: DateUtil.parse("2014-12-06"),
                        durationInDays: 1
                    },
                    encounterDate);
                var dec4_dec5order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-04"),
                        effectiveStopDate: DateUtil.parse("2014-12-05"),
                        durationInDays: 1
                    },
                    encounterDate);

                scope.treatment = dec2_dec4order;
                expect(scope.treatments.length).toEqual(0);
                scope.add();

                expect(scope.treatment).not.toEqual(dec2_dec4order);
                expect(scope.treatments.length).toEqual(1);
                var dec2_dec4orderAfterSave = scope.treatments[0];
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-02"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(dec2_dec4orderAfterSave.scheduledDate).toEqual(dec2_dec4orderAfterSave.effectiveStartDate);
                expect(dec2_dec4orderAfterSave.autoExpireDate).toBeUndefined();

                scope.treatment = dec5_dec6order;
                scope.add();

                expect(scope.treatment).not.toEqual(dec5_dec6order);
                expect(scope.treatments.length).toEqual(2);
                var dec5_dec6orderAfterSave = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-05")
                })[0];

                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-06"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.scheduledDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(dec5_dec6orderAfterSave.autoExpireDate).toBeUndefined();

                scope.treatment = dec4_dec5order;
                scope.add();

                expect(scope.treatment).not.toEqual(dec4_dec5order);
                expect(scope.treatments.length).toEqual(3);
                var dec4_dec5orderAfterSave = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-04")
                })[0];

                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.effectiveStopDate, DateUtil.subtractSeconds("2014-12-05", 1))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.scheduledDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(dec4_dec5orderAfterSave.autoExpireDate).toBeUndefined();
            });

            it("new drug orders for dates 2-4 and 4-5 and 5-6 in this order", function () {
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-02"),
                        effectiveStopDate: DateUtil.parse("2014-12-04"),
                        durationInDays: 2
                    },
                    encounterDate);
                var dec4_dec5order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-04"),
                        effectiveStopDate: DateUtil.parse("2014-12-05"),
                        durationInDays: 1
                    },
                    encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-05"),
                        effectiveStopDate: DateUtil.parse("2014-12-06"),
                        durationInDays: 1
                    },
                    encounterDate);

                scope.treatment = dec2_dec4order;
                expect(scope.treatments.length).toEqual(0);
                scope.add();

                expect(scope.treatment).not.toEqual(dec2_dec4order);
                expect(scope.treatments.length).toEqual(1);
                var dec2_dec4orderAfterSave = scope.treatments[0];
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-02"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(dec2_dec4orderAfterSave.scheduledDate).toEqual(dec2_dec4orderAfterSave.effectiveStartDate);
                expect(dec2_dec4orderAfterSave.autoExpireDate).toBeUndefined();

                scope.treatment = dec4_dec5order;
                scope.add();

                expect(scope.treatment).not.toEqual(dec4_dec5order);
                expect(scope.treatments.length).toEqual(2);
                var dec4_dec5orderAfterSave = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-04")
                })[0];

                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.scheduledDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(dec4_dec5orderAfterSave.autoExpireDate).toBeUndefined();

                scope.treatment = dec5_dec6order;
                scope.add();

                expect(scope.treatment).not.toEqual(dec5_dec6order);
                expect(scope.treatments.length).toEqual(3);
                var dec5_dec6orderAfterSave = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-05")
                })[0];

                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-06"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.scheduledDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(dec5_dec6orderAfterSave.autoExpireDate).toBeUndefined();
            });

            it("new scheduled drug orders for dates 2-4 and 5-6 and 4-5 in this order with past encounter date", function () {
                var newEncounterDate = DateUtil.parse("2014-11-02");
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-02"),
                        effectiveStopDate: DateUtil.parse("2014-12-04"),
                        durationInDays: 2
                    },
                    newEncounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-05"),
                        effectiveStopDate: DateUtil.parse("2014-12-06"),
                        durationInDays: 1
                    },
                    newEncounterDate);
                var dec4_dec5order = Bahmni.Tests.drugOrderViewModelMother.buildWith({},
                    {
                        drug: { name: "abc", uuid: "123" },
                        effectiveStartDate: DateUtil.parse("2014-12-04"),
                        effectiveStopDate: DateUtil.parse("2014-12-05"),
                        durationInDays: 1
                    },
                    newEncounterDate);

                scope.treatment = dec2_dec4order;
                expect(scope.treatments.length).toEqual(0);
                scope.add();

                expect(scope.treatment).not.toEqual(dec2_dec4order);
                expect(scope.treatments.length).toEqual(1);
                var dec2_dec4orderAfterSave = scope.treatments[0];
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-02"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec2_dec4orderAfterSave.scheduledDate, DateUtil.parse("2014-12-02"))).toBeTruthy();
                expect(dec2_dec4orderAfterSave.autoExpireDate).toBeUndefined();

                scope.treatment = dec5_dec6order;
                scope.add();

                expect(scope.treatment).not.toEqual(dec5_dec6order);
                expect(scope.treatments.length).toEqual(2);
                var dec5_dec6orderAfterSave = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-05")
                })[0];

                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.effectiveStopDate, DateUtil.parse("2014-12-06"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec5_dec6orderAfterSave.scheduledDate, DateUtil.parse("2014-12-05"))).toBeTruthy();
                expect(dec5_dec6orderAfterSave.autoExpireDate).toBeUndefined();

                scope.treatment = dec4_dec5order;
                scope.add();

                expect(scope.treatment).not.toEqual(dec4_dec5order);
                expect(scope.treatments.length).toEqual(3);
                var dec4_dec5orderAfterSave = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-04")
                })[0];

                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.effectiveStartDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.effectiveStopDate, DateUtil.subtractSeconds("2014-12-05", 1))).toBeTruthy();
                expect(DateUtil.isSameDateTime(dec4_dec5orderAfterSave.scheduledDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(dec4_dec5orderAfterSave.autoExpireDate).toBeUndefined();
            });

        });

        describe("should allow potentially overlapping order whose dates can be set and be resolved", function () {
            var encounterDate = DateUtil.parse("2014-12-02");

            beforeEach(function () {
                scope.treatments = [];
            })

            it("existing drug orders for dates 2-3 and 3-4 and revised drug order for 2-3", function () {
                var dec2_dec3order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02 10:00:00"),
                    effectiveStopDate: DateUtil.parse("2014-12-03 09:59:59"),
                    encounterDate: encounterDate,
                    durationInDays: 1,
                    duration: 1,
                    uuid: 'some-uuid'
                }, encounterDate);
                var dec3_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-03 10:00:00"),
                    encounterDate: encounterDate,
                    effectiveStopDate: DateUtil.parse("2014-12-04 09:59:59"),
                    durationInDays: 1
                }, encounterDate);
                scope.consultation.activeAndScheduledDrugOrders = [dec2_dec3order, dec3_dec4order];

                expect(scope.treatments.length).toEqual(0);

                scope.revise(dec2_dec3order, scope.consultation.activeAndScheduledDrugOrders);
                expect(dec2_dec3order.isBeingEdited).toBeTruthy();
                dec2_dec3order.effectiveStartDate = DateUtil.parse("2014-12-02 11:00:00");
                scope.add();

                expect(scope.treatments.length).toEqual(1);

                expect(DateUtil.isSameDateTime(scope.treatments[0].autoExpireDate, DateUtil.subtractSeconds("2014-12-03 10:00:00", 1))).toBeTruthy();
            });

            it("existing drug orders 4-5 and new drug order 2-4(starting today)", function () {
                var dec4_dec5order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-04 00:00:00"),
                    effectiveStopDate: DateUtil.parse("2014-12-04 23:59:59"),
                    durationInDays: 1,
                    uuid: 123
                }, encounterDate);

                scope.consultation.activeAndScheduledDrugOrders = [dec4_dec5order];

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: encounterDate,
                    encounterDate: encounterDate,
                    durationInDays: 2
                }, encounterDate);
                scope.treatment = dec2_dec4order;
                scope.add();
                expect(scope.treatments.length).toEqual(1);
                expect(DateUtil.isSameDateTime(dec2_dec4order.autoExpireDate, DateUtil.subtractSeconds("2014-12-04 00:00:00", 1))).toBeTruthy();

            })
        });

        describe("should not allow overlapping order", function () {
            var encounterDate = DateUtil.parse("2014-12-02");

            beforeEach(function () {
                scope.treatments = []
            })

            it("new orders for dates 2-4 and 3-6", function () {

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                scope.treatment = dec2_dec4order;
                scope.add();
                expect(scope.treatments.length).toEqual(1);

                var dec3_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-03"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatment = dec3_dec6order;
                scope.add();

                expect(scope.treatments.length).toEqual(1);
                expect(ngDialog.open).toHaveBeenCalledWith({
                    template: 'consultation/views/treatmentSections/conflictingDrugOrderModal.html',
                    scope: scope
                });
            });

            it("new orders for dates 2-4 and 5-6 and 4-6", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);

                scope.treatment = dec2_dec4order;
                scope.add();
                expect(scope.treatments.length).toEqual(1);

                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);

                scope.treatment = dec5_dec6order;
                scope.add();
                expect(scope.treatments.length).toEqual(2);

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-04"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 2
                }, encounterDate);

                scope.treatment = overlappingOrder;
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("new orders for 2-4 and 5-6 and 3-4", function () {
                var encounterDate = DateUtil.parse("2014-12-02");
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);

                scope.treatment = dec2_dec4order;
                scope.add();
                expect(scope.treatments.length).toEqual(1);

                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);

                scope.treatment = dec5_dec6order;
                scope.add();
                expect(scope.treatments.length).toEqual(2);

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-03"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 1
                });
                scope.treatment = overlappingOrder;
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("new orders for dates 2-4 and 5-6 and 5-6", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);

                scope.treatment = dec2_dec4order;
                scope.add();
                expect(scope.treatments.length).toEqual(1);

                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);

                scope.treatment = dec5_dec6order;
                scope.add();
                expect(scope.treatments.length).toEqual(2);


                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatment = overlappingOrder;
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("new orders for dates 2-4 and 5-6 and 2-4", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);

                scope.treatment = dec2_dec4order;
                scope.add();
                expect(scope.treatments.length).toEqual(1);

                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);

                scope.treatment = dec5_dec6order;
                scope.add();
                expect(scope.treatments.length).toEqual(2);

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 1
                }, encounterDate);

                scope.treatment = overlappingOrder;
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });
        });
    });

    describe("Detect Overlapping orders with existing Orders on Save", function () {

        describe("should allow potentially overlapping order whose dates can be set and be resolved", function () {
            var encounterDate = DateUtil.parse("2014-12-02");

            it("existing drug orders for dates 2-4 and 5-6 and new drug order for 4-5", function () {
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatments = [dec2_dec4order, dec5_dec6order];

                var nonOverlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-04"),
                    effectiveStopDate: DateUtil.parse("2014-12-05"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatment = nonOverlappingOrder;

                expect(scope.treatments.length).toEqual(2);
                scope.add();
                expect(scope.treatments.length).toEqual(3);
                var drugOrderToBeSaved = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-04")
                })[0];

                expect(DateUtil.isSameDateTime(drugOrderToBeSaved.effectiveStartDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(drugOrderToBeSaved.effectiveStopDate, DateUtil.subtractSeconds("2014-12-05", 1))).toBeTruthy();
                expect(DateUtil.isSameDateTime(drugOrderToBeSaved.scheduledDate, DateUtil.parse("2014-12-04"))).toBeTruthy();
                expect(drugOrderToBeSaved.autoExpireDate).toBeUndefined();
            });

            it("existing drug orders for dates 2-4 and 5-6 and new drug order for 6-7", function () {
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatments = [dec2_dec4order, dec5_dec6order];

                var nonOverlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-06"),
                    effectiveStopDate: DateUtil.parse("2014-12-07"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatment = nonOverlappingOrder;

                expect(scope.treatments.length).toEqual(2);
                scope.add();
                expect(scope.treatments.length).toEqual(3);
                var drugOrderToBeSaved = scope.treatments.filter(function (treatment) {
                    return DateUtil.isSameDate(treatment.effectiveStartDate, "2014-12-06")
                })[0];
                expect(DateUtil.isSameDateTime(drugOrderToBeSaved.effectiveStartDate, DateUtil.parse("2014-12-06"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(drugOrderToBeSaved.effectiveStopDate, DateUtil.parse("2014-12-07"))).toBeTruthy();
                expect(DateUtil.isSameDateTime(drugOrderToBeSaved.scheduledDate, DateUtil.parse("2014-12-06"))).toBeTruthy();
                expect(drugOrderToBeSaved.autoExpireDate).toBeUndefined();
            });
        });


        describe("should not allow overlapping order", function () {

            it("should not allow conflicting orders for dates 2-4 and new drug order for 3-6", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                scope.treatments = [dec2_dec4order];

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-03"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);

                scope.treatment = overlappingOrder;
                expect(scope.treatments.length).toEqual(1);
                scope.add();
                expect(scope.treatments.length).toEqual(1);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("should not allow conflicting orders for dates 2-4 and 5-6 and new drug order for 4-6", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatments = [dec2_dec4order, dec5_dec6order];

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-04"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 2
                }, encounterDate);
                scope.treatment = overlappingOrder;
                expect(scope.treatments.length).toEqual(2);
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("should not allow conflicting orders for dates 2-4 and 5-6 and new drug order for 3-4", function () {
                var encounterDate = DateUtil.parse("2014-12-02");
                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatments = [dec2_dec4order, dec5_dec6order];

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-03"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 1
                });
                scope.treatment = overlappingOrder;
                expect(scope.treatments.length).toEqual(2);
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("should not allow conflicting orders for dates 2-4 and 5-6 and new drug order for 5-6", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2
                }, encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatments = [dec2_dec4order, dec5_dec6order];

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatment = overlappingOrder;
                expect(scope.treatments.length).toEqual(2);
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });

            it("should not allow conflicting orders for dates 2-4 and 5-6 and new drug order for 2-4", function () {
                var encounterDate = DateUtil.parse("2014-12-02");

                var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 2,
                    concept: {
                        name: "abc",
                        shortName: "abc"
                    },
                }, encounterDate);
                var dec5_dec6order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-05"),
                    effectiveStopDate: DateUtil.parse("2014-12-06"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatments = [dec2_dec4order, dec5_dec6order];

                var overlappingOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                    drug: {
                        name: "abc",
                        uuid: "123"
                    },
                    effectiveStartDate: DateUtil.parse("2014-12-02"),
                    effectiveStopDate: DateUtil.parse("2014-12-04"),
                    durationInDays: 1
                }, encounterDate);
                scope.treatment = overlappingOrder;
                expect(scope.treatments.length).toEqual(2);
                scope.add();
                expect(scope.treatments.length).toEqual(2);
                expect(ngDialog.open).toHaveBeenCalled();
            });
        });
    });

    describe("Refill All excludes variable-dose orders", function () {
        beforeEach(function () {
            scope.treatments = [];
        });

        it("should refill a regular drug order when it has an effectiveStopDate", function () {
            var refillCalled = false;
            var regularOrder = {
                effectiveStopDate: new Date('2026-06-01'),
                isVariableDoseOrder: false,
                concept: null,
                isNonCodedDrug: false,
                refill: function () {
                    refillCalled = true;
                    return { drug: { name: 'Aspirin' } };
                }
            };
            rootScope.$broadcast("event:refillDrugOrders", [regularOrder]);
            expect(refillCalled).toBe(true);
            expect(scope.treatments.length).toBe(1);
        });

        it("should NOT refill a variable-dose order even when it has an effectiveStopDate", function () {
            var refillCalled = false;
            var variableDoseOrder = {
                effectiveStopDate: new Date('2026-06-01'),
                isVariableDoseOrder: true,
                concept: null,
                isNonCodedDrug: false,
                refill: function () {
                    refillCalled = true;
                    return { drug: { name: 'Prednisolone' } };
                }
            };
            rootScope.$broadcast("event:refillDrugOrders", [variableDoseOrder]);
            expect(refillCalled).toBe(false);
            expect(scope.treatments.length).toBe(0);
        });

        it("should refill regular orders but skip variable-dose orders in a mixed list", function () {
            var refillCount = 0;
            var regularOrder = {
                effectiveStopDate: new Date('2026-06-01'),
                isVariableDoseOrder: false,
                concept: null,
                isNonCodedDrug: false,
                refill: function () { refillCount++; return { drug: { name: 'Aspirin' } }; }
            };
            var variableDoseOrder = {
                effectiveStopDate: new Date('2026-06-01'),
                isVariableDoseOrder: true,
                concept: null,
                isNonCodedDrug: false,
                refill: function () { refillCount++; return { drug: { name: 'Prednisolone' } }; }
            };
            rootScope.$broadcast("event:refillDrugOrders", [regularOrder, variableDoseOrder]);
            expect(refillCount).toBe(1);
            expect(scope.treatments.length).toBe(1);
        });
    });

    describe("VDP conflict detection when adding a regular drug order", function () {
        var encounterDate;
        beforeEach(function () {
            scope.treatments = [];
            encounterDate = DateUtil.parse("2026-01-10");
        });

        // buildWith defaults drug.form to "Tablet", so getDisplayName() returns "abc (Tablet)".
        // VDP proxy uses vdp.drugName directly, so drugName must match getDisplayName() output.
        it("should show conflict modal when adding a regular drug order for the same drug as an unsaved VDP", function () {
            scope.consultation.variableDoseTreatments = [{
                drugName: 'abc (Tablet)',
                startDate: DateUtil.parse("2026-01-10"),
                totalDays: 7
            }];

            var newOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: 'abc', uuid: '123' },
                effectiveStartDate: DateUtil.parse("2026-01-12"),
                effectiveStopDate: DateUtil.parse("2026-01-15"),
                durationInDays: 3
            }, encounterDate);

            scope.treatment = newOrder;
            scope.add();

            expect(ngDialog.open).toHaveBeenCalled();
            expect(scope.treatments.length).toEqual(0);
        });

        it("should allow adding a regular drug order when the VDP does not overlap", function () {
            scope.consultation.variableDoseTreatments = [{
                drugName: 'abc (Tablet)',
                startDate: DateUtil.parse("2026-01-01"),
                totalDays: 5
            }];

            var newOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: 'abc', uuid: '123' },
                effectiveStartDate: DateUtil.parse("2026-01-20"),
                effectiveStopDate: DateUtil.parse("2026-01-25"),
                durationInDays: 5
            }, encounterDate);

            scope.treatment = newOrder;
            scope.add();

            expect(ngDialog.open).not.toHaveBeenCalled();
            expect(scope.treatments.length).toEqual(1);
        });

        it("should not conflict when drugs are different", function () {
            scope.consultation.variableDoseTreatments = [{
                drugName: 'differentDrug (Tablet)',
                startDate: DateUtil.parse("2026-01-10"),
                totalDays: 7
            }];

            var newOrder = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: 'abc', uuid: '123' },
                effectiveStartDate: DateUtil.parse("2026-01-12"),
                effectiveStopDate: DateUtil.parse("2026-01-15"),
                durationInDays: 3
            }, encounterDate);

            scope.treatment = newOrder;
            scope.add();

            expect(ngDialog.open).not.toHaveBeenCalled();
            expect(scope.treatments.length).toEqual(1);
        });
    });

    describe("After selection from ng-dialog", function () {

        beforeEach(function () {
            scope.treatments = [];
        })
        it("should edit the drug order if conflicting order is unsaved when revise is selected", function () {
            var encounterDate = DateUtil.parse("2014-12-02");

            var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-04"),
                durationInDays: 2
            }, encounterDate);
            scope.treatment = dec2_dec4order;
            scope.add();
            expect(scope.treatments.length).toEqual(1);

            var new_dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-03"),
                durationInDays: 1
            }, encounterDate);
            scope.treatment = new_dec2_dec4order;
            scope.add();
            expect(scope.treatments.length).toEqual(1);
            expect(ngDialog.open).toHaveBeenCalled();

            scope.revise(dec2_dec4order, 0);
            expect(ngDialog.close).toHaveBeenCalled();
            expect(dec2_dec4order.isBeingEdited).toBeTruthy();
            expect(scope.treatment.isBeingEdited).toBeTruthy();
            expect(scope.treatments.length).toBe(1);

        });
        it("should edit the drug order if conflicting order is a saved order when revise is selected", function () {
            var encounterDate = DateUtil.parse("2014-12-02");

            var dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-04"),
                durationInDays: 2,
                uuid: "some-uuid"
            }, encounterDate);
            scope.consultation.activeAndScheduledDrugOrders = [dec2_dec4order];
            expect(scope.treatments.length).toEqual(0);


            var new_dec2_dec4order = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: {
                    name: "abc",
                    uuid: "123"
                },
                effectiveStartDate: DateUtil.parse("2014-12-02"),
                effectiveStopDate: DateUtil.parse("2014-12-03"),
                durationInDays: 1
            }, encounterDate);
            scope.treatment = new_dec2_dec4order;
            scope.add();
            expect(scope.treatments.length).toEqual(0);
            expect(scope.alreadyActiveSimilarOrder).toBe(dec2_dec4order);
            expect(ngDialog.open).toHaveBeenCalled();

            scope.revise(dec2_dec4order, 0);
            expect(ngDialog.close).toHaveBeenCalled();
            expect(dec2_dec4order.isBeingEdited).toBeTruthy();
            expect(scope.treatment.isBeingEdited).toBeTruthy();
            expect(scope.treatment.previousOrderUuid).toBe("some-uuid");
            scope.add();
            expect(scope.treatments.length).toEqual(1);

        });

    });


    describe("Save", function () {
        it("should check for any incomplete drug orders", function () {
            scope.treatment.drug = { name: "calpol" };
            expect(scope.incompleteDrugOrders()).toBeFalsy();

            scope.treatment = { drug: { name: "calpol" } };
            scope.addForm = { $invalid: true, $valid: false };

            expect(scope.incompleteDrugOrders()).toBeTruthy();

        });
        it("should check for any unadded drug orders", function () {
            scope.addForm = { $valid: true };
            expect(scope.unaddedDrugOrders()).toBeTruthy();
            scope.addForm = { $valid: false };
            expect(scope.unaddedDrugOrders()).toBeFalsy();
        });
    });

    describe("Clear Form", function () {
        var isSameAs = function (obj1, obj2) {
            for (var key in obj1) {
                if (key !== "_effectiveStartDate" && key !== "effectiveStartDate" && key !== "isEditAllowed" && typeof obj1[key] !== 'function') {
                    if (!_.isEqual(obj1[key], obj2[key])) {
                        return false;
                    }
                }
            }
            return true;
        };

        beforeEach(function () {
            scope.treatments = []
        });

        it("should do nothing if form is blank", function () {
            scope.treatment = newTreatment;
            scope.clearForm();
            expect(isSameAs(scope.treatment, newTreatment)).toBeTruthy();
            expect(scope.treatment.isEditAllowed).toBeFalsy();
        });

        it("should clear treatment object", function () {
            scope.treatment = { drug: { name: 'Calpol' } };
            scope.clearForm();
            expect(isSameAs(scope.treatment, newTreatment)).toBeTruthy();
            expect(scope.treatment.effectiveStartDate).toEqual(encounterDateTime);
            expect(scope.treatment.isEditAllowed).toBeFalsy();
        });

        it("should reset the treatment being edited", function () {
            scope.treatments = [editTreatment, newTreatment, newTreatment];
            rootScope.$broadcast("event:editDrugOrder", editTreatment, 0);
            scope.clearForm();
            expect(isSameAs(scope.treatment, newTreatment)).toBeTruthy();
            expect(scope.treatment.isEditAllowed).toBeFalsy();
            expect(scope.treatments[0].isBeingEdited).toBeFalsy();
            expect(scope.treatments[0].isDiscontinuedAllowed).toBeTruthy();
        });

        it("should set auto focus on drug name", function () {
            scope.clearForm();
            expect(scope.startNewDrugEntry).toBeTruthy();
        });

    });

    describe("Edit DrugOrder()", function () {
        it("should set editDrugEntryUniformFrequency to true on edit of uniform dosing type drug", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            drugOrder.frequencyType = Bahmni.Clinical.Constants.dosingTypes.uniform;
            scope.treatments = [drugOrder];
            rootScope.$broadcast("event:editDrugOrder", drugOrder, 0);
            expect(scope.editDrugEntryUniformFrequency).toBeTruthy();
        });

        it("should set editDrugEntryVariableFrequency to true on edit of variable dosing type drug", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            drugOrder.frequencyType = Bahmni.Clinical.Constants.dosingTypes.variable;
            scope.treatments = [drugOrder];
            rootScope.$broadcast("event:editDrugOrder", drugOrder, 0);
            expect(scope.editDrugEntryVariableFrequency).toBeTruthy();
        });
    });

    describe("Revise DrugOrder()", function () {
        it("should set editDrugEntryUniformFrequency to true on revise of uniform dosing type drug", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            drugOrder.frequencyType = Bahmni.Clinical.Constants.dosingTypes.uniform;
            scope.treatments = [];
            rootScope.$broadcast("event:reviseDrugOrder", drugOrder, []);
            expect(scope.editDrugEntryUniformFrequency).toBeTruthy();
        });

        it("should set editDrugEntryVariableFrequency to true on revise of variable dosing type drug", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            scope.treatments = [];
            drugOrder.frequencyType = Bahmni.Clinical.Constants.dosingTypes.variable;
            rootScope.$broadcast("event:reviseDrugOrder", drugOrder, []);
            expect(scope.editDrugEntryVariableFrequency).toBeTruthy();
        });
    });

    describe("Void DrugOrder", function () {
        it("should remove the drugOrder from activeAndScheduledDrugOrders", function () {
            var length = scope.consultation.activeAndScheduledDrugOrders.length;
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            scope.consultation.activeAndScheduledDrugOrders.push(drugOrder);
            rootScope.$broadcast("event:sectionUpdated", drugOrder);
            expect(scope.consultation.activeAndScheduledDrugOrders.length).toBe(length);
        });

        it("should remove the drug alerts from cdss state", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            scope.consultation.activeAndScheduledDrugOrders.push(drugOrder);
            rootScope.$broadcast("event:sectionUpdated", drugOrder);
            expect(cdssService.removeAlertsForDrug).toHaveBeenCalledWith(drugOrder.drug);
            expect(cdssService.getAlerts).not.toHaveBeenCalled();
        });
    });

    describe("cdss alert state on medication changes", function () {
        it("should remove alerts for a removed draft drug order", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            scope.treatments.push(drugOrder);
            rootScope.$broadcast("event:removeDrugOrder", 0);
            expect(cdssService.removeAlertsForDrug).toHaveBeenCalledWith(drugOrder.drug);
            expect(cdssService.getAlerts).not.toHaveBeenCalled();
        });

        it("should remove alerts when a drug order is discontinued", function () {
            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);
            expect(cdssService.removeAlertsForDrug).toHaveBeenCalledWith(drugOrder.drug);
            expect(cdssService.getAlerts).not.toHaveBeenCalled();
        });

        it("should restore alerts when a discontinuation is undone", function () {
            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            var removedAlerts = [cdssResponse[0]];
            cdssService.removeAlertsForDrug.and.returnValue(removedAlerts);
            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);
            rootScope.$broadcast("event:undoDiscontinueDrugOrder", drugOrder);
            expect(cdssService.restoreAlerts).toHaveBeenCalledWith(removedAlerts);
            expect(cdssService.getAlerts).not.toHaveBeenCalled();
        });
    });

    describe("saveTreatment()", function () {

        it("should not save the treatment if a discontinued drug order is added at the same time", function () {
            var drugOrder = Bahmni.Tests.drugOrderViewModelMother.build({}, []);
            drugOrder.durationUnit = { name: "Days" };
            drugOrder.route = { name: "Orally" };
            drugOrder.uniformDosingType.dose = "1";
            drugOrder.doseUnits = "Capsule";
            drugOrder.uniformDosingType.frequency = { name: "Once a day" };
            drugOrder.frequencyType = Bahmni.Clinical.Constants.dosingTypes.uniform;

            scope.addForm = {};
            scope.consultation.newlyAddedTreatments = [];
            scope.consultation.newlyAddedTreatments.push(drugOrder);


            var discontinuedDrug = drugOrder;
            discontinuedDrug.isMarkedForDiscontinue = true;

            scope.consultation.discontinuedDrugs = [];
            scope.consultation.discontinuedDrugs.push(discontinuedDrug);
            scope.treatments = [];
            scope.treatments.push(discontinuedDrug);

            var add = contextChangeHandler.add;
            var contextChangeFunction = add.calls.mostRecent().args[0];

            contextChangeFunction();

            expect(contextChangeFunction()["errorMessage"]).toBe(Bahmni.Clinical.Constants.errorMessages.discontinuingAndOrderingSameDrug);
        });

        it("should not fail for empty treatments", function () {
            scope.consultation.newlyAddedTreatments = undefined;
            scope.consultation.preSaveHandler.fire();
        });

        it('should save multiple tab drug orders for both order-set and new prescription sections', function () {
            var drugOrder1 = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            var drugOrder2 = Bahmni.Tests.drugOrderViewModelMother.build({}, []);

            var drugOrder1FromOrderSet = Bahmni.Clinical.DrugOrderViewModel.createFromContract(orderSets[0].orderSetMembers[0].orderTemplate);
            var drugOrder2FromOrderSet = Bahmni.Clinical.DrugOrderViewModel.createFromContract(orderSets[0].orderSetMembers[1].orderTemplate);

            scope.consultation.newlyAddedTabTreatments = {
                "tabOne": {
                    treatments: [drugOrder1],
                    orderSetTreatments: [drugOrder1FromOrderSet]
                },
                "tabTwo": {
                    treatments: [drugOrder2],
                    orderSetTreatments: [drugOrder2FromOrderSet]

                }
            };

            scope.consultation.newlyAddedTreatments = [];

            scope.consultation.preSaveHandler.fire();

            expect(scope.consultation.newlyAddedTreatments.length).toBe(4);
        });
    });

    describe("when discontinued", function () {
        it("should mark the drug order for discontinue", function () {

            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);

            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);

            expect(drugOrder.isMarkedForDiscontinue).toBe(true);
            expect(drugOrder.dateStopped).not.toBeNull();
        });

        it("should add the drugOrder to discontinueDrugs", function () {
            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);

            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);

            expect(scope.consultation.discontinuedDrugs[0]).toBe(drugOrder);
        });

        it("verify that the discontinued order is correctly created while saving", function () {
            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);

            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);
            scope.consultation.preSaveHandler.fire();

            expect(scope.consultation.removableDrugs.length).toEqual(1);
            var discontinuedDrugOrder = scope.consultation.removableDrugs[0];
            expect(discontinuedDrugOrder.action).toEqual(Bahmni.Clinical.Constants.orderActions.discontinue);
            expect(discontinuedDrugOrder.previousOrderUuid).toEqual(drugOrder.uuid);
            expect(discontinuedDrugOrder.uuid).toEqual(undefined);
            expect(discontinuedDrugOrder.scheduledDate).toEqual(drugOrder.dateStopped);
            expect(discontinuedDrugOrder.dateActivated).toEqual(null);
        });
    });

    describe("when undo removing", function () {
        it("should change the action to new", function () {
            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            drugOrder.orderReasonConcept = {
                name: 'Adverse event'
            };
            drugOrder.orderReasonText = 'AE ID';

            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);
            rootScope.$broadcast("event:undoDiscontinueDrugOrder", drugOrder);

            expect(drugOrder.isMarkedForDiscontinue).toBe(false);
            expect(drugOrder.orderReasonConcept).toBe(null);
            expect(drugOrder.orderReasonText).toBe(null);
            expect(drugOrder.dateStopped).toBe(null);
        });

        it("should remove the drugOrder from discontinuedDrugs and removeableDrugs", function () {
            var drugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);

            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder);
            expect(scope.consultation.discontinuedDrugs.length).toBe(1);
            rootScope.$broadcast("event:undoDiscontinueDrugOrder", drugOrder);

            expect(scope.consultation.discontinuedDrugs.length).toBe(0);
        });

        it("should remove the proper drugOrder from discontinuedDrugs", function () {
            var drugOrder1 = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            var drugOrder2 = Bahmni.Clinical.DrugOrderViewModel.createFromContract(scheduledOrder);

            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder1);
            rootScope.$broadcast("event:discontinueDrugOrder", drugOrder2);

            expect(scope.consultation.discontinuedDrugs.length).toBe(2);

            rootScope.$broadcast("event:undoDiscontinueDrugOrder", drugOrder2);

            expect(scope.consultation.discontinuedDrugs.length).toBe(1);
            expect(scope.consultation.discontinuedDrugs[0]).toBe(drugOrder1);
        })
    });

    describe("add orderset", function () {
        it("should add order set drugs to orderSetTreatments list in scope", function () {

            var orderSetDate = moment("2015-03-02").toDate();
            var stopDate = moment("2015-03-04").toDate();
            scope.newOrderSet.date = orderSetDate;
            scope.addOrderSet(orderSets[0]);

            scope.$apply();
            expect(scope.orderSetTreatments.length).toBe(2);
            var firstOrderSetTreatment = scope.orderSetTreatments[0];
            expect(firstOrderSetTreatment.isNewOrderSet).toBeTruthy();
            expect(firstOrderSetTreatment.orderSetUuid).toBe(orderSets[0].uuid);
            expect(firstOrderSetTreatment.effectiveStartDate).toEqual(orderSetDate);
            expect(firstOrderSetTreatment.effectiveStopDate).toEqual(stopDate);
            expect(firstOrderSetTreatment.dosingInstructionType).toEqual(Bahmni.Clinical.Constants.flexibleDosingInstructionsClass);
            expect(firstOrderSetTreatment.frequencyType).toEqual("uniform");
            expect(firstOrderSetTreatment.uniformDosingType.dose).toEqual(20);
            expect(firstOrderSetTreatment.durationUnit).toEqual("Day(s)");
            expect(firstOrderSetTreatment.additionalInstructions).toEqual("Additional Instructions");
            expect(firstOrderSetTreatment.quantity).toEqual(80);
            //expect(ngDialog.open).not.toHaveBeenCalled();
            expect(scope.isSearchDisabled).toBeTruthy();


        });

        it('should keep the template dose unit when the server does not return one', function () {
            orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: 20 }));
            scope.newOrderSet.date = moment("2015-03-02").toDate();

            scope.addOrderSet(orderSets[0]);
            scope.$apply();

            expect(scope.orderSetTreatments[0].uniformDosingType.dose).toEqual(20);
            expect(scope.orderSetTreatments[0].uniformDosingType.doseUnits).toEqual('Capsule(s)');
            expect(scope.orderSetTreatments[1].uniformDosingType.doseUnits).toEqual('Tablet(s)');
        });

        it('should reset include flag for all orderSetTreatments if any of them is conflicting with active or scheduled drug', function () {
            scope.newOrderSet.date = moment("2015-03-02").toDate();
            scope.consultation.activeAndScheduledDrugOrders = [Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "Paracetamol 500mg" },
                effectiveStartDate: "2015-03-01",
                durationInDays: 2,
                effectiveStopDate: "2015-03-05",
                uuid: "abcdef"
            })];

            scope.addOrderSet(orderSets[0]);

            scope.$apply();
            expect(scope.orderSetTreatments[0].include).toBeFalsy();
            expect(scope.orderSetTreatments[1].include).toBeFalsy();
            expect(ngDialog.open).toHaveBeenCalled();

        })
    });

    describe("remove orderset", function () {
        it('should empty orderSetTreatments when orderset is removed', function () {
            scope.addOrderSet(orderSets[0]);

            scope.$apply();
            expect(scope.orderSetTreatments.length).toBe(2);
            expect(scope.newOrderSet.uuid).toBe(orderSets[0].uuid);

            scope.removeOrderSet();

            expect(scope.orderSetTreatments.length).toBe(0);
            expect(scope.newOrderSet).toEqual({});
            expect(scope.isSearchDisabled).toBeFalsy();
        })
    });

    describe('include orderSetMember checkbox', function () {
        it("should include orderSetMember to save list only if it is not conflicting with active/scheduled drugs", function () {
            scope.consultation.activeAndScheduledDrugOrders = [Bahmni.Tests.drugOrderViewModelMother.buildWith({}, {
                drug: { name: "Paracetamol 500mg" },
                effectiveStartDate: "2015-03-01",
                durationInDays: 2,
                effectiveStopDate: "2015-03-05",
                uuid: "abcdef"
            })];

            var drugOrderResponse = orderSets[0].orderSetMembers[0].orderTemplate;
            var orderSetDrugOrder = Bahmni.Clinical.DrugOrderViewModel.createFromContract(drugOrderResponse);
            orderSetDrugOrder.effectiveStartDate = moment("2015-03-01");
            orderSetDrugOrder.concept.shortName = "";
            orderSetDrugOrder.include = true;

            rootScope.$broadcast("event:includeOrderSetDrugOrder", orderSetDrugOrder);

            expect(orderSetDrugOrder.include).toBeFalsy();
            expect(ngDialog.open).toHaveBeenCalled();
        });
    });

    describe('isRuleMode', function() {
        it('should return true if dosingRule is defined', function() {
            var treatment = { dosingRule: 'someRule' };
            expect(scope.isRuleMode(treatment)).toBe(true);
        });

        it('should return false if dosingRule is not defined', function() {
            var treatment = { dosingRule: null };
            expect(scope.isRuleMode(treatment)).toBe(false);

            treatment = { dosingRule: undefined };
            expect(scope.isRuleMode(treatment)).toBe(false);
        });
    });

    describe('calculateDose', function() {
        var buildTreatment = function (overrides) {
            return _.extend({ dosingRule: 'mg/kg', drug: { name: 'Drug A' }, uniformDosingType: { dose: 10, doseUnits: 'mg' }, calculateQuantityAndUnit: jasmine.createSpy('calculateQuantityAndUnit') }, overrides);
        };
        var weightMissing = { status: 400, data: { error: { message: 'Please enter WEIGHT to calculate dose.' } } };
        var serverFault = { status: 500, data: { error: { message: 'Internal Server Error' } } };

        it('should call getCalculatedDose with correct parameters', function() {
            var treatment = buildTreatment();
            scope.calculateDose(treatment);

            expect(orderSetService.getCalculatedDose).toHaveBeenCalledWith(
                scope.patient.uuid, 'Drug A', 10, 'mg', '', 'mg/kg', undefined);
        });

        it('should apply the calculated dose and clear the rule on success (200)', function() {
            var treatment = buildTreatment();
            orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: 100, doseUnit: 'mg' }));
            var resolved;

            scope.calculateDose(treatment).then(function (result) { resolved = result; });
            rootScope.$digest();

            expect(resolved).toBe(treatment);
            expect(treatment.uniformDosingType.dose).toEqual(100);
            expect(treatment.uniformDosingType.doseUnits).toEqual('mg');
            expect(treatment.dosingRule).toBeUndefined();
            expect(treatment.calculateQuantityAndUnit).toHaveBeenCalled();
        });

        it('should not clear the rule before the server responds', function() {
            var treatment = buildTreatment();
            orderSetService.getCalculatedDose.and.returnValue($q.defer().promise);

            scope.calculateDose(treatment);
            rootScope.$digest();

            expect(treatment.dosingRule).toEqual('mg/kg');
            expect(treatment.uniformDosingType.doseUnits).toEqual('mg');
        });

        [['400 (weight missing)', weightMissing], ['500 (server fault)', serverFault]].forEach(function (testCase) {
            it('should reject and keep dosingRule, doseUnits and dose on ' + testCase[0], function() {
                var treatment = buildTreatment();
                orderSetService.getCalculatedDose.and.returnValue($q.reject(testCase[1]));
                var rejection;

                scope.calculateDose(treatment).catch(function (response) { rejection = response; });
                rootScope.$digest();

                expect(rejection).toBe(testCase[1]);
                expect(treatment.dosingRule).toEqual('mg/kg');
                expect(treatment.uniformDosingType.doseUnits).toEqual('mg');
                expect(treatment.uniformDosingType.dose).toEqual(10);
                expect(treatment.calculateQuantityAndUnit).not.toHaveBeenCalled();
            });
        });

        it('should keep the selected unit on the form when calculation fails', function() {
            scope.treatment.dosingRule = 'mg/kg';
            scope.$digest();
            scope.treatment.uniformDosingType.doseUnits = 'ml';
            scope.$digest();
            orderSetService.getCalculatedDose.and.returnValue($q.reject(weightMissing));

            scope.calculateDose(scope.treatment);
            scope.$digest();

            expect(scope.treatment.dosingRule).toEqual('mg/kg');
            expect(scope.treatment.uniformDosingType.doseUnits).toEqual('ml');
        });

        it('should resolve without calling the server if dosingRule is not defined', function() {
            var treatment = buildTreatment({ dosingRule: null });
            var resolved;

            scope.calculateDose(treatment).then(function (result) { resolved = result; });
            rootScope.$digest();

            expect(orderSetService.getCalculatedDose).not.toHaveBeenCalled();
            expect(resolved).toBe(treatment);
        });

        describe('add with a dosing rule', function () {
            var treatment;

            beforeEach(function () {
                scope.treatments = [];
                treatment = Bahmni.Tests.drugOrderViewModelMother.buildWith({}, { drug: { name: 'Activated charcoal' } });
                treatment.dosingRule = 'mg/kg';
                treatment.uniformDosingType.doseUnits = 'mg';
                treatment.uniformDosingType.dose = 2;
                scope.treatment = treatment;
            });

            it('should add the treatment with the calculated dose on success (200)', function () {
                orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: 140, doseUnit: 'mg' }));

                expect(scope.verifyAdd(treatment)).toBe(true);
                scope.add();
                scope.$digest();

                expect(scope.treatments.length).toEqual(1);
                expect(scope.treatments[0]).toBe(treatment);
                expect(treatment.uniformDosingType.dose).toEqual(140);
                expect(treatment.uniformDosingType.doseUnits).toEqual('mg');
            });

            [['mg/kg', 'mg', 140], ['mcg/kg', 'mcg', 1400], ['ml/kg', 'ml', 35], ['mg/m2', 'mg', 2.31]].forEach(function (testCase) {
                it('should add a ' + testCase[0] + ' treatment with the dose and unit returned by the server', function () {
                    treatment.dosingRule = testCase[0];
                    treatment.uniformDosingType.doseUnits = undefined;
                    orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: testCase[2], doseUnit: testCase[1] }));

                    scope.add();
                    scope.$digest();

                    expect(scope.treatments.length).toEqual(1);
                    expect(scope.treatments[0]).toBe(treatment);
                    expect(treatment.uniformDosingType.dose).toEqual(testCase[2]);
                    expect(treatment.uniformDosingType.doseUnits).toEqual(testCase[1]);
                    expect(treatment.quantityUnit).toEqual(testCase[1]);
                    expect(treatment.dosingRule).toBeUndefined();
                });
            });

            it('should keep the selected unit when the server does not return one', function () {
                orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: 140 }));

                scope.add();
                scope.$digest();

                expect(scope.treatments.length).toEqual(1);
                expect(treatment.uniformDosingType.dose).toEqual(140);
                expect(treatment.uniformDosingType.doseUnits).toEqual('mg');
                expect(treatment.quantityUnit).toEqual('mg');
            });

            it('should not add the treatment before the dose calculation completes', function () {
                orderSetService.getCalculatedDose.and.returnValue($q.defer().promise);

                scope.add();
                scope.$digest();

                expect(scope.treatments.length).toEqual(0);
                expect(scope.treatment).toBe(treatment);
            });

            [['400 (weight missing)', weightMissing], ['500 (server fault)', serverFault]].forEach(function (testCase) {
                it('should block the add and keep the form intact on ' + testCase[0], function () {
                    orderSetService.getCalculatedDose.and.returnValue($q.reject(testCase[1]));

                    scope.verifyAdd(treatment);
                    scope.add();
                    scope.$digest();

                    expect(scope.treatments.length).toEqual(0);
                    expect(scope.treatment).toBe(treatment);
                    expect(scope.treatment.dosingRule).toEqual('mg/kg');
                    expect(scope.treatment.uniformDosingType.doseUnits).toEqual('mg');
                    expect(scope.treatment.uniformDosingType.dose).toEqual(2);
                });
            });

            it('should gate add() even when verifyAdd was not called first (Enter key / programmatic submit)', function () {
                orderSetService.getCalculatedDose.and.returnValue($q.reject(weightMissing));

                scope.add();
                scope.$digest();

                expect(orderSetService.getCalculatedDose).toHaveBeenCalled();
                expect(scope.treatments.length).toEqual(0);
                expect(scope.treatment.dosingRule).toEqual('mg/kg');
            });

            it('should calculate the dose exactly once per add', function () {
                orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: 140, doseUnit: 'mg' }));

                scope.verifyAdd(treatment);
                scope.add();
                scope.$digest();

                expect(orderSetService.getCalculatedDose.calls.count()).toEqual(1);
            });

            it('should allow adding manually after a failure once the rule is removed', function () {
                orderSetService.getCalculatedDose.and.returnValue($q.reject(weightMissing));
                scope.add();
                scope.$digest();
                expect(scope.treatments.length).toEqual(0);

                treatment.dosingRule = undefined;
                treatment.uniformDosingType.doseUnits = 'mg';
                scope.add();
                scope.$digest();

                expect(scope.treatments.length).toEqual(1);
                expect(orderSetService.getCalculatedDose.calls.count()).toEqual(1);
            });

            it('should return false from verifyAdd and not calculate when the form is invalid', function () {
                scope.addForm = { $invalid: true, $valid: false };

                expect(scope.verifyAdd(treatment)).toBe(false);
                expect(orderSetService.getCalculatedDose).not.toHaveBeenCalled();
            });
        });
    });

    describe('isRuleMode check', function () {
        it('should set dose units as mg if dosing rule is present', function () {
            var drugOrder1 = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            drugOrder1.dosingRule = "mg/Kg";
            expect(scope.isRuleMode(drugOrder1)).toBeTruthy();
        });

        it('should set return false if dosing rule is null', function () {
            var drugOrder1 = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            drugOrder1.dosingRule = null;
            expect(scope.isRuleMode(drugOrder1)).toBeFalsy();
        });
    });

    describe('ruleUnitsMap initialization', function () {
        it('should initialize ruleUnitsMap from medicationConfig dosageRuleUnitsMap', function () {
            expect(scope.ruleUnitsMap).toBeDefined();
            expect(scope.ruleUnitsMap['mcg/kg']).toEqual(['mcg']);
            expect(scope.ruleUnitsMap['mg/kg']).toEqual(['mg', 'ml']);
        });
    });

    describe('auto-populate dose unit on dosing rule selection', function () {
        it('should auto-populate doseUnits to mcg when mcg/kg rule is selected', function () {
            scope.treatment.dosingRule = 'mcg/kg';
            scope.$digest();
            expect(scope.treatment.uniformDosingType.doseUnits).toEqual('mcg');
        });

        it('should not auto-populate doseUnits when rule has multiple units', function () {
            var previousDoseUnit = scope.treatment.uniformDosingType.doseUnits;
            scope.treatment.dosingRule = 'mg/kg';
            scope.$digest();
            expect(scope.treatment.uniformDosingType.doseUnits).toEqual(previousDoseUnit);
        });
    });

    describe('calculate dose when having dosing rules', function () {
        it('should resolve with the treatment if dosing rule is not null', function () {
            var drugOrder1 = Bahmni.Clinical.DrugOrderViewModel.createFromContract(activeDrugOrder);
            drugOrder1.dosingRule = "mg/Kg";
            var resolved;
            scope.calculateDose(drugOrder1).then(function (result) { resolved = result; });
            rootScope.$digest();
            expect(resolved).toBe(drugOrder1);
        });
    });

    describe("Variable Dose Protocol", function () {
        var $timeout;

        beforeEach(function () {
            initController({ enableVariableDoseProtocol: true });
            inject(function (_$timeout_) {
                $timeout = _$timeout_;
                scope = $rootScope.$new();
                rootScope = $rootScope;
                encounterDateTime = moment("2026-01-01").toDate();
                scope.consultation = { preSaveHandler: new Bahmni.Clinical.Notifier(), encounterDateTime: encounterDateTime };
                scope.currentBoard = { extension: {}, extensionParams: {} };
                scope.addForm = { $invalid: false, $valid: true };
                ngDialog = jasmine.createSpyObj('ngDialog', ['open', 'close']);

                appDescriptor = jasmine.createSpyObj('appDescriptor', ['getConfigForPage', 'getConfigValue']);
                appDescriptor.getConfigForPage.and.returnValue(medicationConfig);
                appDescriptor.getConfigValue.and.callFake(function (key) {
                    if (key === 'enableVariableDoseProtocol') { return true; }
                    return null;
                });
                appService = jasmine.createSpyObj('appService', ['getAppDescriptor']);
                appService.getAppDescriptor.and.returnValue(appDescriptor);

                orderSetService = jasmine.createSpyObj('orderSetService', ['getCalculatedDose', 'getOrderSetsByQuery']);
                orderSetService.getCalculatedDose.and.returnValue($q.resolve({ dose: 5, doseUnit: 'mg' }));
                var fakePromise = {
                    response: { data: { results: [] } },
                    then: function (cb) { cb(this.response); }
                };
                orderSetService.getOrderSetsByQuery.and.returnValue(fakePromise);

                visitService = jasmine.createSpyObj('visitService', ['search']);
                visitService.search.and.returnValue(specUtil.respondWithPromise($q, {
                    data: { results: [{ visitType: { display: 'OPD' }, uuid: 'visit-uuid' }] }
                }));

                drugService = jasmine.createSpyObj('drugService', ['getSetMembersOfConcept', 'sendDiagnosisDrugBundle', 'getCdssEnabled', 'cdssAudit', 'getDrugConceptSourceMapping', 'search']);
                drugService.getSetMembersOfConcept.and.returnValue(specUtil.respondWith([]));
                drugService.sendDiagnosisDrugBundle.and.returnValue(specUtil.respondWith([]));
                drugService.getCdssEnabled.and.returnValue(specUtil.respondWith(false));
                drugService.cdssAudit.and.returnValue(specUtil.respondWith(true));
                drugService.getDrugConceptSourceMapping.and.returnValue(specUtil.respondWithPromise($q, { entry: [] }));
                drugService.search.and.returnValue(specUtil.respondWithPromise($q, []));

                cdssService = jasmine.createSpyObj('cdssService', ['createFhirBundle', 'sendDiagnosisDrugBundle', 'createParams', 'addNewAlerts', 'removeAlertsForDrug', 'restoreAlerts', 'sortInteractionsByStatus', 'getAlerts']);
                cdssService.getAlerts.and.returnValue(specUtil.respondWith([]));
                cdssService.sortInteractionsByStatus.and.returnValue(specUtil.respondWith([]));
                diagnosisService = jasmine.createSpyObj('diagnosisService', ['getPatientDiagnosis']);
                diagnosisService.getPatientDiagnosis.and.returnValue([]);
                locationService = jasmine.createSpyObj('locationService', ['getLoggedInLocation']);
                scope.patient = { uuid: "patient.uuid" };
                contextChangeHandler = jasmine.createSpyObj('contextChangeHandler', ['add']);
                observationsService = jasmine.createSpyObj('observationsService', ['getByEncounterAndConcept']);

                // Extended treatmentConfig with VDP-required methods
                vdpTreatmentConfig = angular.extend({}, treatmentConfig, {
                    getDoseUnits: function () { return [{ name: 'mg' }]; },
                    getRoutes: function () { return [{ name: 'Oral' }]; },
                    getDosingInstructions: function () { return []; },
                    getFrequencies: function () { return [{ name: 'Twice a day', frequencyPerDay: 2 }]; },
                    getDurationUnits: function () { return [{ name: 'Day(s)' }]; },
                    nonCodedDrugconcept: null
                });

                $controller('AddTreatmentController', {
                    $scope: scope,
                    $stateParams: stateParams,
                    $rootScope: rootScope,
                    treatmentService: null,
                    activeDrugOrders: [],
                    contextChangeHandler: contextChangeHandler,
                    clinicalAppConfigService: clinicalAppConfigService,
                    ngDialog: ngDialog,
                    appService: appService,
                    appDescriptor: appDescriptor,
                    locationService: locationService,
                    drugService: drugService,
                    treatmentConfig: vdpTreatmentConfig,
                    orderSetService: orderSetService,
                    $state: $state,
                    cdssService: cdssService,
                    diagnosisService: diagnosisService,
                    visitService: visitService,
                    observationsService: observationsService
                });
                scope.treatments = [];
                scope.orderSetTreatments = [];
                scope.newOrderSet = {};
                scope.consultation.variableDoseTreatments = [];
                rootScope.$apply();
            });
            scope.consultation.activeAndScheduledDrugOrders = [];
            scope.consultation.variableDoseTreatments = [];
            scope.treatments = [];
        });

        it("should enable showVariableDoseProtocol and build the initial host data", function () {
            expect(scope.showVariableDoseProtocol).toBe(true);
            expect(scope.variableDoseHostData.doseUnits).toEqual(treatmentConfig.getDoseUnits());
            expect(scope.variableDoseHostData.frequencies).toEqual(treatmentConfig.getFrequencies());
        });

        describe("onSave", function () {
            var stage = function (overrides) {
                return angular.extend({
                    stageName: "Stage 1",
                    dose: "10",
                    frequency: "Twice a day",
                    duration: "2",
                    durationUnit: "Day(s)"
                }, overrides || {});
            };

            it("should add a new variable dose entry without a loading dose", function () {
                var data = {
                    drug: { name: "Vancomycin", dosageForm: { display: "Injection" } },
                    units: "mg",
                    route: "IV",
                    startDate: new Date("2024-01-01"),
                    stages: [stage()]
                };

                scope.variableDoseHostApi.onSave(data, false);
                $timeout.flush();
                scope.$digest();

                expect(scope.consultation.variableDoseTreatments.length).toBe(1);
                var entry = scope.consultation.variableDoseTreatments[0];
                expect(entry.drugName).toBe("Vancomycin");
                expect(entry.hasLoadingDose).toBe(false);
                expect(entry.stages.length).toBe(1);
            });

            it("should prepend a loading dose stage when loadingDose is provided", function () {
                var data = {
                    drugNonCoded: "Custom Drug",
                    isNonCodedDrug: true,
                    units: "mg",
                    startDate: new Date("2024-01-01"),
                    loadingDose: { dose: "50" },
                    stages: [stage()]
                };

                scope.variableDoseHostApi.onSave(data, false);
                $timeout.flush();
                scope.$digest();

                var entry = scope.consultation.variableDoseTreatments[0];
                expect(entry.hasLoadingDose).toBe(true);
                expect(entry.drugName).toBe("Custom Drug");
                expect(entry.stages[0].stageName).toBe("Loading Dose");
            });

            it("should fall back to the base dose when getCalculatedDose is rejected", function () {
                orderSetService.getCalculatedDose.and.returnValue($q.reject("calc-failed"));
                var data = {
                    drug: { name: "Vancomycin" },
                    units: "mg",
                    startDate: new Date("2024-01-01"),
                    dosingRule: "mg/kg",
                    stages: [stage()]
                };

                scope.variableDoseHostApi.onSave(data, false);
                $timeout.flush();
                scope.$digest();

                var entry = scope.consultation.variableDoseTreatments[0];
                expect(entry.stages[0].dose).toBe("10");
            });

            it("should replace the entry being edited when editingVariableDoseIndex >= 0", function () {
                scope.consultation.variableDoseTreatments = [{ drugName: "OldDrug" }];
                scope.variableDoseHostApi.openModal = jasmine.createSpy("openModal");
                scope.$broadcast("event:editVariableDoseOrder", 0);

                var data = {
                    drug: { name: "NewDrug" },
                    units: "mg",
                    startDate: new Date("2024-01-01"),
                    stages: [stage()]
                };
                scope.variableDoseHostApi.onSave(data, false);
                $timeout.flush();
                scope.$digest();

                expect(scope.consultation.variableDoseTreatments.length).toBe(1);
                expect(scope.consultation.variableDoseTreatments[0].drugName).toBe("NewDrug");
            });

            it("should mark the entry as a revise action when isSavedOrder is true", function () {
                var drugOrder = { uuid: "order-uuid", drug: { name: "ExistingDrug" } };
                scope.variableDoseHostApi.openModal = jasmine.createSpy("openModal");
                scope.$broadcast("event:reviseVariableDoseOrder", drugOrder);
                expect(drugOrder.isBeingEdited).toBe(true);

                var data = {
                    drug: { name: "ExistingDrug" },
                    units: "mg",
                    startDate: new Date("2024-01-01"),
                    stages: [stage()]
                };
                scope.variableDoseHostApi.onSave(data, true);
                $timeout.flush();
                scope.$digest();

                var entry = scope.consultation.variableDoseTreatments[0];
                expect(entry.previousOrderUuid).toBe("order-uuid");
                expect(entry.action).toBe(Bahmni.Clinical.Constants.orderActions.revise);
                expect(drugOrder.isBeingEdited).toBe(false);
            });

            it("should open the conflict dialog and not save when an overlapping active order exists", function () {
                scope.consultation.activeAndScheduledDrugOrders = [{
                    getDisplayName: function () { return "Vancomycin"; },
                    careSetting: Bahmni.Clinical.Constants.careSetting.outPatient,
                    overlappingScheduledWith: function () { return true; }
                }];

                var data = {
                    drug: { name: "Vancomycin" },
                    units: "mg",
                    startDate: new Date("2024-01-02"),
                    stages: [stage()]
                };
                scope.variableDoseHostApi.onSave(data, false);

                expect(ngDialog.open).toHaveBeenCalled();
                expect(scope.popupActive).toBe(true);
                expect(scope.consultation.variableDoseTreatments.length).toBe(0);
            });

            it("should not save when patient weight is required but not captured", function () {
                scope.addTreatmentWithPatientWeight = { duration: 604800, conceptNames: ["Weight"] };
                scope.obs = [];
                scope.currentEpoch = 1000;

                var data = { drug: { name: "Vancomycin" }, units: "mg", startDate: new Date(), stages: [] };
                scope.variableDoseHostApi.onSave(data, false);

                expect(scope.consultation.variableDoseTreatments.length).toBe(0);
            });
        });

        describe("onClose", function () {
            it("should reset host data and clear the revising drug order state", function () {
                var drugOrder = { uuid: "order-uuid", drug: { name: "ExistingDrug" } };
                scope.variableDoseHostApi.openModal = jasmine.createSpy("openModal");
                scope.$broadcast("event:reviseVariableDoseOrder", drugOrder);
                expect(drugOrder.isBeingEdited).toBe(true);

                scope.variableDoseHostApi.onClose();

                expect(drugOrder.isBeingEdited).toBe(false);
            });
        });

        describe("event:editVariableDoseOrder", function () {
            it("should build initial values and open the modal for the entry being edited", function () {
                scope.consultation.variableDoseTreatments = [
                    { drugName: "Drug1", dosingRule: "mg/kg", stages: [] }
                ];
                scope.variableDoseHostApi.openModal = jasmine.createSpy("openModal");

                scope.$broadcast("event:editVariableDoseOrder", 0);

                expect(scope.variableDoseHostApi.openModal).toHaveBeenCalled();
                expect(scope.variableDoseHostData.editMode).toBe(true);
                expect(scope.variableDoseHostData.initialValues.dosingRule).toBe("mg/kg");
            });
        });
    });
});
