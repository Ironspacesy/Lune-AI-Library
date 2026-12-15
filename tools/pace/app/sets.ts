import type {SetData} from "./fitness";
export type Row=SetData & {done:boolean;customWeight?:boolean};
export function editSet(rows:Row[],i:number,patch:Partial<Row>) {
  let carry=Object.hasOwn(patch,"kg");
  return rows.map((row,j)=>{
    if(j===i)return {...row,...patch,...(carry?{customWeight:true}:{})};
    if(j<i||!carry)return row;
    if(row.done||row.customWeight){carry=false;return row}
    return {...row,kg:patch.kg,...((patch.load??rows[i].load)?{load:patch.load??rows[i].load}:{})}
  })
}

// Keep out-of-order records from older drafts, including gaps left by undo.
export function setView(rows:Row[]) {
 const current=rows.findIndex(row=>!row.done);
 const next=current<0?-1:rows.findIndex((row,i)=>i>current&&!row.done);
 const logged=rows.flatMap((row,i)=>row.done?[i]:[]);
 return {current,next,logged};
}
export function validSet(row:Pick<Row,"kg"|"reps">){
 return Number.isInteger(row.reps)&&row.reps>=1&&row.reps<=999&&
        (row.kg==null||(Number.isFinite(row.kg)&&row.kg>=0&&row.kg<=2000));
}
export function nextMovement(moves:{id:number}[],data:Record<number,Row[]>,from?:number) {
 const index=moves.findIndex(m=>m.id===from);
 const order=index<0?moves:[...moves.slice(index),...moves.slice(0,index)];
 return order.find(m=>data[m.id].some(row=>!row.done))?.id;
}
