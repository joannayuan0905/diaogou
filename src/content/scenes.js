// 五個場景 + 尾聲。玩家可見文字一律繁體中文。
// hotspot: { id, name, rect:[x,y,w,h], exit?, when?(g), look(g), use?: { itemId(g) } }
import { copyIntoEnvelope, penOnEnvelope, penOnNotebook } from './items.js';

const guardhouse = {
  id: 'guardhouse',
  title: '場景一　守衛亭',
  time: '現在・凌晨 02:58',
  filter: 'none',
  intro: [
    '凌晨兩點五十八分。物流倉儲，東側守衛亭。',
    '日光燈嗡嗡地響。收音機轉在地下電台，那首台語老歌又從頭唱一遍。',
    '曾萬福，六十四歲，夜班警衛。話少，手很穩。指節上是焊工留下的燙疤。',
  ],
  hotspots: [
    {
      id: 'window',
      name: '窗外',
      rect: [18, 30, 64, 52],
      look: (g) =>
        g.say('鈉燈把柏油路照成橘黃色。', '二十年前，這塊地是鋼構廠。他在這裡做了二十幾年。'),
    },
    {
      id: 'clock',
      name: '牆上的鐘',
      rect: [148, 26, 18, 18],
      look: (g) =>
        g.is('signed')
          ? g.say('兩點五十九分。', '秒針走得很慢，像在等什麼。')
          : g.say('兩點五十八分。三點要巡一次倉儲區，回來再簽到。'),
    },
    {
      id: 'radio',
      name: '收音機',
      rect: [104, 86, 22, 14],
      look: (g) => {
        if (g.tick('radio') === 0)
          g.say('地下電台。歌名他一直沒聽清楚，只聽得出是在唱一個沒有回來的人。');
        else g.say('主持人在賣藥酒。賣完了，同一首歌又從頭開始。');
      },
    },
    {
      id: 'thermos',
      name: '保溫杯',
      rect: [168, 82, 10, 18],
      look: (g) => g.say('廉價高山茶，泡到第三回，已經沒什麼味道了。', '杯子還燙手。'),
      use: {
        pen: (g) => {
          if (g.is('penWarm')) return g.say('筆已經溫過了。');
          g.set('penWarm');
          g.say(
            '你把筆尖浸進熱茶裡，轉了兩圈。',
            '一絲藍色的墨在茶裡散開，像一條很細的血管。',
            '筆尖溫了。',
          );
        },
      },
    },
    {
      id: 'logbook',
      name: '簽到簿',
      rect: [128, 92, 34, 9],
      look: (g) => {
        if (g.is('signed')) return g.say('今晚那一行也有了：03:17　曾萬福。', '墨水還沒乾。指尖一碰，就是一點藍。');
        if (g.tick('logbook') === 0)
          g.say(
            '巡邏簽到簿。',
            '每一頁、每一晚，在 03:17 那個時間，都多出一行簽名。',
            '曾萬福。筆跡是他自己的，一筆一畫都是。',
            '他從來沒在三點十七分簽過名。',
          );
        else g.say('翻回去：昨天、前天、上個月。', '03:17、03:17、03:17。', '他一直以為，那是阿賢走的時間。');
      },
      use: {
        pen: (g) => {
          if (g.is('signed')) return g.say('今晚已經簽過了。不，是「被」簽過了。');
          if (!g.is('penWarm'))
            return g.say('筆尖在紙上刮出一道白痕。沒水。', '天冷，墨凝住了。要讓筆尖暖一點。');
          g.set('signed');
          g.say(
            '你想在 03:00 那一格寫上名字。',
            '筆自己滑了下去。',
            '03:17　曾萬福',
            '墨水是濕的。牆上的鐘才兩點五十九分。',
          );
          g.lowerChain();
          g.say('監視器那邊，喀一聲。');
        },
      },
    },
    {
      id: 'drawer',
      name: '抽屜',
      rect: [130, 106, 38, 14],
      look: (g) => {
        if (g.tick('drawer') === 0) {
          g.say('抽屜裡有一支藍色原子筆，和一本巴掌大的小簿子。', '他把兩樣都拿出來。');
          g.give('pen');
          g.give('notebook');
        } else g.say('抽屜空了，只剩一股鐵鏽味。');
      },
    },
    {
      id: 'monitor',
      name: '監視器',
      rect: [188, 56, 54, 42],
      look: (g) => {
        g.say(
          '四分割畫面。一號門口，二號停車場，三號月台。',
          '四號是倉儲區。天花板上垂著一條吊鏈。',
          '倉庫裡沒有吊鏈。這裡從來沒裝過天車。',
          `吊鏈已經垂到第 ${g.state.chain} 節。`,
        );
        if (!g.is('signed')) {
          if (g.tick('monitor') === 0) g.say('每過一個整點，它就往下放一節。');
          return;
        }
        if (!g.has('notebook')) return g.say('他想起抽屜裡還有東西沒拿。');
        g.say('畫面的雜訊裡，浮出一片鋼構廠的牆。', '你湊近螢幕。雜訊漲上來，像潮水。');
        g.goto('factory');
      },
    },
  ],
};

