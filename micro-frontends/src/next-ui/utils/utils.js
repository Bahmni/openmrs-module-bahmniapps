/*
 * This Source Code Form is subject to the terms of the Mozilla Public License,
 * v. 2.0. If a copy of the MPL was not distributed with this file, You can
 * obtain one at https://www.bahmni.org/license/mplv2hd.
 *
 * Copyright (C) OpenMRS Inc. OpenMRS is a registered trademark and the OpenMRS
 * graphic logo is a trademark of OpenMRS Inc.
 */

import moment from "moment";
import { defaultDateTimeFormat } from "../constants";

/**
 * Picks a property out of the [{property, value}] payload returned by
 * GET /bahmni/app/setting?module=<module>.
 */
export const getAppSettingValue = (settings, property) => {
  if (!Array.isArray(settings)) {
    return undefined;
  }
  const match = settings.find((setting) => setting && setting.property === property);
  return match ? match.value : undefined;
};

export const formatDate = (value, format = defaultDateTimeFormat) => {
    return value ? moment(value).format(format) : value;
};

export const formatArrayDateToDefaultDateFormat = (dateTimeArray) => {
  const year = dateTimeArray[0];
  const month = dateTimeArray[1];
  const day = dateTimeArray[2];

  const formattedDate = `${day}/${month}/${year}`;

  return formattedDate;
};

export const formatGender = (gender) => {
  let formattedGender;

  if (gender === "M") {
    formattedGender = "Male";
  } else if (gender === "F") {
    formattedGender = "Female";
  } else {
    formattedGender = "Other";
  }

  return formattedGender;
};

export const calculateAgeFromEpochDOB = (epochDateOfBirth) => {
  const dob = moment(epochDateOfBirth);
  const now = moment();

  const years = now.diff(dob, 'years');
  dob.add(years, 'years');

  const months = now.diff(dob, 'months');
  dob.add(months, 'months');

  const days = now.diff(dob, 'days');

  return `${years} years ${months} months ${days} days`;
};

export const parseDateArray = (dateArray) => {
  const dateString = dateArray.join('-');
  return moment(dateString, 'YYYY-MM-DD-HH-mm-ss');
};

export const toOption = (item) => {
    if (item == null) return null;
    if (typeof item === "string") return item === "" ? null : { label: item, value: item };
    const label = item.label ?? item.name ?? item.value;
    const value = item.value ?? item.name ?? item.label;
    if (label == null && value == null) return null;
    return { label: String(label), value: String(value) };
};
