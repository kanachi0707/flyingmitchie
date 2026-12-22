import assert from "node:assert/strict";
import test from "node:test";
import {DEFAULT_HONORS, LIMITS, GOAL_DISTANCE, honorsForRun} from "../ocean-run.js";
import {validateSettings,compileHonors,checkRule} from "../honor-rules.js";

const validate = data => validateSettings(data,DEFAULT_HONORS,LIMITS);

test("preview title, tier and rule edits do not affect normal play",()=>{
  const settings = validate(DEFAULT_HONORS);
  const ace = settings.find(entry=>entry.icon==="ace");
  Object.assign(ace,{name:"海辺の冒険者",tier:"legend",rules:[["score","gte",100000],["fish","eq",57]]});
  const run = {distance:GOAL_DISTANCE, score:100000, fish:1, rings:100};
  assert.deepEqual(honorsForRun(run,compileHonors(settings)),[]);
  ace.mode="any";
  const [preview] = honorsForRun(run,compileHonors(validate(JSON.parse(JSON.stringify(settings)))));
  assert.equal(preview.name,"海辺の冒険者");
  assert.equal(preview.tier,"legend");
  assert.equal(preview.condition,"100,000点以上 または 魚57匹");
  assert.deepEqual(honorsForRun(run),[]);
});

test("invalid edits and unsupported JSON cannot replace the saved configuration",()=>{
  for (const bad of [{name:"  "},{name:DEFAULT_HONORS[1].name},{name:"海".repeat(13)},
    {tier:"none"},{icon:"fake"},{rules:[]},{rules:[["stars","gte",16]]},
    {rules:[["fish","eq",1.5]]},{rules:[["rings","gt",null]]},{rules:[["score","unknown",50]]}]) {
    const settings=validate(DEFAULT_HONORS);
    Object.assign(settings[0],bad);
    assert.throws(()=>validate(settings));
  }
});

test("time comparisons use displayed milliseconds and distinguish strict cutoffs",()=>{
  for (const [op,result] of Object.entries({eq:true,gt:false,gte:true,lt:false,lte:true})) {
    assert.equal(checkRule(["elapsed",op,110],{elapsed:109.9996}),result);
  }
});
