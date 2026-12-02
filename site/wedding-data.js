const photos = [
 ['DSC04310','花拱门下'],['DSC04242','草地上的我们'],['DSC04384','窗前的光'],['DSC04356','捧花与礼服'],['DSC04394','花与窗影'],['DSC04439','小屋门前'],['DSC04067','海风来信'],['DSC04150','沿着海岸'],['DSC04464','日落时分'],['DSC04613','一起看海']
];
const addresses = {groom:'浙江省诸暨市赵家镇上京村',bride:'浙江省诸暨市赵家镇陈家山村'};

const albums=[
 {id:'coast',name:'海边',cover:9,items:[6,7,8,9]},
 {id:'garden',name:'花园',cover:0,items:[0,1,5]},
 {id:'windows',name:'窗边',cover:2,items:[2,3,4]}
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
