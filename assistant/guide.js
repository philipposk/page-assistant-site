import {BYTE_LIMIT,readGuide,filterGuide} from './model.mjs';
const $=id=>document.getElementById(id);
let guide=null,version=0;
function render(){
  const result=filterGuide(guide.sources,$('query').value);
  $('results').replaceChildren(); $('empty').hidden=result.length!==0;
  $('count').textContent=result.length+' of '+guide.sources.length+' excerpts';
  for(const item of result){
    const row=document.createElement('li'), title=document.createElement('strong');
    const desc=document.createElement('p'),cite=document.createElement('code');
    const lines=item.excerpt.split('\n'), isHeading=/^#{1,6}\s+/.test(lines[0]);
    title.textContent=isHeading?lines.shift().replace(/^#{1,6}\s+/,''):item.path;
    desc.textContent=lines.join('\n');
    cite.textContent=item.repo+' · '+item.commit.slice(0,8)+' · '+item.path+':'+item.line+(item.line!==item.endLine?'–'+item.endLine:'');
    row.append(title,desc,cite);$('results').append(row);
  }
  $('empty').textContent=guide.sources.length?'No matches. Try a different feature name.':'The export contains no matching excerpts.';
}
function install(input,source){
  guide=readGuide(input);
  $('repo-title').textContent=guide.repos.map(r=>r.id).join(' · ');
  $('revision').textContent=guide.repos.length===1?guide.repos[0].commit.slice(0,12):guide.repos.length+' repositories';
  $('revision').title=guide.repos.map(r=>r.id+': '+r.commit).join('\n');
  $('workspace').hidden=false;$('status').textContent=source; $('query').value='';render();$('repo-title').focus();
}
$('query').addEventListener('input',render);
$('sample').addEventListener('click',async()=>{
  const v=++version;
  try {const response=await fetch('./sample.json',{credentials:'omit',cache:'no-store'});if(!response.ok)throw Error();
    const text=await response.text();if(v===version)install(text,'Example guide · synthetic booking app');
  }catch{if(v===version)$('status').textContent='The example could not be opened.'}
});
$('guide-file').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;const v=++version;e.target.value='';
  try{if(file.size>BYTE_LIMIT)throw Error('Choose a guide smaller than 128 KB.');
    const text=await file.text();if(v===version)install(text,'Local guide · read-only');
  }catch(err){if(v===version)$('status').textContent=err.message || 'This file could not be opened.'}
});
