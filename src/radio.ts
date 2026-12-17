import catalog from './radio-catalog.json';
import recordings from './radio-recordings.json';
import legacy from './radio-legacy.json';
import { mountScene } from './radio-scene';
const groups: Record<string,number>={'工程与硬件':1,'数理与自然':2,'商业与法政':3,'人文与认知':4};
const recordingMap=recordings as Record<string,{voice:string;audioUrl:string;ends:number[][];lengths:number[]}[]>;
const topics=catalog.disciplines.map(topic=>({
 id:topic.id,name:topic.name,group:groups[topic.category],
 entries:catalog.allTerms.filter(t=>t.discipline===topic.id).map(t=>{
  const voices=recordingMap[t.id].map(track=>{
   let cursor=0,last=0;
   const lines=t.stages.flatMap((stage,i)=>{
    const chars=Array.from(stage.spoken);
    return track.ends[i].map(end=>{
     const text=chars.splice(0,track.lengths[cursor++]).join('');
     const line={text,start:last,end};last=end;return line;
    });
   });
   return {voice:track.voice,url:'https://audio.radio.chosenecho.dpdns.org'+track.audioUrl,lines,duration:last};
  });
  return {id:t.id,term:t.term,...voices[0],voices};
 })
})).filter(t=>t.entries.length);
declare function initRadio(data:typeof topics,legacyData:typeof legacy):void;
initRadio(topics,legacy);
(window as any).mountRadioScene=mountScene;
