import {regions,primary,regionKeywords} from "./muscles";
export const parts = ["胸部","手臂","背部","肩部","臀腿","核心"];
export const muscleNames = ["胸大肌","肱二头肌、肱三头肌","背阔肌、斜方肌等","三角肌","臀肌和腿部肌群","腹肌及躯干稳定肌"];
export const gear = ["徒手","哑铃","健身房"];
export const weeks = ["一","二","三","四","五","六","日"];
export type Move = {id:number; name:string; part:number; level:number; kit:string; reps:number; unit:string; cues:string[]; warning:string; demo?:string; aliases?:string; photo:number};
function ex(id:number,name:string,part:number,level:number,kit:string,reps:number,steps:string,warning:string,demo?:string,unit="次",photo=id):Move {
  return {id,name,part,level,kit,reps,cues:steps.split("|"),warning,demo,unit,photo}
}
export const mayo="https://www.mayoclinic.org/zh-hans/healthy-lifestyle/fitness/";
export const exercises = [
ex(0,"哑铃卧推",0,2,"哑铃、训练凳",10,"仰卧在平凳上，双脚踩稳地面，肩胛骨轻轻向后收。|双手持哑铃放在胸部两侧，手腕对齐手肘，前臂接近竖直。|呼气推起，双臂接近伸直，再吸气缓慢下放。","先用轻重量熟悉轨迹。不要让手肘过度下沉，也不要弹起哑铃。","chest-press/vid-20084677"),
ex(1,"俯卧撑",0,0,"徒手",10,"双手略宽于肩，手掌撑地，收紧腹部。|保持头、背、髋在一条直线上，屈肘让胸部靠近地面。|双手向下推地，身体整体回到起始位置。","腰部不要下塌。暂时推不起来时，可以改为跪姿俯卧撑。"),
ex(2,"哑铃弯举",1,1,"哑铃",12,"站稳，双手持哑铃垂于身体两侧，掌心向前。|上臂贴近身体，屈肘把哑铃举向肩膀。|放慢速度，伸展手臂回到起点。","保持手腕自然伸直，不后仰借力。","biceps-curl/vid-20084675"),
ex(3,"上斜哑铃卧推",0,2,"哑铃、可调训练凳",10,"把凳背调到较低的上斜角度并锁稳，双脚踩实。|上背贴凳，哑铃放在上胸两侧，手腕与肘部对齐。|向上推起至手臂接近伸直，慢慢回到起点。","避免过度挺腰或耸肩。起身前把哑铃安全放回大腿上。"),
ex(4,"绳索下压",1,2,"龙门架、绳索",12,"把绳索扣在高位滑轮上，确认插销锁定，握住绳索两端。|上臂贴紧身体两侧，保持肩膀放松。|伸肘向下压绳，再缓慢屈肘还原。","不要借用上身下压的力量，控制配重回落，防止夹手。"),
ex(5,"单臂哑铃划船",2,2,"哑铃、训练凳",10,"一手扶稳训练凳，双脚错开，从髋部向前俯身。|另一手持铃，贴近身体将手肘拉向髋部。|控制哑铃回落，完成一侧再换边。","保持背部平直，避免转腰借力或过度耸肩。",undefined,"次/侧"),
ex(6,"坐姿哑铃推举",3,2,"哑铃、靠背凳",10,"坐稳并贴住靠背，双脚踩实，哑铃举到肩部两侧。|保持躯干稳定，向上推举到舒适高度。|控制下降，回到肩部高度。","避免为了推得更高而挺腰，肩关节不适时停止动作。"),
ex(7,"高脚杯深蹲",4,1,"哑铃",10,"双手稳稳托住一只哑铃，靠近胸前，双脚站稳。|屈髋屈膝，向下坐到能保持躯干稳定的深度。|脚掌均匀压地，站起还原。","膝盖朝脚尖方向，脚跟别离地。先掌握徒手深蹲再负重。"),
ex(8,"平板支撑",5,0,"徒手，可用瑜伽垫",25,"俯卧，肘部支撑在肩膀正下方，前臂贴地。|以前臂和脚尖为支点，抬起身体，收紧腹部与臀部。|保持头、背、髋在一条直线上，平稳呼吸。","一旦开始塌腰就结束这一组，也可以让膝盖着地降低难度。",undefined,"秒"),
ex(9,"徒手深蹲",4,0,"徒手",12,"双脚约与肩同宽，脚尖自然向外。|髋部向后移动，同时屈膝下蹲。|脚掌踩稳，伸髋伸膝站起。","保持背部自然，膝盖跟随脚尖，深度以能稳定控制为准。","squat/vid-20084663"),
ex(10,"后撤弓步",4,0,"徒手",8,"双脚与髋同宽站立，一脚向后迈一步。|屈膝降低重心，前脚掌及脚跟保持着地。|前腿发力站起，收回后脚，交替换边。","不要让前膝向内扣。需要时扶稳固定支撑物。",undefined,"次/侧"),
ex(11,"臀桥",4,0,"徒手，可用瑜伽垫",12,"仰卧屈膝，脚掌踩实，双手放于身体两侧。|呼气收紧臀部，抬起髋部至肩、髋、膝大致成一直线。|短暂停留，然后慢慢放下。","动作由臀部发力，避免靠腰部过度后伸抬高身体。"),
ex(12,"鸟狗式",2,0,"徒手，可用瑜伽垫",8,"四点跪撑，手掌在肩下，膝盖在髋下。|腹部收紧，慢慢向前伸一只手，同时向后伸对侧腿。|保持骨盆水平，缓慢收回，再换另一侧。","不要转动骨盆。动作不稳时先单独伸手或伸腿。",undefined,"次/侧"),
ex(13,"俯卧背伸",2,0,"徒手，可用瑜伽垫",8,"俯卧，额头朝地，双臂顺着身体两侧摆放或向前伸。|收紧腹部和臀部，将上胸轻轻抬离地面。|短暂停留后放低，恢复到起点。","动作幅度要小，视线向下，不要仰头或过度反弓腰部。"),
ex(14,"俯卧 Y 字上举",3,0,"徒手，可用瑜伽垫",10,"俯卧，双臂斜向前伸成 Y 形，拇指朝上。|肩胛骨向后下方轻收，双臂抬离地面少许。|缓缓放下，重复动作。","颈部保持放松，不要耸肩或靠腰部发力。"),
ex(15,"侧平板支撑",5,0,"徒手，可用瑜伽垫",20,"侧卧，前臂支撑，手肘位于肩膀下方。|抬起髋部，保持身体成直线，均匀呼吸。|缓慢放下身体，换到另一侧重复。","避免肩膀塌陷。可以屈膝以膝部支撑降低难度。",undefined,"秒/侧"),
ex(16,"卷腹",5,0,"徒手，可用瑜伽垫",12,"仰卧屈膝，脚掌贴地，双手交叉在胸前。|呼气收腹，将肩胛骨轻轻抬离垫子。|下背保持稳定，慢慢放下肩膀。","头颈顺着身体运动，不要用手拉头，也不需要完全坐起。"),
ex(17,"死虫式",5,0,"徒手，可用瑜伽垫",8,"仰卧，手臂指向上方，屈髋屈膝抬起双腿。|呼气，慢慢伸出一条腿，同时将对侧手臂向头顶方向放低。|保持腰背稳定，回到原位后交替。","腰部快要拱起时就停止延伸，先从短距离开始。",undefined,"次/侧"),
ex(18,"高位下拉",2,2,"高位下拉器",10,"调整压腿垫，双脚踩地，握距略宽于肩。|肩膀远离耳朵，手肘向下，把横杆拉向上胸。|保持躯干平稳，控制横杆上升。","横杆从面前经过，不拉到颈后。避免身体来回摆动。","lat-pull-down/vid-20084683"),
ex(19,"坐姿绳索划船",2,2,"坐姿划船器",10,"双脚踩稳踏板，膝部微屈，双手握把。|保持背部自然伸展，手肘向后，将握把拉向腹部。|慢慢伸臂还原，保持配重受控。","不要依赖大幅度后仰拉动配重，腰背保持稳定。"),
ex(20,"哑铃侧平举",3,1,"哑铃",12,"站稳，哑铃垂于身体两侧，肘部略弯。|双臂沿身体侧前方抬起，不超过肩部高度。|保持动作平缓，慢慢下放。","选轻重量，避免耸肩、甩动身体或突然放下哑铃。"),
ex(21,"器械腿举",4,2,"腿举机",10,"调好靠背和安全限位，腰背与臀部贴紧靠垫，双脚踏稳。|缓慢屈膝到骨盆仍能稳定的深度。|双脚均匀发力推回，双膝保留微屈。","首次使用请教练确认限位和锁扣。避免膝盖内扣或猛然锁死。"),
ex(22,"哑铃罗马尼亚硬拉",4,1,"哑铃",10,"持铃站立，双膝微屈，哑铃贴近大腿。|臀部向后移动，背部保持自然伸展，哑铃沿腿下放。|大腿后侧有牵拉感时，伸髋站起。","先用轻重量练习屈髋，背部开始变圆前就停止下放。"),
ex(23,"哑铃反向飞鸟",3,1,"哑铃",10,"屈髋俯身，双膝微屈，双臂自然下垂。|保持肘部微屈，双臂向侧后方打开。|到舒适高度后缓慢还原。","保持腰背稳定，避免挥动重物或耸肩。","reverse-fly/vid-20084679"),
ex(24,"哑铃地板卧推",0,1,"哑铃、地垫",10,"仰卧屈膝，脚掌着地，上臂贴地，前臂竖直。|收稳肩胛，双手把哑铃推至胸部上方。|缓慢下降至上臂轻触地面。","避免肘部撞击地面。选用能独立拿起和放下的轻重量。"),
ex(25,"跪姿俯卧撑",0,0,"徒手，可用瑜伽垫",10,"双手略宽于肩，膝盖撑在软垫上。|保持头、肩、髋与膝在一条直线上，屈肘降低身体。|推地回到起点。","收紧腹部，避免弯腰撅臀或头部前探。","modified-pushup/vid-20084674"),
ex(26,"窄距俯卧撑",1,0,"徒手",8,"双手放在肩膀下方，双腿后伸或跪姿支撑。|手肘靠近身体两侧，缓慢屈肘降低胸部。|平稳推回，感受上臂后侧发力。","手腕不适时停止，不必把双手紧贴。保持髋部稳定。",undefined,"次",1),
ex(27,"俯身哑铃划船",2,1,"哑铃",10,"双膝微屈，从髋部俯身，双手持哑铃自然下垂。|背部保持平直，手肘靠近身体向后拉。|在顶点稍停，缓慢下放。","不要弓背或摇摆借力，从轻重量开始。","bent-over-row/vid-20084680","次",24),
ex(28,"墙面俯卧撑",0,0,"徒手、稳固墙面",12,"面向墙壁站立，双手在胸部高度撑墙，略宽于肩。|脚掌踩稳，身体成直线，弯肘缓慢靠近墙。|双手将身体推离墙面。","确认墙面和鞋底防滑，用站姿远近调节难度。",undefined,"次",25),
ex(29,"站姿肩胛后缩",2,0,"徒手",12,"直立，屈肘让上臂靠近身体，肩膀自然下沉。|双肘缓缓向后，带动肩胛骨轻轻向中间靠拢。|停留片刻后放松回到起点。","不要耸肩或向前挺腰，活动范围以舒适为准。",undefined,"次",25),
ex(30,"靠墙滑臂",3,0,"徒手、稳固墙面",10,"背靠墙站立，屈肘使手臂呈 W 形。|缓慢将手臂沿墙面向上滑动，保持腹部收紧。|在舒适范围内滑回起点。","不需要强行让手背贴墙。抬起时避免挺腰和耸肩。",undefined,"次",25),
ex(31,"仰卧哑铃臂屈伸",1,1,"哑铃、地垫",10,"仰卧，双手握轻哑铃，手臂向上伸直。|上臂保持稳定，慢慢屈肘，使哑铃落到头部两侧。|伸肘回到起始位置。","握紧哑铃，保持手腕稳定，避开脸部正上方的下落路线。","triceps-extension/vid-20084676","次",24),
ex(32,"自阻力弯举",1,0,"徒手",10,"一侧上臂贴身，手心朝上，另一只手轻搭在前臂上。|屈肘的同时，另一只手施加轻微向下的阻力。|缓慢还原，做完一侧再换手。","保持手腕自然，阻力应平稳且可控，避免猛压肘关节。",undefined,"次/侧",25),
{...ex(33, "蝴蝶机夹胸", 0, 2, "蝴蝶机", 10, "调好座椅，让握把与胸中部同高，背部贴垫。|肘微屈，沿弧线向胸前合拢，停一下再缓慢打开。|控制回到起始位置，保持呼吸顺畅。", "不要把手肘拉到躯干后方硬撑，回程别让配重撞底。",undefined,"次",100),aliases:"胸大肌 坐姿夹胸 坐姿飞鸟 器械飞鸟 pec deck 蝴蝶夹胸 蝶机飞鸟 蝴蝶机飞鸟"},
{...ex(34, "坐姿器械推胸", 0, 2, "推胸机", 10, "调座椅至握把对准胸中部，脚掌踩实。|前臂顺着推力方向，把握把向前推出。|控制回到起始位置，保持呼吸顺畅。", "肩不前顶，肘不猛锁。",undefined,"次",100),aliases:"坐姿推胸 固定器械卧推 chest press"},
{...ex(35, "上斜器械推胸", 0, 2, "上斜推胸机", 10, "握把对准上胸，背靠斜垫。|沿器械轨道向前上方推。|控制回到起始位置，保持呼吸顺畅。", "保持臀部贴座，不用挺腰抬胸。",undefined,"次",100),aliases:"上胸 上斜推举"},
{...ex(36, "龙门架夹胸", 0, 2, "龙门架、双把手", 10, "滑轮调至胸高，前后站稳，肘微屈。|双手沿弧线在胸前靠拢。|控制回到起始位置，保持呼吸顺畅。", "保持肘角稳定，不要前冲借力。",undefined,"次",100),aliases:"绳索夹胸 平位夹胸 cable crossover"},
{...ex(37, "高位绳索夹胸", 0, 2, "龙门架", 10, "滑轮高于肩，向前迈一步站稳。|双手向斜下方合到下胸前。|控制回到起始位置，保持呼吸顺畅。", "不要耸肩或大幅俯身。",undefined,"次",100),aliases:"下胸 高到低夹胸"},
{...ex(38, "低位绳索夹胸", 0, 2, "龙门架", 10, "把滑轮降至低位，掌心斜向前。|向前上方画弧至上胸前。|控制回到起始位置，保持呼吸顺畅。", "不要仰腰或把手举过头。",undefined,"次",100),aliases:"上胸 低到高夹胸"},
{...ex(39, "杠铃卧推", 0, 2, "杠铃、卧推架", 6, "设好保护杆，在保护下仰卧，双脚踩实。|前臂保持接近竖直，杠铃缓降至胸前再推起。|控制回到起始位置，保持呼吸顺畅。", "全握杠铃，勿弹胸，独练避免力竭。",undefined,"次",100),aliases:"平板卧推 bench press"},
{...ex(40, "上斜杠铃卧推", 0, 2, "杠铃、上斜卧推架", 6, "设好保护杆，上背贴斜凳。|缓降至上胸前，再沿可控轨迹推起。|控制回到起始位置，保持呼吸顺畅。", "需要保护，避免杠铃靠近颈部。",undefined,"次",100),aliases:"上胸"},
{...ex(41, "史密斯卧推", 0, 2, "史密斯机、训练凳", 10, "调整凳位使杠落在胸前，设置限位。|旋开挂钩，沿轨道下放再平稳推起。|控制回到起始位置，保持呼吸顺畅。", "先用空杆确认轨迹和重新挂钩方式。",undefined,"次",100),aliases:"固定轨道卧推"},
{...ex(42, "哑铃飞鸟", 0, 1, "哑铃、训练凳", 10, "仰卧持轻哑铃，掌心相对。|肘微屈向两侧展开，再像抱球一样合拢。|控制回到起始位置，保持呼吸顺畅。", "上臂与躯干大致齐平即可。",undefined,"次",100),aliases:"平板飞鸟 哑铃夹胸"},
{...ex(43, "上斜哑铃飞鸟", 0, 1, "哑铃、上斜凳", 10, "斜靠凳面，双手举至胸上方。|微屈肘沿弧线打开再合拢。|控制回到起始位置，保持呼吸顺畅。", "使用轻重量，避免肩前侧过度牵拉。",undefined,"次",100),aliases:"上胸"},
{...ex(44, "哑铃挤压卧推", 0, 1, "哑铃、训练凳", 10, "仰卧，双手对握哑铃并使其相靠。|保持轻轻相挤，从胸前推起。|控制回到起始位置，保持呼吸顺畅。", "握稳哑铃，避免滑向脸部。",undefined,"次",100),aliases:"对握卧推"},
{...ex(45, "上斜俯卧撑", 0, 0, "徒手、固定高台", 10, "双手撑稳台面，脚向后退。|保持身体成直线，胸部向台沿靠近再推起。|控制回到起始位置，保持呼吸顺畅。", "台面必须牢固防滑。",undefined,"次",100),aliases:"高位俯卧撑"},
{...ex(46, "双杠臂屈伸", 0, 2, "双杠", 6, "直臂支撑，躯干稍前倾。|屈肘下沉至舒适深度，再推回。|控制回到起始位置，保持呼吸顺畅。", "先用辅助器械熟悉，肩前侧不适立即停止。",undefined,"次",100),aliases:"胸肌 下胸 dips"},
{...ex(47, "哑铃锤式弯举", 1, 1, "哑铃", 10, "站稳，掌心朝向身体两侧。|保持对握，屈肘将哑铃举向肩部。|控制回到起始位置，保持呼吸顺畅。", "不要用躯干甩动。",undefined,"次",101),aliases:"肱肌 肱二头肌 锤举 hammer curl"},
{...ex(48, "杠铃弯举", 1, 2, "杠铃", 6, "掌心向前握杠，上臂贴近身体。|屈肘举向胸前。|控制回到起始位置，保持呼吸顺畅。", "不要后仰或折腕。",undefined,"次",101),aliases:"肱二头肌 直杆弯举 弯臂举杠铃"},
{...ex(49, "曲杆弯举", 1, 2, "EZ 杠铃", 10, "沿曲杆斜角握紧，手腕自然。|上臂稳定，弯举至前臂接近上臂。|控制回到起始位置，保持呼吸顺畅。", "选手腕舒适的握距。",undefined,"次",101),aliases:"肱二头肌 EZ弯举"},
{...ex(50, "牧师凳弯举", 1, 2, "牧师凳、曲杆", 10, "调好座高，上臂贴稳斜垫。|屈肘向上拉起曲杆。|控制回到起始位置，保持呼吸顺畅。", "底部不要猛伸肘或反弹。",undefined,"次",101),aliases:"肱二头肌 斜托弯举 斯科特弯举"},
{...ex(51, "器械二头弯举", 1, 2, "弯举机", 10, "肘关节对准转轴，上臂贴垫。|弯举握把到舒适高度。|控制回到起始位置，保持呼吸顺畅。", "肩部不要向上提。",undefined,"次",101),aliases:"二头肌 二头机"},
{...ex(52, "绳索弯举", 1, 2, "龙门架、直杆", 10, "面向低滑轮，反握直杆站稳。|固定上臂，向肩前弯举。|控制回到起始位置，保持呼吸顺畅。", "不要移动肘部去追求高度。",undefined,"次",101),aliases:"二头 下位弯举"},
{...ex(53, "上斜哑铃弯举", 1, 1, "哑铃、上斜凳", 10, "背贴斜凳，手臂自然下垂。|掌心向前，屈肘上举。|控制回到起始位置，保持呼吸顺畅。", "不要主动把上臂向后拉。",undefined,"次",101),aliases:"二头"},
{...ex(54, "集中弯举", 1, 1, "哑铃、训练凳", 8, "坐姿，上臂内侧轻抵大腿内侧。|单手屈肘向肩部弯举。|控制回到起始位置，保持呼吸顺畅。", "不要用大腿顶起手肘。",undefined,"次/侧",101),aliases:"二头 单臂托臂弯举"},
{...ex(55, "反握杠铃弯举", 1, 2, "杠铃", 6, "掌心向下握轻杠，手腕保持平直。|固定上臂向上弯举。|控制回到起始位置，保持呼吸顺畅。", "手腕不要塌下。",undefined,"次",101),aliases:"前臂 正握弯举"},
{...ex(56, "坐姿腕弯举", 1, 1, "哑铃、训练凳", 10, "前臂放在大腿上，掌心向上，手腕悬空。|只用手腕小幅卷起哑铃。|控制回到起始位置，保持呼吸顺畅。", "轻重量，手指始终握牢。",undefined,"次",101),aliases:"前臂 屈腕"},
{...ex(57, "直杆下压", 1, 2, "龙门架、直杆", 10, "面对高位滑轮，掌心向下握杆。|上臂贴身，伸肘下压。|控制回到起始位置，保持呼吸顺畅。", "不要用肩背压下直杆。",undefined,"次",101),aliases:"三头 绳索下压"},
{...ex(58, "过顶绳索臂屈伸", 1, 2, "龙门架、绳索", 10, "背对滑轮，前后站稳，手在头后握绳。|上臂朝前上方，伸肘拉直绳索。|控制回到起始位置，保持呼吸顺畅。", "收紧腹部，避免腰部过伸。",undefined,"次",101),aliases:"三头 绳索颈后臂屈伸"},
{...ex(59, "哑铃过顶臂屈伸", 1, 1, "哑铃", 10, "坐稳，双手握牢一只轻哑铃举过头顶。|屈肘缓降至头后，再向上伸肘。|控制回到起始位置，保持呼吸顺畅。", "确认哑铃配重固定，肩不适时换下压。",undefined,"次",101),aliases:"三头 颈后臂屈伸"},
{...ex(60, "俯身哑铃臂屈伸", 1, 1, "哑铃", 10, "髋部折叠，上臂靠近躯干。|向后伸直手肘，上臂位置保持不变。|控制回到起始位置，保持呼吸顺畅。", "不要通过转肩甩起重量。",undefined,"次",101),aliases:"三头 哑铃后踢"},
{...ex(61, "坐姿器械臂屈伸", 1, 2, "三头下压机", 10, "坐稳，双手握住身体两侧把手。|伸肘压下把手。|控制回到起始位置，保持呼吸顺畅。", "肩部保持下沉，避免肩头向前滚。",undefined,"次",101),aliases:"三头 坐姿下压"},
{...ex(62, "引体向上", 2, 2, "单杠", 6, "正握稳固单杠，双手略宽于肩。|肩胛下沉，肘向下拉使身体升高。|控制回到起始位置，保持呼吸顺畅。", "不要摆腿借力或伸脖子够杠。",undefined,"次",102),aliases:"背阔肌 正手引体 pull up"},
{...ex(63, "反手引体向上", 2, 2, "单杠", 6, "掌心向自己，握距约肩宽。|屈肘将胸口拉向杠。|控制回到起始位置，保持呼吸顺畅。", "手腕或肘不适时改中立握。",undefined,"次",102),aliases:"背阔肌 chin up"},
{...ex(64, "辅助引体向上", 2, 2, "辅助引体机", 6, "选择足够的辅助量，按机身提示踏上或跪上辅助垫。|向下拉肘，身体平稳上升。|控制回到起始位置，保持呼吸顺畅。", "上下器械时扶稳，记录的是助力重量。",undefined,"次",102),aliases:"背阔肌 助力引体 助力"},
{...ex(65, "窄握高位下拉", 2, 2, "高位下拉器、V 把", 10, "固定大腿，掌心相对握把。|手肘贴近身体，把手拉向上胸。|控制回到起始位置，保持呼吸顺畅。", "不要大幅后仰。",undefined,"次",102),aliases:"背阔肌 对握下拉"},
{...ex(66, "直臂下拉", 2, 2, "龙门架、直杆", 10, "面对高滑轮，髋部微屈，肘微弯。|保持肘角，沿弧线拉至大腿前。|控制回到起始位置，保持呼吸顺畅。", "不要弓腰借力。",undefined,"次",102),aliases:"背阔肌 绳索直臂下压"},
{...ex(67, "单臂高位下拉", 2, 2, "龙门架、单把手", 8, "单膝跪稳，单手握上方把手。|把手肘拉向同侧髋部。|控制回到起始位置，保持呼吸顺畅。", "不要侧弯身体。",undefined,"次/侧",102),aliases:"背阔肌 单边下拉"},
{...ex(68, "杠铃俯身划船", 2, 2, "杠铃", 6, "髋部后移，屈膝俯身，脊柱中立。|把杠拉向腹部，肘向后走。|控制回到起始位置，保持呼吸顺畅。", "保持躯干角度，避免靠挺腰甩起。",undefined,"次",102),aliases:"杠铃划船 背阔肌"},
{...ex(69, "T 杠划船", 2, 2, "T 杠划船机", 10, "站稳后屈髋握把，躯干稳定。|把手拉向下胸腹部。|控制回到起始位置，保持呼吸顺畅。", "小重量起步，勿弓背。",undefined,"次",102),aliases:"T杆划船 地雷管划船"},
{...ex(70, "胸托器械划船", 2, 2, "坐姿划船机", 10, "调好胸垫，双脚踩稳。|胸口贴垫，肘向后拉。|控制回到起始位置，保持呼吸顺畅。", "回程不要耸肩或离开胸垫。",undefined,"次",102),aliases:"固定器械划船 坐姿划船"},
{...ex(71, "上斜凳哑铃划船", 2, 1, "哑铃、上斜凳", 10, "俯卧贴靠上斜凳，双臂垂下。|肘向后拉，哑铃靠近肋骨。|控制回到起始位置，保持呼吸顺畅。", "胸部不要离开凳面。",undefined,"次",102),aliases:"胸托划船"},
{...ex(72, "坐姿宽握划船", 2, 2, "低位划船器、长杆", 10, "双脚踩稳，正握长杆。|肘略外展，拉向下胸。|控制回到起始位置，保持呼吸顺畅。", "不要靠身体大幅后倒。",undefined,"次",102),aliases:"上背 绳索划船"},
{...ex(73, "哑铃耸肩", 2, 1, "哑铃", 10, "两手持铃置于体侧，头颈中立。|双肩向上提起，短暂停留。|控制回到起始位置，保持呼吸顺畅。", "不要绕肩或前伸头部。",undefined,"次",102),aliases:"斜方肌"},
{...ex(74, "罗马椅背伸", 2, 2, "罗马椅", 10, "髋部略高于支撑垫，固定双脚。|从髋部折叠，再伸髋至身体成直线。|控制回到起始位置，保持呼吸顺畅。", "顶端不要反弓腰。",undefined,"次",102),aliases:"山羊挺身 下背 竖脊肌"},
{...ex(75, "反向划船", 2, 2, "固定低杠", 10, "确认杠杆固定，仰身握杠，脚跟着地。|身体成直线，把胸口拉向杠。|控制回到起始位置，保持呼吸顺畅。", "不要塌腰，屈膝可减小难度。",undefined,"次",102),aliases:"澳式引体 自重划船"},
{...ex(76, "反向蝴蝶机飞鸟", 3, 2, "蝴蝶机", 10, "将把手调到反向飞鸟挡，面向靠垫坐好，握把与肩同高。|保持肘微屈，双臂向两侧打开至接近躯干平面。|控制回到起始位置，保持呼吸顺畅。", "不要猛夹肩胛或耸肩。",undefined,"次",103),aliases:"后束 反向夹胸 反向飞鸟 reverse pec deck"},
{...ex(77, "坐姿器械推肩", 3, 2, "推肩机", 10, "调座位至握把约在耳旁，背部贴垫。|肘略在身前，沿轨道上推。|控制回到起始位置，保持呼吸顺畅。", "保持腰背稳定，不强求下放深度。",undefined,"次",103),aliases:"肩推 坐姿推举"},
{...ex(78, "器械侧平举", 3, 2, "侧平举机", 10, "调座椅，使上臂稳贴支垫。|向两侧抬肘至舒适高度。|控制回到起始位置，保持呼吸顺畅。", "不要顶肩或弹起配重。",undefined,"次",103),aliases:"中束 飞肩机"},
{...ex(79, "绳索侧平举", 3, 2, "龙门架、单把手", 8, "侧身站在低位滑轮旁，远侧手握把。|手肘微屈，向侧前方举起。|控制回到起始位置，保持呼吸顺畅。", "不要通过侧倾借力。",undefined,"次/侧",103),aliases:"中束 侧平拉"},
{...ex(80, "绳索面拉", 3, 2, "龙门架、绳索", 10, "滑轮与面部同高，双手握住绳端。|把绳端分开，拉向脸颊两侧。|控制回到起始位置，保持呼吸顺畅。", "使用轻阻力，避免接头碰脸。",undefined,"次",103),aliases:"后束 face pull"},
{...ex(81, "站姿杠铃推举", 3, 2, "杠铃、深蹲架", 6, "从架上取杠至肩前，双脚踩稳。|让杠靠近面前垂直推至头顶。|控制回到起始位置，保持呼吸顺畅。", "避免腰部反弓，先用轻杆熟悉轨迹。",undefined,"次",103),aliases:"实力推 军事推举 OHP"},
{...ex(82, "史密斯推肩", 3, 2, "史密斯机、靠背凳", 10, "调整凳位，设好限位，轨道在面前。|前臂竖直，沿轨道推起。|控制回到起始位置，保持呼吸顺畅。", "勿做颈后下放。",undefined,"次",103),aliases:"史密斯推举"},
{...ex(83, "哑铃前平举", 3, 1, "哑铃", 10, "站直，轻哑铃置于大腿前。|肘微屈向前抬至肩高以内。|控制回到起始位置，保持呼吸顺畅。", "避免后仰甩起。",undefined,"次",103),aliases:"前束"},
{...ex(84, "阿诺德推举", 3, 1, "哑铃、训练凳", 10, "坐稳，掌心朝向自己，铃在肩前。|边上推边自然转至掌心向前。|控制回到起始位置，保持呼吸顺畅。", "肩部转动不适时改中立握推举。",undefined,"次",103),aliases:"阿诺德肩推"},
{...ex(85, "绳索反向飞鸟", 3, 2, "龙门架、双把手", 10, "滑轮调至肩高，左右手交叉握对侧把手。|肘微屈向外展开。|控制回到起始位置，保持呼吸顺畅。", "保持躯干稳定，别向后猛拉。",undefined,"次",103),aliases:"后束 交叉反向飞鸟"},
{...ex(86, "侧卧哑铃外旋", 3, 1, "哑铃、地垫", 8, "侧卧，上侧肘弯成直角，贴近肋骨。|肘保持不动，前臂向上转动。|控制回到起始位置，保持呼吸顺畅。", "使用极轻重量，避免身体后翻。",undefined,"次/侧",103),aliases:"肩袖 外旋"},
{...ex(87, "折刀俯卧撑", 3, 0, "徒手", 10, "双手撑地，抬髋呈倒 V 形。|弯肘使头缓慢靠近双手前方，再推回。|控制回到起始位置，保持呼吸顺畅。", "不要让头部承担体重。",undefined,"次",103),aliases:"派克俯卧撑 pike push up"},
{...ex(88, "哈克深蹲", 4, 2, "哈克机", 10, "踩稳踏板，肩背贴垫，确认安全挡。|膝盖沿脚尖方向屈伸，脚跟踩实。|控制回到起始位置，保持呼吸顺畅。", "全程背贴靠垫，膝盖不要猛锁。",undefined,"次",104),aliases:"股四头肌 hack squat"},
{...ex(89, "杠铃深蹲", 4, 2, "杠铃、深蹲架", 6, "设好保护杆，杠放在上背肌肉上。|屈髋屈膝下蹲，脚掌均匀发力站起。|控制回到起始位置，保持呼吸顺畅。", "不要把杠压在颈椎上，先练空杆。",undefined,"次",104),aliases:"后蹲 股四头肌 臀大肌 squat"},
{...ex(90, "史密斯深蹲", 4, 2, "史密斯机", 10, "设好限位，脚掌踩实，空杆试好站位。|屈膝下蹲再沿轨道站起。|控制回到起始位置，保持呼吸顺畅。", "不要让脚跟抬离地面。",undefined,"次",104),aliases:"固定轨道深蹲"},
{...ex(91, "坐姿腿屈伸", 4, 2, "腿屈伸机", 10, "膝对准转轴，滚垫放在小腿下端。|伸膝抬起滚垫，顶端稍停。|控制回到起始位置，保持呼吸顺畅。", "不要甩腿或猛锁膝。",undefined,"次",104),aliases:"股四头肌 踢腿 伸腿机 腿伸展"},
{...ex(92, "坐姿腿弯举", 4, 2, "腿弯举机", 10, "膝对准转轴，压垫固定大腿。|脚跟向下向后勾，屈膝收紧腿后侧。|控制回到起始位置，保持呼吸顺畅。", "臀部保持贴座，不要前滑。",undefined,"次",104),aliases:"腘绳肌 腿后侧 坐姿腿屈曲"},
{...ex(93, "俯卧腿弯举", 4, 2, "俯卧腿弯举机", 10, "俯卧，滚垫置于脚踝上方。|屈膝把脚跟拉向臀部。|控制回到起始位置，保持呼吸顺畅。", "不要抬髋或挺腰。",undefined,"次",104),aliases:"腘绳肌 趴姿腿弯举"},
{...ex(94, "坐姿髋外展", 4, 2, "髋外展机", 10, "膝外侧贴住支垫，脚踩稳。|双腿向外打开再缓慢合回。|控制回到起始位置，保持呼吸顺畅。", "保持骨盆稳定，避免撞击限位。",undefined,"次",104),aliases:"臀中肌 外展机 开腿机"},
{...ex(95, "坐姿髋内收", 4, 2, "髋内收机", 10, "从舒适开度开始，大腿内侧贴垫。|双腿向中间夹拢。|控制回到起始位置，保持呼吸顺畅。", "不要强行扩大起始角度。",undefined,"次",104),aliases:"内收肌 夹腿机 大腿内侧"},
{...ex(96, "器械臀推", 4, 2, "臀推机", 10, "肩背靠垫，固定带压在髋部，双脚踩实。|脚掌发力伸髋至躯干与大腿成线。|控制回到起始位置，保持呼吸顺畅。", "顶端不要过伸腰椎。",undefined,"次",104),aliases:"臀大肌 臀桥机"},
{...ex(97, "杠铃臀推", 4, 2, "杠铃、固定长凳、护垫", 6, "上背靠稳长凳，杠垫置于髋折痕。|双脚踩稳，将髋部向上推。|控制回到起始位置，保持呼吸顺畅。", "固定凳子，杠不要压在腹部。",undefined,"次",104),aliases:"臀大肌 hip thrust"},
{...ex(98, "绳索后踢腿", 4, 2, "龙门架、脚踝带", 8, "系好低滑轮脚踝带，双手扶稳。|保持骨盆朝前，单腿向后伸髋。|控制回到起始位置，保持呼吸顺畅。", "不要靠挺腰增加动作幅度。",undefined,"次/侧",104),aliases:"臀大肌 臀后踢"},
{...ex(99, "杠铃罗马尼亚硬拉", 4, 2, "杠铃", 6, "站立持杠，膝微屈。|向后送髋，杠贴腿下移，随后伸髋站起。|控制回到起始位置，保持呼吸顺畅。", "背部保持中立，不追求杠铃触地。",undefined,"次",104),aliases:"RDL 腘绳肌 臀大肌"},
{...ex(100, "传统硬拉", 4, 2, "杠铃、杠铃片", 10, "杠在足中部上方，屈髋屈膝握杠，收紧躯干。|蹬地并伸髋，杠贴腿上移至站直。|控制回到起始位置，保持呼吸顺畅。", "先由教练确认起始姿势，不猛拽或后仰。",undefined,"次",104),aliases:"杠铃硬拉 deadlift"},
{...ex(101, "相扑硬拉", 4, 2, "杠铃、杠铃片", 10, "双脚宽站，膝盖对准脚尖，手在双腿内握杠。|脚掌蹬地，伸膝伸髋站起。|控制回到起始位置，保持呼吸顺畅。", "按髋部舒适度选站距，避免膝内扣。",undefined,"次",104),aliases:"宽距硬拉"},
{...ex(102, "保加利亚分腿蹲", 4, 1, "哑铃、稳固低凳", 8, "后脚搭稳低凳，前脚踩实，可先空手。|前腿屈膝下蹲，再用前脚蹬地站起。|控制回到起始位置，保持呼吸顺畅。", "先保证平衡，再增加重量。",undefined,"次/侧",104),aliases:"单腿蹲 保加利亚深蹲"},
{...ex(103, "哑铃行走弓步", 4, 1, "哑铃", 8, "持铃垂于体侧，向前迈步。|前脚踩稳后下蹲，起身换腿向前。|控制回到起始位置，保持呼吸顺畅。", "保持左右脚间距，避免走成一条线。",undefined,"次/侧",104),aliases:"箭步蹲 农夫弓步"},
{...ex(104, "哑铃登阶", 4, 1, "哑铃、稳固踏台", 8, "一脚完全踩住低踏台。|上方腿蹬起身体，再缓慢下台。|控制回到起始位置，保持呼吸顺畅。", "避免后脚跳起借力。",undefined,"次/侧",104),aliases:"台阶上步"},
{...ex(105, "哑铃相扑深蹲", 4, 1, "哑铃", 10, "双脚略宽于肩，两手持铃于腿间。|膝盖跟随脚尖下蹲后站起。|控制回到起始位置，保持呼吸顺畅。", "避免强行外八。",undefined,"次",104),aliases:"宽距深蹲 内收肌"},
{...ex(106, "站姿提踵", 4, 0, "徒手", 10, "扶稳支撑，双脚平行站立。|抬起脚跟，顶端停稳再放下。|控制回到起始位置，保持呼吸顺畅。", "不要弹震或脚踝外翻。",undefined,"次",104),aliases:"小腿 腓肠肌 提脚跟"},
{...ex(107, "坐姿提踵", 4, 2, "坐姿提踵机", 10, "前脚掌踩稳，大腿下端固定在垫下。|抬高脚跟，控制下放。|控制回到起始位置，保持呼吸顺畅。", "压垫不要直接压在膝盖上。",undefined,"次",104),aliases:"小腿 比目鱼肌 负重踮脚 负重提踵 器械提踵"},
{...ex(108, "单腿臀桥", 4, 0, "徒手、地垫", 8, "仰卧屈膝，一脚踩地，另一腿抬起。|单脚蹬地抬髋，骨盆保持水平。|控制回到起始位置，保持呼吸顺畅。", "不要转髋代偿。",undefined,"次/侧",104),aliases:"臀大肌"},
{...ex(109, "靠墙静蹲", 4, 0, "徒手、墙面", 20, "背靠墙，双脚向前适当迈出。|沿墙滑到舒适高度，保持呼吸。|控制回到起始位置，保持呼吸顺畅。", "不要滑到无法平稳站起的位置。",undefined,"秒",104),aliases:"静力蹲 股四头肌"},
{...ex(110, "侧弓步", 4, 0, "徒手", 8, "向一侧跨步，脚掌着地。|屈膝坐髋，另一腿伸展，再蹬地回中。|控制回到起始位置，保持呼吸顺畅。", "屈膝侧脚跟不要抬起。",undefined,"次/侧",104),aliases:"侧蹲 内收肌"},
{...ex(111, "器械卷腹", 5, 2, "卷腹机", 10, "调节座椅，固定双脚，胸前贴垫。|呼气让肋骨靠近骨盆，控制回程。|控制回到起始位置，保持呼吸顺畅。", "不要用手臂拉扯把手。",undefined,"次",105),aliases:"腹直肌 坐姿卷腹"},
{...ex(112, "跪姿绳索卷腹", 5, 2, "龙门架、绳索", 10, "跪在高滑轮前，绳端放在头两侧。|呼气卷起躯干，肋骨靠近骨盆。|控制回到起始位置，保持呼吸顺畅。", "保持髋部相对固定，避免拉头。",undefined,"次",105),aliases:"腹直肌 高位卷腹"},
{...ex(113, "悬垂举膝", 5, 2, "单杠", 10, "握稳单杠，肩带保持稳定。|屈膝抬腿并轻卷骨盆。|控制回到起始位置，保持呼吸顺畅。", "不靠前后摆动，握力不足及时下杠。",undefined,"次",105),aliases:"悬挂屈膝举腿 腹直肌"},
{...ex(114, "双杠支撑举膝", 5, 2, "举腿架", 6, "前臂放稳，背部贴垫。|缓慢提膝向胸前靠近。|控制回到起始位置，保持呼吸顺畅。", "保持肩下沉，回程不甩腿。",undefined,"次",105),aliases:"罗马椅举腿 屈膝举腿"},
{...ex(115, "仰卧举腿", 5, 0, "徒手、地垫", 10, "仰卧，膝盖微屈，腰腹稳定。|双腿抬起后缓慢降低。|控制回到起始位置，保持呼吸顺畅。", "腰部开始拱起就停止下放。",undefined,"次",105),aliases:"抬腿 下腹"},
{...ex(116, "反向卷腹", 5, 0, "徒手、地垫", 10, "仰卧，髋膝各弯约直角。|缓慢卷起骨盆，让尾骨略离地。|控制回到起始位置，保持呼吸顺畅。", "避免靠甩腿抬髋。",undefined,"次",105),aliases:"下腹 腹直肌"},
{...ex(117, "自行车卷腹", 5, 0, "徒手、地垫", 8, "仰卧，手轻放耳旁，屈膝抬腿。|胸廓转向对侧膝，左右交替。|控制回到起始位置，保持呼吸顺畅。", "不要用手扳头。",undefined,"次/侧",105),aliases:"空中蹬车 腹斜肌"},
{...ex(118, "登山跑", 5, 0, "徒手", 20, "高位平板支撑，双手位于肩下。|保持髋部稳定，交替向前提膝。|控制回到起始位置，保持呼吸顺畅。", "动作失控时减速。",undefined,"秒",105),aliases:"登山者 mountain climber"},
{...ex(119, "帕洛夫抗旋转推", 5, 2, "龙门架、单把手", 8, "侧对滑轮，双手将握把放在胸前。|双手向前推出，身体保持朝前。|控制回到起始位置，保持呼吸顺畅。", "避免被绳索拉着转身。",undefined,"次/侧",105),aliases:"抗旋转 Pallof press"},
{...ex(120, "绳索伐木", 5, 2, "龙门架", 8, "侧对高滑轮，双手握住把手。|手臂随胸髋转向对侧髋旁，脚掌自然转动。|控制回到起始位置，保持呼吸顺畅。", "轻阻力，避免固定骨盆猛扭腰。",undefined,"次/侧",105),aliases:"砍木 腹斜肌"},
{...ex(121, "跪姿健腹轮", 5, 2, "健腹轮、地垫", 10, "双膝跪垫，轮子放在肩下。|收紧腹部短距离向前滚，再控制拉回。|控制回到起始位置，保持呼吸顺畅。", "腰部下塌前就回收。",undefined,"次",105),aliases:"腹肌轮 腹轮"},
{...ex(122, "平板支撑交替碰肩", 5, 0, "徒手", 8, "高位支撑，脚略分开。|单手触碰对侧肩再换手。|控制回到起始位置，保持呼吸顺畅。", "避免左右晃髋。",undefined,"次/侧",105),aliases:"摸肩 抗旋转"},
{...ex(123, "熊爬支撑", 5, 0, "徒手", 20, "四点跪姿，手在肩下，膝在髋下。|脚尖点地，膝盖略离地保持。|控制回到起始位置，保持呼吸顺畅。", "背部保持平直，自然呼吸。",undefined,"秒",105),aliases:"熊式支撑"}
];
// kg remains the comparable total for barbells, irrespective of input mode.
export type Load = {mode:"direct"|"plates";bar:number;increment:number};
export type SetData = {reps:number;kg?:number;load?:Load};
// In a log only, reps === 0 denotes a quick note and sets === 0 means unreported.
export type Step = {roughMinutes?:number,id:number,sets:number,reps:number,details?:SetData[]};
export type Slot = {day:number, moves:Step[]};
export type Effort = "light"|"normal"|"hard";
export type WeeklyPlan = {minutes?:number,effort?:Effort,targets?:string[],start:string,level:number,groups:number[],slots:Slot[],sets:number};
export type Plan = WeeklyPlan & {pack?:"lune",previousWeek?:WeeklyPlan,exceptions?:Record<string,Step[]>,lastChange?:Record<string,Step[]|null>};
export type Entry = {effort?:Effort,ended?:string,date:string,groups:number[],minutes:number,note:string,moves:Step[]};
export type Journal = {plan:Plan,logs:Record<string,Entry>};
export const pad=(x:number)=>String(x).padStart(2,"0");
export const todayKey=()=> new Date(Date.now()+28800000).toISOString().slice(0,10);
export const at=(k:string)=>new Date(k+'T12:00:00Z');
export function shift(k:string,n:number) {return new Date(at(k).getTime()+n*86400000).toISOString().slice(0,10)}
export function monthShift(k:string,n:number) {const d=at(k.slice(0,7)+"-01"); d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)}
export const wd=(k:string)=>(at(k).getUTCDay()+6)%7;
export const dayStr=(k:string)=>Number(k.slice(5,7))+"月"+Number(k.slice(-2))+"日";
export const yearMonth=(k:string)=>k.slice(0,4)+"年"+Number(k.slice(5,7))+"月";
export const weekStart=(k:string)=>shift(k,-wd(k));
export function slotFor(p:Plan,k:string):Slot|undefined{
  const override=p.exceptions?.[k];
  if(override)return override.length?{day:wd(k),moves:override}:undefined;
  return weeklySlot(p,k);
}
export function weeklySlot(p:Plan,k:string):Slot|undefined{
  const week=k<p.start?p.previousWeek:p;
  return week&&k>=week.start?week.slots.find(x=>x.day===wd(k)):undefined;
}
export const groupList=(moves:Step[])=>Array.from(new Set(moves.map(m=>exercises[m.id].part)));
export const title=(g:number[])=>g.length===6?"全身训练":g.length===1?parts[g[0]]+"训练":g.map(x=>parts[x]).join(" + ");
// Estimates include setup and a short warm-up. A single-sided rep is
// repeated for the other side. Timed exercises are already in seconds.
export function coolFor(moves:Step[]):"upper"|"lower"|"full"{
  const groups=groupList(moves);
  return groups.includes(4)?groups.some(g=>g<4)?"full":"lower":groups.some(g=>g<4)?"upper":"full";
}
const heavy=new Set([39,0,6,62,64,100,90,102]);
export const restSeconds=(id:number)=>exercises[id].part===5?45:heavy.has(id)?150:90;
export function duration(moves:Step[],pack?:Plan["pack"]){
  if(!moves.length)return 0;
  // Lune includes the actual guided mobility sequences and a light ramp-up.
  const guided=pack==="lune",cool=coolFor(moves);
  let seconds=guided?360+(moves.some(m=>exercises[m.id].part!==5)?300:0)
    +(cool==="upper"?100:cool==="lower"?120:220):300;
  for(const m of moves){
    const unit=exercises[m.id].unit;
    const work=m.reps*(unit.startsWith("秒")?1:3)*(unit.includes("侧")?2:1);
    const core=exercises[m.id].part===5;
    const setup=guided?(core?15:75):40;
    const rest=guided?restSeconds(m.id):90;
    seconds+=setup+work*m.sets+Math.max(0,m.sets-1)*rest;
  }
  return Math.ceil(seconds/60);
}
export const step=(id:number,sets=2):Step=>({id,sets,reps:exercises[id].reps});
export function dayChoices(day:number,n:number) {
  return Array.from({length:n},(_,i)=>(day+Math.floor(i*7/n))%7);
}
const starters=[0,33,3,1,2,4,47,18,5,19,6,20,76,7,22,21,11,10,9,8,17,16,15,24,27,31,14,12,25,26,28,29,30,13,32];
const priority=[...new Set([...starters,...exercises.map(e=>e.id)])];
const legacy:Record<number,string>={0:"平板哑铃卧推",1:"掌上压 push up",2:"二头肌",4:"三头肌 龙门架",5:"单臂划船",6:"肩推",7:"杯式深蹲",8:"plank",18:"背阔肌 lat pulldown",19:"龙门架 低位划船",20:"中束",21:"倒蹬 蹬腿机 腿推 leg press",22:"RDL 腘绳肌",23:"后束"};
const normalize=(s:string)=>s.toLowerCase().replace(/[\s-]/g,"");
const searchIndex=exercises.map(m=>normalize([m.name,m.kit,parts[m.part],...primary(m.id).map(regionKeywords),m.aliases||"",legacy[m.id]||"",m.kit.includes("龙门架")?"滑轮 绳索 cable":"",m.kit.includes("史密斯")?"smith":"",m.kit.includes("机")?"固定器械":"",m.part===5?"腹肌":""].join(" ")));
export function findMoves(keyword:string,filter=-1,kit=-1,maxGear=2,target=''){
 const terms=keyword.trim().toLowerCase().split(/\s+/).map(normalize);
 return exercises.filter(m=>m.level<=maxGear&&(!target||primary(m.id).includes(target))&&(filter<0||m.part===filter)&&(kit<0||m.level===kit)&&terms.every(t=>searchIndex[m.id].includes(t)));
}
export const targetList=(moves:Step[])=>[...new Set(moves.flatMap(m=>primary(m.id)))];
export function compatibleTargets(groups:number[],level:number,targets:string[]){
  return groups.flatMap(g=>regions[g].filter(name=>targets.includes(name)&&
    exercises.some(e=>e.part===g&&e.level<=level&&primary(e.id).includes(name))));
}
export function generate(start:string,groups:number[],days:number[],level:number,sets:number,targets:string[]=[]):Plan {
  const selected=compatibleTargets(groups,level,targets);
  const blocks=days.map(()=>[] as number[]);
  groups.forEach((g,i)=>blocks[Math.floor(i*days.length/groups.length)].push(g));
  blocks.forEach((block,i)=>{if(!block.length)block.push(groups[i%groups.length])});
  if(groups.length<days.length) blocks.forEach((b,i)=>{b[0]=groups[i%groups.length]});
  const slots=days.map((day,i)=>{
    // Build one lane per parent group. A focus in one lane does not narrow the others.
    const pools=blocks[i].map(g=>{
      const focus=regions[g].filter(name=>selected.includes(name));
      const pool=priority.filter(id=>exercises[id].part===g && exercises[id].level<=level &&
        (!focus.length||primary(id).some(name=>focus.includes(name))));
      const offset=(blocks.slice(0,i).filter(b=>b.includes(g)).length*3)%pool.length;
      const rotated=[...pool.slice(offset),...pool.slice(0,offset)];
      // Favour main movers that cover the most remaining selections, with no duplicate exercise.
      const pending=new Set(focus),required:number[]=[];
      const coverage=(id:number)=>primary(id).filter(name=>pending.has(name)).length;
      while(pending.size){
        const id=rotated.reduce((best,n)=>coverage(n)>coverage(best)?n:best);
        required.push(id);
        primary(id).forEach(name=>pending.delete(name));
      }
      return {required:required.length,ids:[...required,...rotated.filter(n=>!required.includes(n))]};
    });
    const chosen:number[]=[];
    const usual=blocks[i].length===1?3:Math.max(5,blocks[i].length);
    const max=Math.min(15,Math.max(usual,pools.reduce((n,p)=>n+Math.max(1,p.required),0)));
    // Round robin gives each body part at least one slot before filling extra targets.
    for(let j=0;j<max && chosen.length<max;j++)for(const pool of pools){
      if(j<Math.max(1,pool.required)&&pool.ids[j]!==undefined&&chosen.length<max)chosen.push(pool.ids[j]);
    }
    for(let j=1;j<max && chosen.length<max;j++)for(const pool of pools){
      if(j>=pool.required&&pool.ids[j]!==undefined&&chosen.length<max)chosen.push(pool.ids[j]);
    }
    const ordered=blocks[i].flatMap(g=>chosen.filter(id=>exercises[id].part===g));
    return {day,moves:ordered.map(id=>step(id,sets))};
  });
  return {start,groups,slots,level,sets,...(selected.length?{targets:selected}:{})};
}
export const initial=(today:string)=>generate(today,[0,1,2,3,4,5],dayChoices(wd(today),3),2,3);
export function adjacent(plan:Plan) {
  return plan.slots.some(s=>plan.slots.some(t=>t.day===(s.day+1)%7 && groupList(s.moves).some(g=>groupList(t.moves).includes(g))));
}