const factory = {
  id: 'factory',
  title: '場景二　鋼構廠',
  time: '2005 年 11 月・記憶',
  filter: 'sepia(.35) saturate(1.15)',
  intro: [
    '鐵鏽味先回來，然後才是聲音。',
    '天車在頭頂嘎嘎地走。2005 年，鋼構廠還在。',
    '十一月。出事之前，還是之後？他分不清楚。',
  ],
  hotspots: [
    {
      id: 'crane',
      name: '天車',
      rect: [60, 12, 200, 14],
      look: (g) => g.say('黃色的天車橫在頭頂。控制盒的按鈕被手汗磨得看不出字。', '阿賢最常操作這台。'),
    },
    {
      id: 'chain',
      name: '吊鏈',
      rect: [146, 26, 16, 104],
      look: (g) => {
        const n = g.tick('pull');
        if (n === 0) {
          g.say('你拉了一把。吊鏈從天車裡吐出來，嘩啦啦落在腳邊。');
          g.emit('sfx', { name: 'chain' });
        } else if (n === 1) {
          g.say('再拉。還有。', '鏈子一環接一環，在地上堆成一座小山。', '天車裡不可能裝得下這麼多。');
          g.emit('sfx', { name: 'chain' });
        } else if (n === 2) {
          g.say('你沒有停手。', '鏈堆裡滾出一節斷開的鏈環。', '磨得發亮，薄得像指甲。他撿了起來。');
          g.give('link');
          g.emit('sfx', { name: 'chain' });
        } else g.say('吊鏈還在往下吐，很慢，不催你。');
      },
    },
    {
      id: 'checklist',
      name: '安全檢查表',
      rect: [34, 46, 34, 44],
      look: (g) => {
        if (g.tick('checklist') === 0) {
          g.set('sawChecklist');
          g.say(
            '吊具安全檢查表，2005 年 11 月。',
            '「吊鏈：正常 ✔」　檢查人：曾萬福。',
            '墨水是濕的。手指一抹，就是一道藍。',
            '他記得自己檢查過。他記得自己簽了。',
            '所以是他。是他漏看了。',
          );
        } else g.say('檢查日期寫的是 11 月 7 日。', '可是墨水濕得，像是今天晚上才寫上去的。');
      },
      use: {
        pen: (g) => g.say('筆尖一碰上去，那個勾就深了一點。', '你把筆抽開。'),
      },
    },
    {
      id: 'helmet',
      name: '舊安全帽',
      rect: [80, 58, 18, 14],
      when: (g) => !g.is('tookHelmet'),
      look: (g) => {
        g.set('tookHelmet');
        g.say(
          '釘子上掛著一頂舊安全帽，帽緣用奇異筆寫著「福」。是他自己的。',
          '拿起來的時候，裡面喀啦一聲。有東西。',
          '內襯縫得很死，手指伸不進去。',
        );
        g.give('helmet');
      },
    },
    {
      id: 'toolbox',
      name: '工具箱',
      rect: [196, 118, 36, 16],
      look: (g) =>
        g.say(
          '扳手、游標卡尺、一支鏈條磨耗量規。',
          '量規上刻著一行小字：「鏈環磨耗逾百分之十，應即汰換。」',
        ),
      use: {
        link: (g) => {
          g.set('measured');
          g.say(
            '你把鏈環卡進量規。',
            '磨耗……遠遠超過百分之十。',
            '這種程度，看一眼就知道。',
            '他不可能沒看到。',
          );
        },
      },
    },
    {
      id: 'locker',
      name: '阿賢的置物櫃',
      rect: [248, 58, 28, 76],
      look: (g) => {
        if (g.tick('locker') === 0)
          g.say(
            '櫃門上貼著名條：林志賢。',
            '裡面是一個鋁製便當盒，和一張蠟筆畫：一個戴安全帽的人，旁邊歪歪地寫著「爸爸加油」。',
          );
        else g.say('便當盒還是溫的。是他太太早上裝的。', '他把櫃門輕輕關上。');
      },
    },
    {
      id: 'shutter',
      name: '鐵捲門',
      rect: [284, 40, 34, 94],
      exit: true,
      look: (g) => {
        if (!(g.has('link') && g.has('helmet') && g.is('sawChecklist'))) {
          const missing = [];
          if (!g.is('sawChecklist')) missing.push('牆上那張表');
          if (!g.has('helmet')) missing.push('自己的東西');
          if (!g.has('link')) missing.push('那條吊鏈');
          return g.say('鐵捲門拉不起來。', `好像還有什麼沒看完——${missing.join('、')}。`);
        }
        g.say('鐵捲門嘩啦一聲捲上去。', '外面不是廠區的空地。是一條老公寓的樓梯，飄著線香的味道。');
        g.lowerChain();
        g.goto('apartment');
      },
    },
  ],
};

