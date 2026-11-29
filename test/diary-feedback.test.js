import test from 'node:test';
import assert from 'node:assert/strict';
import {experienceTurns,futurePlanText} from '../public/calendar.js';
import {localExperienceEvents,createExperienceBundle,applyCollectionAnswer} from '../public/experience-flow.js';
import {newSession,makeEntry} from '../public/state.js';
import {createDiaryEventsExport} from '../public/diary-export.js';

function session(answer){
 const state=newSession('2026-11-25');
 state.turns=[{question:'어떤 일이 기억에 남으세요?',answer}];
 const events=localExperienceEvents(state);
 state.experienceBundle=createExperienceBundle(events,answer,{turns:state.turns});
 return state;
}

test('같은 장소의 아침 산책과 오후 자전거에서 선택한 시간·동행인을 구분한다',()=>{
 const state=session('오전에는 혼자 호수공원에서 산책했어요. 오후에는 손녀와 다시 호수공원에 갔어요. 손녀가 자전거를 탔고 나는 벤치에서 응원했어요. 오후에 손녀와 공원에 간 일을 남기고 싶어요.');
 const {events,selectedEventId}=state.experienceBundle;
 assert.equal(events.length,2);
 assert.equal(selectedEventId,events[1].id);
 assert.equal(events[0].timeOfDay,'morning');
 assert.deepEqual(events[0].people.map(person=>person.name),['나']);
 assert.equal(events[1].timeOfDay,'afternoon');
 assert.doesNotMatch(events[1].scene,/산책|남기고 싶/);
});

test('행동을 부정하고 사물을 봤다고 말한 경우와 두 사람이 다른 행동을 한 경우',()=>{
 const [event]=session('자전거는 안 탔어요. 공원에서 자전거를 봤어요.').experienceBundle.events;
 assert.equal(event.activity,'자전거 보기');
 const [puzzle]=session('집에서 아들과 퍼즐을 맞췄어요. 나는 조각을 찾고 아들은 조각을 끼웠어요.').experienceBundle.events;
 assert.equal(puzzle.activity,'퍼즐 맞추기');
 assert.match(puzzle.people[0].action,/찾고/);
 assert.doesNotMatch(puzzle.people[0].action,/끼웠/);
 assert.match(puzzle.people[1].action,/끼웠/);
});

test('경험일을 직접 말한 완료된 사건은 경험에, 다음 날 예약은 일정에 남긴다',()=>{
 const {turns,date}=session('11월 25일에 손녀와 공원에서 산책했어요. 내일 오후 2시에는 병원에 가야 해요.');
 assert.match(experienceTurns(turns,date)[0].answer,/11월 25일/);
 assert.doesNotMatch(experienceTurns(turns,date)[0].answer,/병원/);
 assert.match(futurePlanText(turns,date),/병원/);
 assert.doesNotMatch(futurePlanText(turns,date),/산책/);
});

test('고른 사건의 사진과 직접 고친 글만 보관하고 모름과 거절은 매칭값을 비운다',()=>{
 const s=session('복지관에서 체조했어요. 저녁에는 식당에서 밥을 먹었어요. 복지관에서 체조한 일을 남기고 싶어요.');
 const event=s.experienceBundle.events.find(e=>e.id===s.experienceBundle.selectedEventId);
 const people=applyCollectionAnswer(event,'people','누구와 함께했는지는 잘 모르겠어요.');
 const record=applyCollectionAnswer(people,'emotion','그때 기분은 이야기하고 싶지 않아요.');
 assert.equal(record.emotion.status,'declined');
 assert.equal(record.collectionStatus.people,'unknown');
 s.sceneRecord={...record,eventDate:'2026-11-24',confirmed:true};
 s.photos=['data:image/jpeg;base64,YQ==','data:image/jpeg;base64,Yg=='];
 s.eventPhotoIndices={[record.id]:[1]};
 s.draft={title:'내가 고친 제목',body:'나는 두 팔을 올리는 동작을 기억해요.',scene:record.scene};
 const saved=makeEntry(s,'entry');
 const json=createDiaryEventsExport(saved);
 assert.equal(saved.date,json.experienceDate);
 assert.equal(json.experienceDate,'2026-11-24');
 assert.equal(json.selectedEvent.eventText,s.draft.body);
 assert.deepEqual(saved.photos,[s.photos[1]]);
 assert.deepEqual(json.selectedEvent.elements.person,[]);
 assert.deepEqual(json.selectedEvent.elements.emotion,[]);
 assert.doesNotMatch(JSON.stringify(json),/base64/);
});
