// Undo for everything done to text, shapes, stickers and effects: changes in the editing menu, dragging, resizing or
// turning on the preview, moving their strips, and adding new ones. Those edits happen in many places, so none of them
// saves a step itself: the state is noted when a tap or key press starts, and if something is different once it's over,
// that note becomes one Undo step. A whole drag, a slider pull or a burst of typing is one step. Edits that already
// save their own step (snapshot()) are left alone. Work that isn't a tap or key press here (AI builds, opening a
// project) never makes one. Loaded last.
(()=>{
const WHERE='#preview,canvas,.strip-options,.pv-pop,.cpk,.tracks,#insertTrackDialog,#veCatalog';
let before=null,held=false,timer=0;
const sign=()=>JSON.stringify([graphicTracks,extraTracks.map(t=>[t.id,t.x,t.y,t.scale,t.offset,t.start,t.end])]);
const drop=()=>{before=null;clearTimeout(timer)};
function keep(){clearTimeout(timer);if(!before)return;const b=before;before=null;if(exporting||sign()===b.sign)return;
  history.push(b.st);if(history.length>35)history.shift();redoStack=[];syncUndoButtons()}
const later=ms=>{clearTimeout(timer);if(before)timer=setTimeout(()=>held?later(ms):keep(),ms)};
const begin=()=>{if(!before&&!exporting)before={st:editState(),sign:sign()}};
const here=e=>e.target.closest?.(WHERE);
addEventListener('pointerdown',e=>{if(!e.isPrimary)return;keep();if(!here(e))return;held=true;begin()},true);
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{held=false;later(350)},true);
addEventListener('keydown',e=>{if(!here(e)||e.ctrlKey&&/^[zy]$/i.test(e.key)||e.metaKey&&/^z$/i.test(e.key))return;begin();later(800)},true);
// Picking from a drop-down list or pasting changes a setting with no tap on the page: this runs just before the setting does.
for(const n of ['input','change'])addEventListener(n,e=>{if(!here(e))return;begin();later(n==='input'?800:350)},true);
// A font is loaded before it's used, which can take longer than the tap.
{const base=changeTrackFont;changeTrackFont=async function(){begin();const b=before;try{return await base.apply(this,arguments)}finally{if(!before)before=b;keep()}}}
{const base=snapshot;snapshot=function(){drop();return base.apply(this,arguments)}}
{const base=restoreEdit;restoreEdit=function(){drop();return base.apply(this,arguments)}}
{const base=undo;undo=function(){keep();return base.apply(this,arguments)}}
{const base=redo;redo=function(){keep();return base.apply(this,arguments)}}
redoBtn.onclick=()=>redo();
// Opening another project empties the history: nothing from before it may come back.
{const base=syncUndoButtons;syncUndoButtons=function(){if(!history.length&&!redoStack.length)drop();return base.apply(this,arguments)}}
})();
