const photos = [
 ["DSC04310", "背后那束，猜猜给谁", "新郎背着粉色捧花，望向花拱门另一头的新娘"],
 ["DSC04242", "风负责掀头纱", "两人并肩站在草地上，白色头纱随风扬起"],
 ["DSC04384", "两个人挤一扇窗", "新人站在左侧拱窗前，右边的拱窗空着"],
 ["DSC04356", "今日捧花员：胡先生", "拱门下，新郎手拿捧花，新娘站在身旁"],
 ["DSC04394", "借我和花单独拍一张", "新娘穿着粉色衣裙坐在窗边，手中捧着花"],
 ["DSC04439", "这间小屋我俩看中了", "两人站在木屋门前，新娘穿着粉色礼服"],
 ["DSC04067", "长椅分你一半", "两人在水边的长椅上依偎，新娘戴着草帽"],
 ["DSC04150", "草帽也来吃喜酒", "新娘戴着草帽，独自站在水边栏杆旁"],
 ["DSC04464", "海鸥也要上镜", "夕阳下，新人站在海滩上，海鸥从上方飞过"],
 ["DSC04613", "头纱里说悄悄话", "两人在海边共披一层头纱，转头相望"]
];
const addresses = {groom:'浙江省诸暨市赵家镇上京村',bride:'浙江省诸暨市赵家镇陈家山村'};

const albums=[
 {id:'coast',name:'海边放风日',cover:9,items:[6,7,8,9]},
 {id:'garden',name:'花园碰个头',cover:0,items:[0,1,5]},
 {id:'windows',name:'靠窗那两位',cover:2,items:[2,3,4]}
];
function mapLink(side){
 return 'https://uri.amap.com/search?keyword='+encodeURIComponent(addresses[side])+'&city='+encodeURIComponent('诸暨市')
}

const sweets=[
  ['草莓奶糖','今天这颗甜的归你，洗碗归新郎。','#d47478'],
  ['桂花软糖','愿你惦记的人，刚好也给你留了个位子。','#be913b'],
  ['橘子汽水糖','今天的快乐冒泡了，开席时碰个杯吧！','#d98743'],
  ['薄荷夹心糖','给赶路来见我们的你，揣一口清清凉凉。','#649b84'],
  ['花生酥糖','这一桌的好菜，记得给最喜欢的那道再夹一筷子。','#af7752'],
  ['葡萄软糖','祝你喜欢的人和喜欢的菜，今天都在身边。','#967aaa']
 ];

function weddingCalendar(){
 const headers=['一','二','三','四','五','六','日'].map(d=>'<b>'+d+'</b>').join('');
 const cells=Array.from({length:28},(_,i)=>i===20?'<span class="wedding" aria-label="21日，婚礼">21 ♥</span>':'<span>'+(i+1)+'</span>').join('');
 return '<h2>2027 年 2 月</h2>'+'<div class="month">'+headers+cells+'</div><div class="calendarfoot"><b>♥ 21 日 · 星期日</b><button id="calendarMap" class="secondary">查看宴席</button></div>';
}
