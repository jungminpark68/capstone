import test from 'node:test';
import assert from 'node:assert/strict';
import {samplePictureTemplate} from '../public/sample-diaries.js';

const opening='오전에는 병원에 갔어요. 오후에는 손녀의 자전거를 응원했어요.';
const selectedQuote='오후에는 손녀의 자전거를 응원했어요.';
const template={
 id:'sample-diary-01',
 conversation:{turns:[{phase:'today_story',answer:opening}]},
 sceneRecord:{sourceEvidence:{quotes:[selectedQuote]}}
};

function legacyExample(){
 return {
  id:'existing-test-diary',image:'',imageGenerationSkippedForTest:true,
  conversation:{turns:[{phase:'today_story',answer:opening}]},
  experiences:{selectedEventId:'selected-event'},
  sceneRecord:{id:'selected-event',confirmed:true,sourceEvidence:{quotes:[selectedQuote+' 이 일을 남기고 싶어요.']}}
 };
}

test('그림을 생략한 예전 예시 기록은 원문과 선택 사건을 확인해 삽화를 찾는다',()=>{
 const entry=legacyExample(),before=structuredClone(entry);
 assert.equal(samplePictureTemplate(entry,[template]),template);
 assert.deepEqual(entry,before);
});

test('같은 처음 대화에서도 선택한 사건의 근거가 다르면 연결하지 않는다',()=>{
 const entry=legacyExample();
 entry.sceneRecord.sourceEvidence.quotes=['오전에는 병원에 갔어요.'];
 assert.equal(samplePictureTemplate(entry,[template]),undefined);
 entry.sceneRecord.sourceEvidence.quotes=[selectedQuote];
 entry.experiences.selectedEventId='other-event';
 assert.equal(samplePictureTemplate(entry,[template]),undefined);
});

test('예시 원문이 다르거나 기존 그림이 있는 기록은 예전 예시 복구에서 제외한다',()=>{
 for(const patch of [
  {conversation:{turns:[{phase:'today_story',answer:'직접 작성한 다른 이야기'}]}},
  {imageGenerationSkippedForTest:false},
  {image:'data:image/jpeg;base64,existing'}
 ])assert.equal(samplePictureTemplate({...legacyExample(),...patch},[template]),undefined);
});

test('샘플 ID와 이미 연결한 삽화 ID를 다시 사용할 수 있다',()=>{
 assert.equal(samplePictureTemplate({id:template.id,sample:true},[template]),template);
 assert.equal(samplePictureTemplate({id:'existing-test-diary',sampleIllustrationId:template.id},[template]),template);
});
