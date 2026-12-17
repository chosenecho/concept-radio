import { disciplines, getTermsByDiscipline } from './data';
import { AUDIO_SENTENCE_TIMINGS, AUDIO_STAGE_STARTS } from './data/audioTimings';
import { splitSentences } from './hooks/useConceptPlayer';
import audioManifest from './radio-audio.json';
const audioFiles = new Set(audioManifest);

const groups = {'工程与硬件':1,'数理与自然':2,'商业与法政':3,'人文与认知':4};
const topics = disciplines.map(({id,name,category}) => ({
  id,name,group:groups[category],
  entries:getTermsByDiscipline(id).filter(t=>AUDIO_SENTENCE_TIMINGS[t.id] && AUDIO_STAGE_STARTS[t.id] && audioFiles.has(t.audioUrl)).map(t=>{
    const spans = AUDIO_SENTENCE_TIMINGS[t.id];
    const lines: {text:string;start:number;end:number}[] = [];
    t.stages.forEach((stage,i)=>{
      const sentences = splitSentences(stage.spoken);
      if (sentences.length !== spans[i].length) {
        lines.push({text:stage.spoken,start:AUDIO_STAGE_STARTS[t.id][i],end:AUDIO_STAGE_STARTS[t.id][i+1]??spans[i].at(-1)![1]});
        return;
      }
      sentences.forEach((text,j)=>lines.push({text,start:spans[i][j][0],end:spans[i][j][1]}));
    });
    return {id:t.id,term:t.term,url:t.audioUrl,lines,duration:spans.flat().at(-1)![1]};
  })
})).filter(topic=>topic.entries.length);

declare function initRadio(data:typeof topics): void;
initRadio(topics);