const UNIFORMS = ['國小制服，胸口繡著「林」。', '國中制服。剛剛不是這件。', '高中制服。袖口洗得發白。', '護理師制服。燙得很平整，像是明天一早要上班。'];

const apartment = {
  id: 'apartment',
  title: '場景三　阿賢家',
  time: '2005 年／現在・疊在一起',
  filter: 'sepia(.3) saturate(.85)',
  intro: [
    '四樓，沒有電梯。門沒有鎖。',
    '客廳牆上的月曆同時翻在兩個月份：2005 年 11 月，和今天。',
  ],
  hotspots: [
    {
      id: 'altar',
      name: '神明桌',
      rect: [18, 62, 54, 34],
      look: (g) => {
        if (g.tick('altar') === 0)
          g.say('神明桌上擺著阿賢的照片。員工旅遊那次拍的，笑得很開。', '香爐裡的香是新點的。');
        else g.say('照片的玻璃上映出一張臉。', '是他自己的臉。只有他自己的。');
      },
    },
    {
      id: 'settlement',
      name: '抽屜',
      rect: [22, 98, 46, 14],
      look: (g) => {
        g.set('readSettlement');
        g.say(
          '抽屜裡有一份和解書。',
          '「死者林志賢，因違規超載、未依規定操作吊具，自負主要過失責任。」',
          '「雇主基於道義，給付慰問金——」',
          '金額低得刺眼。下面是阿賢太太的簽名，筆畫抖得很厲害。',
        );
      },
      use: {
        pen: (g) =>
          g.say('筆尖停在「違規超載、未依規定操作」那幾個字上面。', '這幾個字的說法……他好像在哪裡說過。'),
      },
    },
    {
      id: 'bars',
      name: '鐵窗',
      rect: [108, 28, 84, 68],
      look: (g) => {
        const n = g.tick('bars');
        if (n === 0)
          g.say(
            '陽台的鐵窗是他焊的。',
            '事故以後，他說這一帶不安全，免費幫她們母女焊的。',
            '焊道很漂亮。他一向手很穩。',
          );
        else if (n === 1) g.say('再看一眼。鐵窗的花紋好像不是這樣。', '一格一格，扣在一起。');
        else if (n === 2) {
          g.say('是鏈子。', '整面鐵窗，是一環扣一環的鏈子。', '外面的天空被扣成一小格一小格。');
          g.emit('sfx', { name: 'chain' });
        } else g.say('他把她們保護在裡面。', '也把她們關在裡面。');
      },
    },
    {
      id: 'laundry',
      name: '曬衣桿',
      rect: [198, 34, 50, 58],
      look: (g) => {
        const n = Math.min(g.tick('laundry'), UNIFORMS.length - 1);
        g.say(`曬衣桿上晾著一件${UNIFORMS[n]}`);
        if (n === UNIFORMS.length - 1) g.say('她長大了。他一次也沒有來看過。');
      },
    },
    {
      id: 'mailbox',
      name: '信箱',
      rect: [258, 78, 20, 22],
      look: (g) => {
        if (g.has('envelope') || g.is('tookEnvelope'))
          return g.say('信封還在往外滿。', '一個月一個。一個都沒有署名。');
        g.set('tookEnvelope');
        g.say(
          '門口的信箱塞得關不起來。',
          '每一個信封都沒有寄件人。每一個信封上的字，都是他的筆跡。',
          '他寄了二十一年。',
          '你抽出最上面那一個——是空的，什麼都還沒寫。',
        );
        g.give('envelope');
      },
      use: {
        pen: (g) => g.say('筆尖停在寄件人那一欄上，一動也不動。'),
      },
    },
    {
      id: 'door',
      name: '門',
      rect: [284, 44, 32, 90],
      exit: true,
      look: (g) => {
        if (!(g.is('readSettlement') && g.has('envelope')))
          return g.say('他還不想走。', '這個家裡，有一份文件和一個信封，他還沒有面對。');
        g.say('你帶上門。', '門後傳來碗筷聲。很多人在吃飯。');
        g.lowerChain();
        g.goto('banquet');
      },
    },
  ],
};

