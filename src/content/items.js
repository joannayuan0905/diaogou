// 道具。look(g) 在道具欄裡「看」；fallback 是用在不對的地方時的回應。
export const items = {
  pen: {
    name: '藍色原子筆',
    look(g) {
      if (g.is('penWarm')) g.say('藍色原子筆。筆尖溫溫的。', '握著它，手比平常更穩。穩得不像自己的手。');
      else g.say('藍色原子筆。筆夾磨得發亮。', '在紙上劃了一下——寫不出水。天冷，墨凝住了。');
    },
    fallback: '這裡沒有要他簽名的東西。',
  },
  notebook: {
    name: '小簿子',
    look(g) {
      g.say(
        '巴掌大的小簿子。每一頁只有兩欄：「5000」，和累計。',
        '從 2005 年 12 月開始，一個月一行。一行都沒有漏。',
      );
      if (g.is('ledgerDone')) g.say('最後一行：5000。累計：1,260,000。', '寫滿了。');
      else g.say('累計：1,255,000。', '最後一行還空著。今晚寄出去，就是最後一筆。');
    },
    fallback: '小簿子只記一件事。這裡用不到。',
  },
  link: {
    name: '鏈環',
    look(g) {
      g.say('一節斷開的鏈環。磨得發亮，薄得像指甲。', '握在手裡，像握著一張判決書。');
    },
    fallback: '鏈環在手心裡冰冰的。不是這裡。',
  },
  helmet: {
    name: '舊安全帽',
    look(g) {
      g.say('他自己的舊安全帽，帽緣用奇異筆寫著「福」。', '搖一搖，裡面喀啦喀啦地響。內襯縫得很死。');
      if (g.state.scene === 'interrogation') g.say('在這間房間裡，它響得像要裂開。');
    },
    fallback: '安全帽喀啦響了一聲。不是這裡。',
  },
  envelope: {
    name: '空信封',
    look(g) {
      if (g.is('named')) g.say('信封封好了。寄件人：曾萬福。');
      else if (g.is('copyInEnvelope')) g.say('信封裡放著那張複寫聯。', '寄件人那一欄，還是空的。');
      else g.say('一個沒有署名的空信封。', '寄件人那一欄是空的。二十一年都是空的。');
    },
    fallback: '信封還空著。不是這裡。',
  },
  hongbao: {
    name: '紅包',
    look(g) {
      g.say('很厚的紅包。二十萬現金，和一張便條：「明年組長」。', '二十萬。一節鏈環。一個名字。');
    },
    fallback: '紅包沉甸甸的。不是這裡。',
  },
  copy: {
    name: '保養單複寫聯',
    look(g) {
      g.say(
        '泛黃的保養單複寫聯。',
        '「天車吊鏈磨損嚴重，建議立即更換。申請人：曾萬福。2005.11.07」',
        '他把它藏在自己頭上，藏了二十一年。',
      );
    },
    fallback: '他把複寫聯握緊。不是這裡。',
  },
};

// 道具 + 道具。key 是排序後的 id 用 + 連起來。
export const combos = {
  'helmet+pen': (g) => {
    if (g.state.scene !== 'interrogation') {
      g.say('筆夾抵著內襯的縫線，插不進去。', '還不是時候。');
      return;
    }
    g.say(
      '你用原子筆的筆夾，挑開安全帽內襯的縫線。',
      '一針、兩針。線很舊了，一挑就斷。',
      '一張泛黃的紙掉出來，摺成四折。',
      '保養單，複寫聯。',
      '「天車吊鏈磨損嚴重，建議立即更換。」',
      '「申請人：曾萬福。2005 年 11 月 7 日。」',
      '事故前七天。',
      '他沒有漏看那條鏈子。他早就報上去了。',
    );
    g.take('helmet');
    g.give('copy');
    g.set('foundCopy');
    g.emit('sfx', { name: 'rip' });
  },
  'envelope+pen': (g) => penOnEnvelope(g),
  'copy+envelope': (g) => copyIntoEnvelope(g),
  'envelope+hongbao': (g) => {
    g.say('你把紅包和信封並排放在一起比了比。', '二十萬，換一個名字。', '紅包不放進去。這個，不寄。');
  },
  'notebook+pen': (g) => penOnNotebook(g),
  'link+pen': (g) => g.say('筆尖在鏈環上刮了一下。寫不上去。'),
};

export function copyIntoEnvelope(g) {
  if (g.state.scene !== 'epilogue') {
    g.say('還不是寄的時候。');
    return;
  }
  if (g.is('copyInEnvelope')) {
    g.say('複寫聯已經在信封裡了。');
    return;
  }
  g.take('copy');
  g.set('copyInEnvelope');
  g.say('你把複寫聯摺好，放進信封。', '這一次，信封裡不是錢。');
}

export function penOnEnvelope(g) {
  if (g.state.scene !== 'epilogue') {
    g.say('筆尖停在寄件人那一欄上，一動也不動。');
    return;
  }
  if (g.is('named')) {
    g.say('名字已經寫上去了。');
    return;
  }
  if (!g.is('copyInEnvelope')) {
    g.say('信封還是空的。', '先決定要寄什麼，再決定要不要署名。');
    return;
  }
  g.say(
    '他把筆移到寄件人那一欄。',
    '二十一年來，這支筆只寫得出那一個簽名。',
    '這一次，他寫得很慢。',
    '寄件人：曾萬福。',
    '跟簽到簿上 03:17 那一行，是同一個筆跡。他不打算再假裝不是。',
  );
  g.set('named');
  g.emit('sfx', { name: 'scratch' });
}

export function penOnNotebook(g) {
  if (g.state.scene !== 'epilogue') {
    g.say('最後一行，要等今晚寄出去才寫。');
    return;
  }
  if (g.is('ledgerDone')) {
    g.say('已經寫好了。');
    return;
  }
  g.set('ledgerDone');
  g.say('最後一行。', '5000。累計：1,260,000。', '正好是她們母女當年少拿的那筆錢。', '錢付完了。名目，他還沒付過。');
  g.emit('sfx', { name: 'scratch' });
}
