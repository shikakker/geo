import test from 'node:test';
import assert from 'node:assert/strict';
import {attachPlaceSearch} from '../geosearch-ui.js';

function fixture(search){
 class Element extends EventTarget{
  constructor(){super();this.children=[];this.attributes=new Map()}
  setAttribute(name,value){this.attributes.set(name,value)}
  replaceChildren(){this.children=[]}
  append(el){this.children.push(el)}
 }
 const doc=new EventTarget();
 doc.createElement=()=>new Element();
 const form=new Element(),input=new Element(),box=new Element();
 form.ownerDocument=doc;box.id='results';box.hidden=true;
 const widget=attachPlaceSearch({form,input,box,service:{search,cancel(){}},onSelect(){}});
 const edit=value=>{input.value=value;input.dispatchEvent(new Event('input'))};
 return {input,box,widget,edit};
}

const berlin={title:'Berlin, Deutschland',shortName:'Berlin'};

test('editing the query removes old results and does not autocomplete',async()=>{
 let requests=0;
 const {input,box,widget,edit}=fixture(async()=>{requests++;return [berlin]});
 edit('Berlin');
 await widget.search();
 assert.equal(box.children[0].textContent,berlin.title);
 edit('Paris');
 assert.equal(box.hidden,true);
 assert.equal(box.children.length,0);
 assert.equal(input.attributes.get('aria-expanded'),'false');
 assert.equal(requests,1);
 widget.destroy();
});

test('a pending result cannot reopen the list after the query is edited or cleared',async()=>{
 let signal,resolve;
 const {box,widget,edit}=fixture((_query,options)=>{
  signal=options.signal;
  return new Promise(done=>{resolve=done});
 });
 edit('Berlin');
 const pending=widget.search();
 assert.equal(box.children[0].textContent,'Ищем место…');
 edit('');
 assert.equal(signal.aborted,true);
 resolve([berlin]);
 await pending;
 assert.equal(box.hidden,true);
 assert.equal(box.children.length,0);
 widget.destroy();
});