const banquet = {
  id: 'banquet',
  title: '場景四　尾牙',
  time: '2006 年 1 月',
  filter: 'sepia(.25) saturate(.6)',
  intro: [
    '2006 年一月。鋼構廠尾牙，海產餐廳二樓。',
    '全場的人都低著頭吃飯。',
    '筷子碰到碗，喀、喀、喀。像鐵鏈一環一環落下來。',
  ],
  hotspots: [
    {
      id: 'photo',
      name: '員工合照',
      rect: [16, 26, 46, 32],
      look: (g) =>
        g.say(
          '牆上貼著今年的員工合照。',
          '第二排，右邊數來第三格，被剪掉了。剪口很整齊。',
          '那裡原本站的是阿賢。',
        ),
    },
    {
      id: 'lottery',
      name: '摸彩箱',
      rect: [78, 76, 24, 24],
      look: (g) => {
        if (g.tick('lottery') === 0) {
          g.set('drawn');
          g.say('主持人把手伸進摸彩箱。', '「頭獎——曾萬福！」', '掌聲。沒有人抬頭，但是有掌聲。', '主桌那邊，有一隻手伸了出來。');
        } else g.say('再抽一次。', '「頭獎——曾萬福！」', '不管抽幾次，都是他。');
      },
    },
    {
      id: 'table',
      name: '圓桌',
      rect: [104, 96, 110, 34],
      look: (g) => {
        if (g.tick('table') === 0)
          g.say('一桌十二個位子，只有十一副碗筷在動。', '沒有人抬頭。沒有人跟他說話。');
        else g.say('他記得那天，大家輪流來敬他酒。', '他記得的，是不是這樣？');
      },
    },
    {
      id: 'chair',
      name: '空椅子',
      rectFn: chairRect,
      look: (g) => {
        const n = g.tick('chair');
        if (n === 0) g.say('他旁邊有一張空椅子。椅子上擺著一頂安全帽。');
        else if (n === 1) g.say('椅子好像近了一點。');
        else if (n === 2) g.say('椅子挨著他的手肘了。', '安全帽的帽緣，用奇異筆寫著「賢」。');
        else g.say('他不敢再轉頭。');
        if (g.has('helmet') && n >= 1) {
          g.say('懷裡那頂寫著「福」的安全帽，喀啦響了一聲。');
          g.emit('sfx', { name: 'rattle' });
        }
      },
    },
    {
      id: 'boss',
      name: '老闆的位子',
      rect: [226, 60, 48, 40],
      look: (g) => {
        if (!g.is('drawn'))
          return g.say('主桌。老闆的位子上，只畫得出一隻手。', '手腕上戴著一支金錶，走得很準。');
        if (g.is('paid')) return g.say('那隻手放回桌上了，在敲金錶的錶面。', '交易完成。');
        g.say('那隻手伸過來了，掌心朝上，在等。', '領頭獎之前，要先交出一樣東西。');
      },
      use: {
        link: (g) => {
          if (!g.is('drawn')) return g.say('那隻手沒有動。還沒輪到你。');
          g.take('link');
          g.give('hongbao');
          g.set('paid');
          g.say(
            '你把鏈環放進那隻手裡。',
            '手指合起來，很慢。',
            '手縮回去，再伸出來的時候，多了一個紅包。',
            '很厚。裡面是二十萬現金，和一張便條：「明年組長」。',
            '他收下了。他那時候也收下了。',
          );
        },
        helmet: (g) => g.say('那隻手沒有收。', '安全帽喀啦一聲，好像鬆了一口氣。'),
        envelope: (g) => g.say('手指在空信封上點了一下，推回來。', '不是這個。'),
        pen: (g) => g.say('手把筆推了回來。', '簽名的事，晚一點。'),
        notebook: (g) => g.say('手指翻了一頁小簿子，停在「5000」上。', '指尖敲了兩下，好像在笑。'),
      },
    },
    {
      id: 'stairs',
      name: '樓梯',
      rect: [288, 40, 30, 94],
      exit: true,
      look: (g) => {
        if (!g.has('hongbao')) return g.say('還沒散席。', '頭獎還沒領。');
        g.say(
          '你走下樓梯。',
          '樓梯一直往下，比二樓該有的高度多出很多很多。',
          '最下面是一扇灰色的門。門牌：筆錄室。',
        );
        g.lowerChain();
        g.goto('interrogation');
      },
    },
  ],
};

