import {nextDate} from './calendar.js';
import {newSession,makeEntry} from './state.js';
import {localExperienceEvents,createExperienceBundle,chooseExperience,composeExperienceScene} from './experience-flow.js';

export const SAMPLE_ARTWORK_VERSION=1;

const sampleStories=[{"title": "손녀가 혼자 출발한 날", "body": "오후에 손녀와 호수공원에 갔다. 손녀가 혼자 자전거를 타고 출발했다. 나는 벤치에 앉아 손뼉을 치며 응원했다. 정말 뿌듯하고 행복했다.", "selected": 1, "rating": 5, "actions": ["벤치에 앉아 손뼉을 치며 응원했다", "혼자 자전거를 탔다"], "objects": ["자전거", "벤치"], "emotion": "정말 뿌듯하고 행복했어요.", "cue": "손녀가 도움 없이 처음 출발한 순간", "opening": "오전에는 혼자 병원에서 진료를 받았어요. 오후에는 손녀와 호수공원에 갔어요. 손녀가 처음 혼자 자전거를 탔고, 나는 벤치에 앉아 손뼉을 치며 응원했어요. 손녀가 자전거 탄 일을 그림일기로 남기고 싶어요."},
{"title": "아들의 손을 잡고 배운 수영", "body": "스포츠센터에서 아들에게 수영을 배웠다. 아들이 내 손을 잡아줘서 물에 뜨는 연습을 했다. 손을 놓은 뒤에도 잠깐 물에 떠 있었다.", "selected": 1, "rating": 5, "actions": ["물에 뜨는 연습을 했다", "내 손을 잡아줬다"], "objects": ["수영 보조용품"], "emotion": "처음에는 무서웠지만 성공하니까 뿌듯했어요.", "cue": "아들이 손을 놓아도 잠깐 물에 떠 있었다", "opening": "오전에는 딸과 공원에서 산책했어요. 오후에는 아들과 스포츠센터에서 수영을 배웠어요. 나는 물에 뜨는 연습을 했고, 아들이 내 손을 잡아줬어요. 수영한 일을 남기고 싶어요."},
{"title": "국수 한 그릇과 친구 이야기", "body": "점심에 식당에서 친구와 국수를 먹었다. 친구는 손주 근황을 들려줬고 나는 그 이야기를 들었다. 오랜만에 만나 반갑고 즐거웠다.", "selected": 1, "rating": 4, "actions": ["국수를 먹으며 친구 이야기를 들었다", "손주 근황을 들려줬다"], "objects": ["국수"], "emotion": "오랜만에 만나서 반갑고 즐거웠어요.", "cue": "", "opening": "아침에는 혼자 시장에서 장을 봤어요. 점심에는 친구와 식당에서 국수를 먹고 이야기를 나눴어요. 저녁에는 집에서 남편과 텔레비전을 봤어요. 친구와 국수 먹은 일을 남기고 싶어요."},
{"title": "딸과 함께 말아 본 김밥", "body": "오후에 집에서 딸과 김밥을 만들었다. 나는 김 위에 밥을 펴고 딸은 김밥을 말았다. 딸이 예쁘게 만 김밥을 보고 함께 웃었다.", "selected": 1, "rating": null, "actions": ["김 위에 밥을 폈다", "김밥을 말았다"], "objects": ["김", "밥", "김밥"], "emotion": "딸과 함께 만들어서 즐거웠어요.", "cue": "딸이 김밥을 예쁘게 말아서 함께 웃었다", "opening": "오전에는 시장에서 장을 봤어요. 오후에는 집에서 딸과 김밥을 만들었어요. 나는 김 위에 밥을 펴고 딸은 김밥을 말았어요. 저녁에는 남편과 공원에서 산책했어요. 딸과 김밥 만든 일을 남길래요."},
{"title": "마지막 퍼즐 조각", "body": "집에서 아들과 퍼즐을 맞췄다. 내가 조각을 찾으면 아들이 끼웠다. 마지막 조각을 내가 찾았다. 둘이서 완성해서 기뻤다.", "selected": 1, "rating": 4, "actions": ["퍼즐 조각을 찾았다", "퍼즐 조각을 끼웠다"], "objects": ["퍼즐판", "퍼즐 조각"], "emotion": "함께 완성해서 기뻤어요.", "cue": "마지막 조각을 내가 찾았다", "opening": "오전에는 혼자 치과에서 검진을 받았어요. 오후에는 집에서 아들과 퍼즐을 맞췄어요. 나는 조각을 찾고 아들은 조각을 끼웠어요. 아들과 퍼즐 맞춘 일을 남기고 싶어요. 내일 오전 11시에는 치과에 다시 가야 해요."},
{"title": "카페에서 들은 이사 소식", "body": "오후에 카페에서 친구를 만났다. 서로의 근황을 이야기하다가 친구의 이사 소식을 들었다.", "selected": 1, "rating": 3, "actions": ["친구 이야기를 듣고 내 근황도 말했다", "자기 이야기를 들려줬다"], "objects": [], "emotion": "", "cue": "친구가 이사 소식을 알려줬다", "opening": "오전에는 시장에서 장을 봤고 기분이 좋았어요. 오후에는 친구와 카페에서 서로 근황을 이야기했어요. 밤에는 집에서 혼자 쉬었어요. 카페에서 친구와 이야기한 일을 남기고 싶어요."},
{"title": "복지관에서 한 체조", "body": "오전에 복지관에서 체조 동작을 따라 했다. 함께한 사람은 잘 기억나지 않는다. 몸을 움직이고 나니 개운했다.", "selected": 0, "rating": 4, "actions": ["체조 동작을 따라 했다"], "objects": [], "emotion": "몸을 움직이고 나니 개운했어요.", "cue": "", "opening": "오전에는 복지관에서 체조했어요. 점심에는 친구와 식당에서 밥을 먹었어요. 오후에는 혼자 도서관에서 책을 읽었어요. 복지관에서 체조한 일을 남기고 싶어요."},
{"title": "촛불을 끄던 순간", "body": "오후에 집에서 딸과 손녀가 생일을 축하해줬다. 내가 케이크 촛불을 끄자 둘이 손뼉을 쳤다. 손녀가 불러준 생일 노래가 특히 기억난다.", "selected": 1, "rating": 5, "actions": ["케이크 촛불을 껐다", "손뼉을 쳤다", "손뼉을 쳤다"], "objects": ["케이크"], "emotion": "가족이 함께 있어서 행복했어요.", "cue": "손녀가 생일 노래를 불러줬다", "opening": "오전에는 혼자 시장에서 장을 봤어요. 오후에는 집에서 딸과 손녀가 내 생일을 축하해줬어요. 나는 케이크 촛불을 껐고 딸과 손녀는 손뼉을 쳤어요. 저녁에는 혼자 공원에서 걸었어요. 생일 축하받은 일을 남기고 싶어요."},
{"title": "호수공원을 한 바퀴", "body": "오후에 손녀와 호수공원에 다시 갔다. 손녀가 자전거를 타는 동안 나는 벤치에서 응원했다. 넘어지지 않고 한 바퀴 돌아온 순간이 기억난다.", "selected": 1, "rating": 5, "actions": ["벤치에서 응원했다", "자전거를 탔다"], "objects": ["자전거", "벤치"], "emotion": "손녀를 응원해서 뿌듯했어요.", "cue": "손녀가 넘어지지 않고 한 바퀴 돌아왔다", "opening": "오전에는 혼자 호수공원에서 산책했어요. 오후에는 손녀와 다시 호수공원에 갔어요. 오후에는 손녀가 자전거를 탔고 나는 벤치에서 응원했어요. 저녁에는 집에서 아들과 밥을 먹었어요. 오후에 손녀와 공원에 간 일을 남기고 싶어요."},
{"title": "친구와 나란히 걸은 꽃길", "body": "오후에 공원에서 친구와 나란히 걸으며 이야기를 나눴다. 꽃이 핀 길을 함께 걸으니 마음이 편안했다.", "selected": 2, "rating": 4, "actions": ["친구와 나란히 걸으며 이야기를 나눴다", "나와 나란히 걸었다"], "objects": [], "emotion": "친구와 걸으니 마음이 편안했어요.", "cue": "꽃이 핀 길을 함께 걸었다", "opening": "오전에는 아들과 수영장에서 수영했어요. 점심에는 딸과 식당에서 비빔밥을 먹었어요. 오후에는 친구와 공원에서 산책했어요. 처음에는 수영한 일을 그림일기로 남기려고 했어요."}];
const embeddedSampleImages=null;
async function sampleIllustration(index){
 if(embeddedSampleImages)return embeddedSampleImages[index];
 const response=await fetch('/samples/'+String(index+1).padStart(2,'0')+'.jpg');
 if(!response.ok)throw new Error('샘플 그림을 불러오지 못했어요. 다시 시도해 주세요.');
 const blob=await response.blob();
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});
}

