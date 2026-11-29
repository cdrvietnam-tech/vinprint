import assert from "node:assert/strict";
import {test} from "node:test";
import {tetCountdown,TET_NEW_YEAR_AT} from "../app/lib/tet-countdown";
test("Tet countdown targets midnight Vietnam and rolls seconds/minutes/days correctly",()=>{
 const target=Date.parse(TET_NEW_YEAR_AT);assert.equal(target,Date.parse("2027-02-05T17:00:00Z"));
 assert.deepEqual(tetCountdown(target-((2*86400+3*3600+4*60+5)*1000)),{phase:"upcoming",days:2,hours:3,minutes:4,seconds:5});
 assert.deepEqual(tetCountdown(target-1),{phase:"upcoming",days:0,hours:0,minutes:0,seconds:1});
 assert.deepEqual(tetCountdown(target-1000),{phase:"upcoming",days:0,hours:0,minutes:0,seconds:1});
});
test("Tet countdown never goes negative, shows greeting then hides outside season",()=>{
 const target=Date.parse(TET_NEW_YEAR_AT);assert.deepEqual(tetCountdown(target),{phase:"new-year"});
 assert.deepEqual(tetCountdown(target+86400000),{phase:"new-year"});
 assert.deepEqual(tetCountdown(target+7*86400000),{phase:"hidden"});
 assert.deepEqual(tetCountdown(Date.parse("2026-11-01T00:00:00+07:00")),{phase:"hidden"});
 assert.deepEqual(tetCountdown(NaN),{phase:"hidden"});
});