/** 空椅子每被看一次，就往他的位子挪近一點。 */
export function chairRect(g) {
  const step = Math.min(g.n('chair'), 3);
  return [196 - step * 22, 92, 22, 38];
}

const interrogation = {
  id: 'interrogation',
  title: '場景五　筆錄室',
  time: '2005 年 11 月 14 日・深夜',
  filter: 'saturate(.35)',
  intro: [
    '2005 年 11 月 14 日。派出所二樓，筆錄室。',
    '事故是晚上九點四十分。現在已經很晚了。',
    '老闆的律師剛剛出去打電話。走之前拍拍他的肩膀：「阿福，照我們講好的。」',
  ],
  hotspots: [
    {
      id: 'blinds',
      name: '百葉窗',
      rect: [28, 30, 54, 50],
      look: (g) => g.say('百葉窗外是派出所的停車場。', '老闆的車還在，引擎沒熄。'),
    },
    {
      id: 'clock',
      name: '時鐘',
      rect: [150, 22, 18, 18],
      look: (g) => g.say('牆上的時鐘：三點十七分。', '秒針不動。'),
    },
    {
      id: 'memo',
      name: '便條紙',
      rect: [182, 94, 16, 8],
      look: (g) => g.say('一疊白色便條紙。'),
      use: {
        pen: (g) =>
          g.say('你在便條紙上試寫。', '筆尖乾乾地刮過去，什麼都沒有。', '這支筆，只寫得出一個簽名。'),
      },
    },
    {
      id: 'statement',
      name: '筆錄',
      rect: [134, 92, 40, 10],
      look: (g) =>
        g.say(
          '調查筆錄。受詢問人：曾萬福。',
          '「本人於當晚目睹林志賢違規超載操作天車，經本人制止不聽……」',
          '每一個字，都是警員照他的話打的。',
          '只剩最下面的簽名欄是空的。',
        ),
      use: {
        copy: (g) =>
          g.say(
            '你把複寫聯和筆錄並排放在桌上。',
            '同一個人的筆跡。',
            '一張說：吊鏈磨損，建議更換。',
            '一張說：死者違規超載。',
            '中間隔了七天。',
          ),
        pen: (g) => {
          if (!g.is('foundCopy'))
            return g.say('你把筆移到簽名欄上。', '手停住了。', '懷裡的安全帽在響。響得像要裂開。');
          g.set('signedStatement');
          g.say(
            '記憶不能改。',
            '你只能看著他的手，把筆移到簽名欄上。',
            '原子筆在別的紙上都寫不出水。在這裡，很順。',
            '曾萬福。',
            '牆上的鐘：03:17。',
            '他簽完了。二十一年來，他一直知道自己簽完了。',
            '他只是選了另一個罪名來記得。',
          );
          g.lowerChain();
          g.goto('epilogue');
        },
      },
    },
    {
      id: 'door',
      name: '門',
      rect: [280, 40, 32, 94],
      exit: true,
      look: (g) => g.say('門從外面鎖上了。', '簽完才能走。那天晚上也是。'),
    },
  ],
};