export function samplePictureTemplate(entry,templates){
 if(entry.sample||entry.sampleIllustrationId)return templates.find(template=>template.id===(entry.sampleIllustrationId||entry.id));
 if(entry.image||entry.imageGenerationSkippedForTest!==true)return;
 const record=entry.sceneRecord;
 if(!record?.confirmed||record.id!==entry.experiences?.selectedEventId)return;
 const turns=entry.conversation?.turns||[],quotes=record.sourceEvidence?.quotes||[];
 return templates.find(template=>{
  const opening=template.conversation.turns.find(turn=>turn.phase==='today_story')?.answer;
  const selectedQuotes=template.sceneRecord.sourceEvidence?.quotes||[];
  return opening&&turns.some(turn=>turn.phase==='today_story'&&turn.answer===opening)&&selectedQuotes.length>0&&
   selectedQuotes.every(quote=>quotes.some(saved=>typeof saved==='string'&&saved.includes(quote)));
 });
}

export async function createSampleDiaries(today){
 return Promise.all(sampleStories.map(async(story,i)=>{
  const id='sample-diary-'+String(i+1).padStart(2,'0');
  const state=newSession(nextDate(today,-i));
  state.turns=[{question:'어떤 일이 기억에 남으세요?',answer:story.opening}];
  const events=localExperienceEvents(state).map((event,k)=>({...event,id:id+'-event-'+(k+1)}));
  state.experienceBundle=createExperienceBundle(events,story.opening);
  const event=chooseExperience(state.experienceBundle,events[story.selected].id);
  event.title=story.title;event.confirmed=true;
  event.people.forEach((person,k)=>{person.action=story.actions[k]||'';event.collectionStatus['action:'+person.id]=person.action?'provided':'not_asked';});
  if(i===6)event.collectionStatus.people='unknown';
  event.objects=story.objects.map((name,k)=>({id:'object-'+(k+1),name,count:null}));
  event.collectionStatus.objects=event.objects.length?'provided':'none';
  event.emotion={text:story.emotion,labels:[],status:story.emotion?'provided':'declined'};
  event.collectionStatus.emotion=event.emotion.status;
  event.memoryCue=story.cue;event.memoryCueStatus=story.cue?'provided':'not_asked';event.collectionStatus.memoryCue=event.memoryCueStatus;
  event.scene=composeExperienceScene(event);state.sceneRecord=event;
  state.experienceBundle.importance={eventId:event.id,value:story.rating,status:story.rating===null?'skipped':'provided'};
  state.draft={title:story.title,body:story.body,scene:event.scene};
  state.image=await sampleIllustration(i);state.imageScene=event.scene;state.imageEventId=event.id;
  const entry=makeEntry(state,id);
  if(!entry.image)throw new Error(story.title+'의 샘플 그림을 연결하지 못했어요. 다시 시도해 주세요.');
  return {...entry,sample:true,sampleArtworkVersion:SAMPLE_ARTWORK_VERSION};
 }));
}
