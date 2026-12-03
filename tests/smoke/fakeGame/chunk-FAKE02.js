// Stands in for the rare-drop banner chunk: imports the icon renderer under a local name.
import{drawIcon as q}from"./chunk-FAKE03.js";
export class Banner{show(){this.stopIcon=q(this.drop.itemId,this.canvas,this.drop.count,()=>{})}}