const epilogue = {
  id: 'epilogue',
  title: '尾聲　守衛亭',
  time: '現在・天亮之前',
  filter: 'saturate(.8)',
  intro: ['守衛亭。日光燈還在嗡嗡響。', '牆上的鐘：五點四十分。天快亮了。', '他手裡拿著最後一個信封。'],
  hotspots: [
    {
      id: 'window',
      name: '窗外',
      rect: [18, 30, 64, 52],
      look: (g) => g.say('鈉燈一盞一盞熄了。', '天是灰藍色的。郵局七點半開門。'),
    },
    {
      id: 'clock',
      name: '牆上的鐘',
      rect: [148, 26, 18, 18],
      look: (g) => g.say('五點四十分。'),
    },
    {
      id: 'radio',
      name: '收音機',
      rect: [104, 86, 22, 14],
      look: (g) =>
        g.is('named')
          ? g.say('那首歌唱完了。', '電台安靜了幾秒，換了下一首。')
          : g.say('那首歌又從頭唱了。'),
    },
    {
      id: 'thermos',
      name: '保溫杯',
      rect: [168, 82, 10, 18],
      look: (g) => g.say('茶涼了。'),
    },
    {
      id: 'logbook',
      name: '簽到簿',
      rect: [128, 92, 34, 9],
      look: (g) =>
        g.say('03:17　曾萬福。', '他一直以為，那是阿賢走的時間。', '那是他簽名的時間。'),
    },
    {
      id: 'monitor',
      name: '監視器',
      rect: [188, 56, 54, 42],
      look: (g) => {
        if (g.is('named')) return g.say('四號畫面。', '吊鏈停了。', '靜靜掛著。');
        g.say(
          '四號畫面。吊鏈又放下一節，鉤子快碰到地板了。',
          '它一直在放下來，等著把一個人吊起來審判。',
          '他一直以為，要被吊起來的是那個粗心的自己。',
        );
      },
    },
    {
      id: 'desk',
      name: '桌面',
      rect: [100, 102, 30, 18],
      look: (g) => g.say('桌上攤著小簿子、原子筆，和那個信封。', '把該放的放進信封，把該寫的寫上去。'),
      use: {
        copy: copyIntoEnvelope,
        pen: (g) => (g.is('ledgerDone') ? penOnEnvelope(g) : penOnNotebook(g)),
        envelope: (g) => g.say('他把信封擺正。寄件人那一欄，白得刺眼。'),
      },
    },
    {
      id: 'door',
      name: '出門・郵局',
      rect: [282, 46, 32, 88],
      exit: true,
      look: (g) => {
        if (g.is('named')) return g.end('signed');
        if (!g.is('warnedAnon')) {
          g.set('warnedAnon');
          return g.say(
            '信封還是跟以前一樣——沒有寄件人。',
            '就這樣寄出去嗎？',
            '（再點一次門口，就照往常寄出。）',
          );
        }
        g.end('anonymous');
      },
    },
  ],
};

export const scenes = { guardhouse, factory, apartment, banquet, interrogation, epilogue };
export const SCENE_ORDER = ['guardhouse', 'factory', 'apartment', 'banquet', 'interrogation', 'epilogue'];
