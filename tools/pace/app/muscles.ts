// Keep these six rows aligned with fitness.parts. This module is also used by
// the search index, so it must not import the exercise catalogue at runtime.
export const regions:string[][] = [
  ["胸大肌锁骨部", "胸大肌胸肋部"],
  ["肱二头肌", "肱三头肌", "肱肌", "前臂"],
  ["背阔肌", "斜方肌", "菱形肌", "竖脊肌"],
  ["三角肌前束", "三角肌中束", "三角肌后束", "肩袖肌群", "肩胛稳定肌"],
  ["股四头肌", "腘绳肌", "臀大肌", "臀中肌", "髋内收肌群", "小腿肌群"],
  ["腹直肌", "腹斜肌", "腹横肌", "髋屈肌群"]
];

const [
  [upper, chest],
  [biceps, triceps, brachialis, forearm],
  [lats, trap, rhomboid, erector],
  [front, lateral, rear, cuff, scapular],
  [quads, hamstrings, glute, hipAbductors, adductors, calves],
  [abs, obliques, deep, flexors],
] = regions;

const aliases: Record<string, string> = {
  [upper]:"上胸 锁骨头 上胸肌 upper chest",
  [chest]:"中胸 下胸 胸骨部 中下胸 chest",
  [biceps]:"二头 二頭 二头肌 biceps",
  [triceps]:"三头 三頭 三头肌 triceps",
  [brachialis]:"brachialis",
  [forearm]:"小臂 肱桡肌 腕屈肌 forearm",
  [lats]:"背阔 宽背 latissimus lats",
  [trap]:"斜方 上背 trapezius traps",
  [rhomboid]:"菱形 上背 中背 rhomboids",
  [erector]:"腰背 下背 脊柱伸肌 erector spinae",
  [front]:"肩前束 前三角 前三角肌 前肩 anterior deltoid",
  [lateral]:"肩中束 侧三角 侧肩 中三角肌 lateral deltoid",
  [rear]:"肩后束 后三角 后肩 后三角肌 posterior deltoid rear delt",
  [cuff]:"肩外旋 旋转肌袖 rotator cuff",
  [scapular]:"肩胛骨控制 肩胛稳定 scapular stability",
  [quads]:"股四头 大腿前侧 腿前侧 quadriceps quads",
  [hamstrings]:"腘绳 大腿后侧 腿后侧 股二头肌 hamstrings",
  [glute]:"臀部 翘臀 伸髋 gluteus maximus glutes",
  [hipAbductors]:"侧臀 臀小肌 髋外展 外展肌 臀部 gluteus medius",
  [adductors]:"腿内侧 大腿内侧 内收肌 adductors",
  [calves]:"小腿 腓肠肌 比目鱼肌 calves",
  [abs]:"腹肌 正面腹部 rectus abdominis abs",
  [obliques]:"腹肌 腹外斜肌 腹内斜肌 侧腹 腹斜 obliques",
  [deep]:"深层核心 深层腹肌 腹部稳定 transverse abdominis",
  [flexors]:"屈髋肌 髂腰肌 髋屈肌 hip flexors"
};
export function regionKeywords(s:string):string {
  return aliases[s] ? s+" "+aliases[s] : s;
}

// These are training emphases for the form described in fitness.ts, not a
// measurement of activation or growth. A set can cover more than one region.
// Reference: Cleveland Clinic arm and deltoid anatomy, ACE Exercise Library,
// and PubMed 20512064 (bench angle), 37458020 (Y), 25931677 (leg raises).
const tags = new Map<number,{main:string[];assist:string[]}>();
function tag(ids:number[],main:string[],assist:string[]=[]){
  for(const id of ids){
    if(tags.has(id))throw new Error("Duplicate muscle tags for movement "+id);
    tags.set(id,{main,assist});
  }
}

// Chest. The angles describe a bias within pectoralis major.
tag([0,24,34,39,41,44,46],[chest],[upper,front,triceps]);
tag([1,25,28,45],[chest],[front,triceps,scapular]);
tag([3,35,40],[upper],[chest,front,triceps]);
tag([33,36,37,42],[chest],[upper,front]);
tag([38,43],[upper],[chest,front]);

// Arms. Grip and elbow position distinguish the curl variations.
tag([2,32,48,49,50,51,52,53,54],[biceps],[brachialis,forearm]);
tag([4,31,57,58,59,60,61],[triceps]);
tag([26],[triceps],[chest,front]);
tag([47],[brachialis,forearm],[biceps]);
tag([55],[forearm,brachialis],[biceps]);
tag([56],[forearm]);

// Back. Straight-arm pulldowns do not require a curl.
tag([5,27],[lats],[rhomboid,rear,biceps,brachialis]);
tag([12],[erector],[deep,glute,obliques]);
tag([13,74],[erector],[glute,hamstrings]);
tag([18,62,63,64,65,67],[lats],[biceps,brachialis,forearm,trap]);
tag([66],[lats],[rear,triceps]);
tag([19,68,69,70,71,75],[lats,rhomboid],[trap,rear,biceps]);
tag([29],[rhomboid,trap]);
tag([72],[rhomboid,trap],[rear,lats,biceps]);
tag([73],[trap]);

// Shoulders. Keep scapular control drills separate from deltoid work.
tag([6,77,81,82,84],[front,lateral],[triceps,trap]);
tag([14,30],[scapular],[trap,cuff]);
tag([20,78,79],[lateral],[cuff,trap]);
tag([23,76,85],[rear],[rhomboid,trap]);
tag([80],[rear,cuff],[rhomboid,trap]);
tag([83],[front],[upper]);
tag([86],[cuff],[rear]);
tag([87],[front],[lateral,triceps,scapular]);

// Legs and hips.
tag([7,9,89,90],[quads,glute],[adductors,erector]);
tag([10,102,103,104],[quads,glute],[hipAbductors,hamstrings]);
tag([11,96,97,98],[glute],[hamstrings]);
tag([21,88],[quads],[glute,adductors]);
tag([22,99],[hamstrings,glute],[erector,forearm]);
tag([91],[quads]);
tag([92,93],[hamstrings],[calves]);
tag([94],[hipAbductors],[glute]);
tag([95],[adductors]);
tag([100],[glute,hamstrings],[quads,erector,forearm]);
tag([101],[glute,quads],[adductors,hamstrings,erector,forearm]);
tag([105,110],[quads,adductors],[glute,hipAbductors]);
tag([106,107],[calves]);
tag([108],[glute],[hipAbductors,hamstrings]);
tag([109],[quads],[glute]);

// Core. Hip flexion contributes to leg raises, even with pelvic control.
tag([8],[deep,abs],[obliques,glute]);
tag([15],[obliques],[deep,hipAbductors]);
tag([16,111,112],[abs],[obliques]);
tag([17],[deep],[abs,obliques]);
tag([113,114,115],[flexors,abs],[obliques]);
tag([116],[abs],[flexors,obliques]);
tag([117],[obliques,abs],[flexors]);
tag([118],[flexors,deep],[abs,obliques]);
tag([119,122],[obliques,deep],[abs]);
tag([120],[obliques],[deep,abs]);
tag([121],[abs,deep],[lats,obliques]);
tag([123],[deep],[abs,obliques,quads]);

// Never expose shared mutable arrays to sorting or UI state.
export function primary(id:number):string[] {return tags.get(id)?.main.slice()??[]}
export function secondary(id:number):string[] {return tags.get(id)?.assist.slice()??[]}
