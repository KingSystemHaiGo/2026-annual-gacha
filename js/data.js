(function (global) {
  'use strict';

  var RARITIES = {
    UR: { label: 'UR', title: '隐藏彩卡', color: '#E84393', glow: 'rgba(232,67,147,0.62)', burst: ['#E84393', '#56F0FF', '#FFE08A', '#FF8BE6'], baseProb: 0.04, ink: '#E84393', beam: 'linear-gradient(180deg, rgba(255,236,246,0.94), rgba(232,67,147,0.55), rgba(86,240,255,0.16))' },
    SSR: { label: 'SSR', title: '耀世金卡', color: '#D48F17', glow: 'rgba(212,143,23,0.6)', burst: ['#D48F17', '#FFD97A', '#FFF2B8', '#FFB347'], baseProb: 0.18, ink: '#B77A10', beam: 'linear-gradient(180deg, rgba(255,232,166,0.94), rgba(212,143,23,0.55), rgba(255,209,102,0.14))' },
    SR: { label: 'SR', title: '棱镜紫卡', color: '#6B46C1', glow: 'rgba(107,70,193,0.58)', burst: ['#6B46C1', '#B794F6', '#D5D8DC', '#E0C3FC'], baseProb: 0.42, ink: '#6B46C1', beam: 'linear-gradient(180deg, rgba(226,214,255,0.92), rgba(107,70,193,0.5), rgba(181,148,246,0.12))' },
    R: { label: 'R', title: '星海蓝卡', color: '#1E60A8', glow: 'rgba(30,96,168,0.5)', burst: ['#1E60A8', '#7FB6E8', '#D5D8DC', '#DBEAFE'], baseProb: 0.36, ink: '#1E4D8C', beam: 'linear-gradient(180deg, rgba(206,228,252,0.88), rgba(30,96,168,0.44), rgba(125,180,230,0.1))' }
  };

  // 8 道超短扎心单选题：每项真实影响 5 轴权重与特定卡牌加权
  var QUESTIONS = [
    {
      id: 'fuel',
      tag: 'Q1 · 碳基续航',
      title: '2026 年，是什么真正吊住了你的命？',
      sub: '诚实作答，冰美式不会judge你',
      options: [
        { key: 'water', icon: 'fuel-water', label: '两升大水壶', desc: '践行大水理论，一天跑八趟厕所', reaction: '肾脏给你点了 99 个赞。', axes: { vitality: 3, chill: 1 }, cards: { 'SR-02': 5, 'UR-02': 2 } },
        { key: 'sleep', icon: 'fuel-sleep', label: '能大睡八小时', desc: '天塌了先睡醒，大睡理论永不过时', reaction: '你的前额叶正在悄悄鼓掌。', axes: { vitality: 3, chill: 3 }, cards: { 'UR-02': 5, 'SSR-05': 2 } },
        { key: 'coffee', icon: 'fuel-coffee', label: '续命冰美式', desc: '不是我想喝，是工位逼我的', reaction: '血液里检测到 42% 浓缩咖啡。', axes: { grind: 3, ai: 1 }, cards: { 'R-01': 5, 'SR-05': 2 } },
        { key: 'game', icon: 'fuel-game', label: '再打一把就睡', desc: '凌晨两点的峡谷比白天温暖', reaction: '“最后一把”已连续触发 147 次。', axes: { grind: 2, luck: 1 }, cards: { 'SR-03': 5, 'SSR-01': 2 } }
      ]
    },
    {
      id: 'mantra',
      tag: 'Q2 · 年度口头禅',
      title: '这一年你最常挂在嘴边的“保命咒语”？',
      sub: '选最像你在工位/群里敲出来的那句',
      options: [
        { key: 'noburn', icon: 'mantra-noburn', label: '不烧心最重要', desc: '谁爱内耗谁内耗，我先护住胃和脑', reaction: '心态防御力 +120，免疫画饼。', axes: { chill: 4, vitality: 1 }, cards: { 'SSR-05': 4, 'UR-02': 3 } },
        { key: 'holdon', icon: 'mantra-holdon', label: '轻松绷住', desc: '表面波澜不惊，内心弹幕刷屏', reaction: '奥斯卡欠你一座工位小金人。', axes: { chill: 2, grind: 2 }, cards: { 'SR-01': 5, 'R-02': 2 } },
        { key: 'hang', icon: 'mantra-hang', label: '夯爆了！', desc: '偶尔出个大结果，必须狠狠吹一波', reaction: '沈腾已经在后台准备鼓掌了。', axes: { luck: 3, ai: 2 }, cards: { 'SSR-04': 5, 'UR-01': 2 } },
        { key: 'love', icon: 'mantra-love', label: '爱你老己', desc: '别人靠不住，年底先抱抱自己', reaction: '全宇宙最稳定的靠山就是你自己。', axes: { chill: 3, vitality: 2 }, cards: { 'UR-02': 3, 'SSR-05': 3, 'R-06': 2 } }
      ]
    },
    {
      id: 'ai',
      tag: 'Q3 · AI 浓度体检',
      title: '你和 AI 的 2026 真实关系是？',
      sub: '放心，它不会看到你的选择',
      options: [
        { key: 'opc', icon: 'ai-opc', label: '手搓一人公司 OPC', desc: '我就是 CEO、美术、策划兼客服', reaction: '一个人活成了一支精锐小队！', axes: { ai: 5, grind: 3, luck: 2 }, cards: { 'UR-01': 6, 'SSR-02': 3 } },
        { key: 'token', icon: 'ai-token', label: '词元 Token 炼丹师', desc: '上下文拉满，凌晨两点还在调提示词', reaction: '电表转得比老板画饼还快。', axes: { ai: 4, grind: 2 }, cards: { 'SSR-02': 5, 'SR-03': 2 } },
        { key: 'report', icon: 'ai-report', label: '帮写周报和废话', desc: '我出 3 个词，它帮我吹成一页 PPT', reaction: '职场防身术已修至满级。', axes: { ai: 2, chill: 2 }, cards: { 'SR-04': 4, 'SR-05': 3, 'R-02': 2 } },
        { key: 'watch', icon: 'ai-watch', label: '收藏教程永不打开', desc: '存了 99 个神器，用得最多的还是搜索', reaction: '赛博松鼠本鼠，仓库已爆满。', axes: { chill: 2, luck: 1 }, cards: { 'SR-07': 6, 'R-03': 2 } }
      ]
    },
    {
      id: 'gacha',
      tag: 'Q4 · 欧非真实战绩',
      title: '回忆一下你今年在卡池/生活里的运气：',
      sub: '小保底不歪的人请自觉退后',
      options: [
        { key: 'pity', icon: 'gacha-pity', label: '歪穿地心走大保底', desc: '能吃保底也是一种稳定输出', reaction: '没事，垫出来的都是明年的双黄！', axes: { luck: -1, grind: 3, chill: 2 }, cards: { 'SSR-01': 6, 'SR-06': 3 } },
        { key: 'lucky', icon: 'gacha-lucky', label: '关键节点欧皇附体', desc: '平时一般，一到大事偏偏被我赶上', reaction: '检测到高纯度金色传说气息！', axes: { luck: 5, ai: 1 }, cards: { 'SSR-04': 5, 'UR-01': 3 } },
        { key: 'short', icon: 'gacha-short', label: '永远差最后一抽', desc: '垫池子翻车，关池前一分钟悔青肠子', reaction: '别问，问就是“再垫十抽没关系”。', axes: { luck: 0, grind: 2 }, cards: { 'SR-06': 5, 'R-05': 2 } },
        { key: 'f2p', icon: 'gacha-f2p', label: '零氪佛系纯过日子', desc: '不追强度不跟风，有啥用啥真香', reaction: '官方最怕遇见你这种情绪稳定玩家。', axes: { chill: 4, vitality: 1, luck: 2 }, cards: { 'SSR-05': 5, 'R-06': 3 } }
      ]
    },
    {
      id: 'recharge',
      tag: 'Q5 · 下班回血方式',
      title: '周五晚上十点，你大概率在哪里？',
      sub: '暴露真实生物钟的时候到了',
      options: [
        { key: 'gym', icon: 'recharge-gym', label: '举铁冲薄肌', desc: '践行薄肌理论，先把线条赢回来', reaction: '体脂率掉下去，自信就涨上来了。', axes: { vitality: 5, grind: 2 }, cards: { 'SSR-03': 7, 'UR-02': 1 } },
        { key: 'bed', icon: 'recharge-bed', label: '原地断电大睡', desc: '手机飞行模式，世界与我无关', reaction: '回血效率 300%，前额叶已降温。', axes: { vitality: 3, chill: 4 }, cards: { 'UR-02': 4, 'SSR-05': 3 } },
        { key: 'snack', icon: 'recharge-snack', label: '电子榨菜配外卖', desc: '刷半小时菜单最后还是点了老三样', reaction: '外卖软件最忠诚的 VIP 会员。', axes: { chill: 2 }, cards: { 'R-03': 5, 'R-04': 5 } },
        { key: 'grind', icon: 'recharge-grind', label: '偷偷手搓/开黑', desc: '白天的我打工，晚上的我造梦', reaction: '狠人！精力条比别人多两格。', axes: { ai: 3, grind: 4, luck: 1 }, cards: { 'UR-01': 4, 'SR-03': 4, 'SSR-02': 2 } }
      ]
    },
    {
      id: 'meeting',
      tag: 'Q6 · 职场/生活防爆',
      title: '遇到离谱需求或突然画大饼，你的本能？',
      sub: '选你脑子里最先闪过的真实画面',
      options: [
        { key: 'applause', icon: 'meeting-applause', label: '沈腾式礼貌鼓掌', desc: '面上“太棒了”，脑内“这能落算我输”', reaction: '演技精湛，建议直接转行当评委。', axes: { chill: 3, luck: 1 }, cards: { 'SR-04': 6, 'SR-01': 2 } },
        { key: 'shield', icon: 'meeting-shield', label: '前额叶自动静音', desc: '左耳进右耳出，不给坏情绪留缓存', reaction: '精神免税店 VIP 通道已为您开启。', axes: { chill: 4, vitality: 2 }, cards: { 'UR-02': 3, 'SSR-05': 3, 'SR-01': 2 } },
        { key: 'ddl', icon: 'meeting-ddl', label: 'DDL 前一小时狂飙', desc: '平时摆烂，卡点爆发人类极限手速', reaction: '奇迹总在截止前 3 分钟准时发生。', axes: { grind: 5, ai: 2 }, cards: { 'SR-05': 6, 'SSR-02': 2 } },
        { key: 'sunday', icon: 'meeting-sunday', label: '周日晚就提前烧心', desc: '人还在床上，灵魂已经坐进工位了', reaction: '拍拍你，明年把周日晚还给自己。', axes: { grind: 1, chill: -1 }, cards: { 'R-05': 6, 'R-02': 3 } }
      ]
    },
    {
      id: 'win',
      tag: 'Q7 · 2026 大结果',
      title: '回头看，今年最想给自己发个奖的事？',
      sub: '再小的闪光点也算数',
      options: [
        { key: 'build', icon: 'win-build', label: '手搓出真实作品', desc: '管它赚没赚大钱，我真的做出来了！', reaction: '执行力夯爆了，你值得一座大奖杯。', axes: { ai: 4, grind: 3, luck: 3 }, cards: { 'UR-01': 5, 'SSR-04': 3 } },
        { key: 'body', icon: 'win-body', label: '身体和体态变好了', desc: '多喝水、睡得香、薄肌有苗头', reaction: '这是最不会亏本的长期投资。', axes: { vitality: 4, luck: 2 }, cards: { 'SSR-03': 5, 'UR-02': 3, 'SR-02': 2 } },
        { key: 'survive', icon: 'win-survive', label: '平平安安熬过来了', desc: '没大病没大崩，情绪基本稳住', reaction: '成年人的顶级 KPI，满分通过！', axes: { chill: 3, vitality: 2 }, cards: { 'SSR-01': 3, 'SSR-05': 3, 'R-06': 3 } },
        { key: 'explore', icon: 'win-explore', label: '存了不少新想法', desc: '虽然还没全落地，但明年机会更大', reaction: '蓄力完毕，2027 轮到你开大了。', axes: { ai: 2, luck: 2 }, cards: { 'SR-07': 4, 'R-01': 2, 'R-04': 2 } }
      ]
    },
    {
      id: 'wish',
      tag: 'Q8 · 2027 跨年许愿',
      title: '距 2027 仅剩几天，你的第一愿给谁？',
      sub: '这一抽决定你的跨年转运签',
      options: [
        { key: 'rich', icon: 'wish-rich', label: '双黄出金 · 大结果', desc: '钱包鼓起来，卡池别再歪了', reaction: '金色传说预约成功，坐等兑现！', axes: { luck: 4, ai: 2 }, cards: { 'SSR-04': 4, 'SSR-01': 2, 'UR-01': 2 } },
        { key: 'peace', icon: 'wish-peace', label: '不烧心 · 能大睡', desc: '把前额叶养得饱饱的，纯粹过日子', reaction: '温柔且强大，明年好运自会找上门。', axes: { chill: 4, vitality: 3 }, cards: { 'UR-02': 4, 'SSR-05': 3 } },
        { key: 'fit', icon: 'wish-fit', label: '薄肌稳赢 · 颜值回春', desc: '顺便把精神状态拉到巅峰', reaction: '2027 你走哪里都是焦点！', axes: { vitality: 4, luck: 2 }, cards: { 'SSR-03': 5, 'SR-02': 2 } },
        { key: 'free', icon: 'wish-free', label: '自由手搓 · 一人成军', desc: '用 AI 放大自己，少点无效加班', reaction: '欢迎登上 2027 独立创造者快车。', axes: { ai: 4, luck: 3, chill: 1 }, cards: { 'UR-01': 5, 'SSR-02': 3 } }
      ]
    }
  ];

  // 20 张完整图鉴卡池：2 UR + 5 SSR + 7 SR + 6 R
  var CARDS = [
    {
      id: 'UR-01', rarity: 'UR', code: 'NO.001 · HIDDEN', emblem: 'crown-prism',
      name: '手搓宇宙 · 一人公司之主',
      subtitle: 'OPC 终极形态 / 词元点火者',
      quote: '别人开会扯皮半天，你和三个 AI 已经把原型、文案、上线全干完了。2026 最狠的甲方和乙方都是你自己。',
      tags: ['一人公司', '手搓狠人', '大结果'],
      stats: [{ k: '手搓力', v: 99 }, { k: 'Token 燃烧', v: 96 }, { k: '出金率', v: 94 }, { k: '松弛度', v: 78 }],
      cpGood: 'SSR-02 词元炼丹师（双倍产出）',
      cpBad: 'SR-07 收藏夹大师（存了不动）',
      accent: '#ff8be6'
    },
    {
      id: 'UR-02', rarity: 'UR', code: 'NO.002 · HIDDEN', emblem: 'lotus-moon',
      name: '前额叶满血 · 大睡成圣',
      subtitle: '不烧心天花板 / 爱你老己宗师',
      quote: '世界在卷，你在补觉；群里在炸，你在喝温水。能睡满八小时且不愧疚的人，才是今年隐藏的终极 SSR。',
      tags: ['大睡理论', '前额叶友好', '不烧心'],
      stats: [{ k: '松弛度', v: 99 }, { k: '睡眠力', v: 98 }, { k: '免疫画饼', v: 95 }, { k: '出金率', v: 92 }],
      cpGood: 'SSR-05 纯过日子（双倍治愈）',
      cpBad: 'SR-03 赛博修仙党（抢你被窝）',
      accent: '#56f0ff'
    },
    {
      id: 'SSR-01', rarity: 'SSR', code: 'NO.003', emblem: 'broken-halo',
      name: '满级保底王 · 歪而不倒',
      subtitle: '小保底常客 / 情绪稳定王者',
      quote: '今年歪过的常驻卡连起来能绕工位三圈，但你依然笑着点了下一抽——心态稳成这样，命运早晚得赔你双黄。',
      tags: ['大保底', '抽卡歪了', '抗压满级'],
      stats: [{ k: '抗歪值', v: 98 }, { k: '硬抗力', v: 92 }, { k: '欧气蓄力', v: 88 }, { k: '嘴硬值', v: 95 }],
      cpGood: 'SSR-04 关键节点欧皇（蹭欧气）',
      cpBad: 'SR-06 小保底刺客（互相扎心）',
      accent: '#ffd166'
    },
    {
      id: 'SSR-02', rarity: 'SSR', code: 'NO.004', emblem: 'token-core',
      name: '词元炼丹师 · 上下文主宰',
      subtitle: '提示词吟唱者 / 深夜调参人',
      quote: '你对 AI 说“再改一版”的次数比对朋友说“吃了吗”还多。 Token 账单烧掉的不是钱，是你飞升的燃料。',
      tags: ['Token', '提示词', 'AI 加班'],
      stats: [{ k: 'AI 浓度', v: 98 }, { k: '脑洞值', v: 91 }, { k: '熬夜值', v: 89 }, { k: '成稿率', v: 87 }],
      cpGood: 'UR-01 一人公司之主（天作之合）',
      cpBad: 'R-05 轻微烧心体（报错就慌）',
      accent: '#f5b700'
    },
    {
      id: 'SSR-03', rarity: 'SSR', code: 'NO.005', emblem: 'blade-pulse',
      name: '薄肌显化者 · 碳水自律怪',
      subtitle: '薄肌理论信徒 / 代谢引擎',
      quote: '哪怕生活一团乱麻，你依然坚持把体态捏成想要的样子。别人焦虑吃宵夜，你甩手一组核心，顺便喝完两升水。',
      tags: ['薄肌理论', '自律', '体态赢麻'],
      stats: [{ k: '执行力', v: 94 }, { k: '生命力', v: 97 }, { k: '自律值', v: 95 }, { k: '颜值buff', v: 90 }],
      cpGood: 'SR-02 大水狂魔（健康搭子）',
      cpBad: 'R-04 外卖终结者（诱惑太大）',
      accent: '#ffb703'
    },
    {
      id: 'SSR-04', rarity: 'SSR', code: 'NO.006', emblem: 'sun-burst',
      name: '夯爆了 · 关键节点欧皇',
      subtitle: '卡点幸运儿 / 沈腾指定鼓掌',
      quote: '平时看着挺佛，可每次抽大事、赶节点、接新机会，你偏偏稳稳踩在金光里。这一年你真是夯爆了！',
      tags: ['夯爆了', '欧皇', '关键节点'],
      stats: [{ k: '欧气值', v: 97 }, { k: '临场感', v: 93 }, { k: '气场值', v: 92 }, { k: '人缘值', v: 89 }],
      cpGood: 'SSR-01 满级保底王（救赎组）',
      cpBad: 'R-05 周日晚烧心体（降运气）',
      accent: '#ffe07d'
    },
    {
      id: 'SSR-05', rarity: 'SSR', code: 'NO.007', emblem: 'tea-leaf',
      name: '纯过日子 · 精神免税店',
      subtitle: '零内耗大师 / 下班即消失',
      quote: '不追风口不接情绪垃圾，准点关机、吃口热乎的、早点钻被窝。2026 能做到“纯过日子”，已经是顶级富足。',
      tags: ['纯过日子', '不烧心', '情绪稳定'],
      stats: [{ k: '松弛度', v: 96 }, { k: '幸福感', v: 93 }, { k: '防内耗', v: 94 }, { k: '清醒值', v: 90 }],
      cpGood: 'UR-02 大睡成圣（躺赢联盟）',
      cpBad: 'SR-05 极限卡帧侠（制造焦虑）',
      accent: '#ffd166'
    },
    {
      id: 'SR-01', rarity: 'SR', code: 'NO.008', emblem: 'mask-wave',
      name: '轻松绷住 · 情绪静音师',
      subtitle: '表面波澜不惊 / 内心已开麦',
      quote: '收到离谱消息时你只敲了个“好的收到”，但脑海里的吐槽弹幕已经把显示器糊满了。稳住，咱先赢这一秒。',
      tags: ['轻松绷住', '表情管理', '内心戏'],
      stats: [{ k: '演技值', v: 91 }, { k: '忍耐力', v: 89 }, { k: '松弛度', v: 80 }, { k: '吐槽力', v: 93 }],
      cpGood: 'SR-04 沈腾鼓掌官（职场双雄）',
      cpBad: 'R-05 轻微烧心体（双倍破防）',
      accent: '#b388ff'
    },
    {
      id: 'SR-02', rarity: 'SR', code: 'NO.009', emblem: 'drop-ripple',
      name: '大水狂魔 · 吨吨续命体',
      subtitle: '两升巨桶守护者 / 工位走动王',
      quote: '不管啥烦恼，先喝三大口水压压惊。今年你的步数排行榜一半贡献给了饮水机和洗手间，皮肤和脑子都谢谢你。',
      tags: ['大水理论', '养生', '工位打卡'],
      stats: [{ k: '含水量', v: 99 }, { k: '生命力', v: 86 }, { k: '健康值', v: 88 }, { k: '出金率', v: 74 }],
      cpGood: 'SSR-03 薄肌显化者（自律CP）',
      cpBad: 'R-01 冰美式启动器（利尿双倍）',
      accent: '#9d7aff'
    },
    {
      id: 'SR-03', rarity: 'SR', code: 'NO.010', emblem: 'pixel-moon',
      name: '凌晨两点 · 赛博修仙党',
      subtitle: '再打一把协会会长',
      quote: '白天的时间属于别人，只有凌晨一点半之后才是你自己的副本。口号喊得震天响：“明天一定十一点睡！”',
      tags: ['夜猫子', '再打一把', '赛博修仙'],
      stats: [{ k: '夜战力', v: 96 }, { k: '专注度', v: 85 }, { k: '肝度值', v: 92 }, { k: '早睡率', v: 19 }],
      cpGood: 'R-01 冰美式启动器（隔天救命）',
      cpBad: 'UR-02 大睡成圣（作息对立）',
      accent: '#a78bfa'
    },
    {
      id: 'SR-04', rarity: 'SR', code: 'NO.011', emblem: 'clap-spark',
      name: '会议室 · 沈腾鼓掌官',
      subtitle: '点头大师 / 好的收到发言人',
      quote: '不管台上画的饼圆不圆，你都能在 0.3 秒内送出最诚挚的眼神与掌声。听懂了没有？不重要，氛围到位就行。',
      tags: ['沈腾鼓掌', '职场生存', '氛围组'],
      stats: [{ k: '情商值', v: 92 }, { k: '演技值', v: 90 }, { k: '忍耐力', v: 86 }, { k: '反卷力', v: 78 }],
      cpGood: 'SR-01 轻松绷住（默契满分）',
      cpBad: 'SSR-02 词元炼丹师（废话检测）',
      accent: '#c084fc'
    },
    {
      id: 'SR-05', rarity: 'SR', code: 'NO.012', emblem: 'bolt-timer',
      name: 'DDL 冲刺 · 极限卡帧侠',
      subtitle: '倒计时爆发型选手',
      quote: '平时拖成化石，可只要距离截止还剩 40 分钟，你的大脑就能超频跑出堪比工业革命的产能。心脏有点悬，但真交上了！',
      tags: ['卡点交稿', '超频大脑', '惊险通关'],
      stats: [{ k: '爆发力', v: 97 }, { k: '手速值', v: 93 }, { k: '心跳值', v: 95 }, { k: '计划性', v: 26 }],
      cpGood: 'SSR-02 词元炼丹师（应急神器）',
      cpBad: 'SSR-05 纯过日子（节奏冲突）',
      accent: '#b388ff'
    },
    {
      id: 'SR-06', rarity: 'SR', code: 'NO.013', emblem: 'dice-crack',
      name: '小保底刺客 · 差一抽发疯',
      subtitle: '垫池子风险体验官',
      quote: '“我就垫个十抽试水”是 2026 年度最危险的誓言。每次都差 300 钻、差一格血、差一点点就逆天改命。',
      tags: ['垫池子', '差一点点', '非酋边缘'],
      stats: [{ k: '赌性值', v: 90 }, { k: '戏剧性', v: 94 }, { k: '欧气值', v: 58 }, { k: '执念值', v: 92 }],
      cpGood: 'SSR-01 满级保底王（同病相怜）',
      cpBad: 'SSR-04 关键节点欧皇（眼红现场）',
      accent: '#a855f7'
    },
    {
      id: 'SR-07', rarity: 'SR', code: 'NO.014', emblem: 'folder-star',
      name: '收藏夹 · 永不打开大师',
      subtitle: '赛博松鼠 / 下次一定看',
      quote: '你收藏的 AI 教程、健身动作、副业攻略足够让你成为全能超人——前提是先打开看第一页。不过没关系，存了就等于学会了！',
      tags: ['收藏积灰', '赛博松鼠', '下次一定'],
      stats: [{ k: '信息量', v: 98 }, { k: '屯货力', v: 96 }, { k: '打开率', v: 12 }, { k: '求知欲', v: 88 }],
      cpGood: 'SSR-02 词元炼丹师（帮你总结）',
      cpBad: 'UR-01 一人公司之主（督促落地）',
      accent: '#c4b5fd'
    },
    {
      id: 'R-01', rarity: 'R', code: 'NO.015', emblem: 'cup-frost',
      name: '冰美式 · 碳基启动器',
      subtitle: '早八续命液体 / 灵魂开机键',
      quote: '没有那杯冰块叮当响的苦水，你上午十点前的回复都像在梦游。今年你对咖啡因的贡献，值得品牌给你寄感谢信。',
      tags: ['冰美式', '早八', '开机仪式'],
      stats: [{ k: '清醒力', v: 82 }, { k: '续命值', v: 85 }, { k: '苦涩度', v: 78 }, { k: '胃护盾', v: 46 }],
      cpGood: 'SR-03 赛博修仙党（通宵套餐）',
      cpBad: 'SR-02 大水狂魔（水分对抗）',
      accent: '#64d2ff'
    },
    {
      id: 'R-02', rarity: 'R', code: 'NO.016', emblem: 'desk-shield',
      name: '工位 · 常驻背景板',
      subtitle: '准点打卡人 / 低存在感高手',
      quote: '风吹雨打准时出现，该隐身时绝不抢戏。看似波澜不惊，其实全靠你把日常稳稳托住了——平淡也是超能力。',
      tags: ['打卡', '隐身术', '稳定发挥'],
      stats: [{ k: '稳定度', v: 88 }, { k: '隐身值', v: 84 }, { k: '耐久力', v: 81 }, { k: '存在感', v: 45 }],
      cpGood: 'SR-01 轻松绷住（静音结界）',
      cpBad: 'SR-05 DDL 冲刺侠（打破宁静）',
      accent: '#56ccf2'
    },
    {
      id: 'R-03', rarity: 'R', code: 'NO.017', emblem: 'screen-fork',
      name: '电子榨菜 · 饭点指挥官',
      subtitle: '三倍速冲浪 / 没视频吃不下',
      quote: '饭凉了可以热，但没有一条对味儿的下饭视频绝不能开动。你在屏幕里看尽人间百态，顺便把午饭吃出仪式感。',
      tags: ['电子榨菜', '三倍速', '下饭'],
      stats: [{ k: '冲浪力', v: 87 }, { k: '干饭值', v: 86 }, { k: '挑食率', v: 79 }, { k: '松弛度', v: 76 }],
      cpGood: 'R-04 外卖终结者（黄金搭档）',
      cpBad: 'SSR-03 薄肌显化者（热量警报）',
      accent: '#7dd3fc'
    },
    {
      id: 'R-04', rarity: 'R', code: 'NO.018', emblem: 'bowl-orbit',
      name: '外卖 · 选择困难终结者',
      subtitle: '滑屏半小时老三样选手',
      quote: '每次都发誓今天要换点新花样，认真对比 25 分钟优惠券后，手指还是诚实地按下了“再来一单”。忠诚度拉满。',
      tags: ['外卖', '老三样', '凑单'],
      stats: [{ k: '纠结值', v: 89 }, { k: '算券力', v: 85 }, { k: '忠诚度', v: 91 }, { k: '新意值', v: 28 }],
      cpGood: 'R-03 电子榨菜（幸福双拼）',
      cpBad: 'SSR-03 薄肌显化者（碳水拉扯）',
      accent: '#38bdf8'
    },
    {
      id: 'R-05', rarity: 'R', code: 'NO.019', emblem: 'clock-sigh',
      name: '周日晚 · 轻微烧心体',
      subtitle: '进度条告急预警器',
      quote: '一到周日晚上八点，耳朵里就自动响起明天的闹钟。别太责怪自己，那是你的身体在认真提醒你：明年该多歇会儿啦。',
      tags: ['周日晚', '轻微烧心', '待回血'],
      stats: [{ k: '敏锐度', v: 86 }, { k: '共情力', v: 84 }, { k: '周末余量', v: 18 }, { k: '期待值', v: 82 }],
      cpGood: 'UR-02 大睡成圣（治愈拯救）',
      cpBad: 'SR-05 DDL 冲刺侠（雪上加霜）',
      accent: '#60a5fa'
    },
    {
      id: 'R-06', rarity: 'R', code: 'NO.020', emblem: 'compass-dot',
      name: '年度 · 路过玩家',
      subtitle: '重在参与 / 明年憋大的',
      quote: '2026 你没硬挤什么风口，也没被卷进什么剧本，就这么晃晃悠悠、稳稳当当地走完了全图。能平安站在终点线，已经赢了大半！',
      tags: ['重在参与', '松弛', '明年再战'],
      stats: [{ k: '松弛度', v: 88 }, { k: '真实值', v: 95 }, { k: '幸运余量', v: 80 }, { k: '内耗值', v: 22 }],
      cpGood: 'SSR-05 纯过日子（同频旅伴）',
      cpBad: 'SR-06 小保底刺客（别带节奏）',
      accent: '#93c5fd'
    }
  ];

  // 动态切片词条库（按用户具体作答生成 3 张年度切片卡）
  var SLICE_TEMPLATES = {
    fuel: {
      badge: '年度能量切片',
      water: { icon: 'slice_water', title: '大水理论认证', text: '2026 你的灵魂含水量高达 89%，饮水机见到你都要喊一声“榜一”。' },
      sleep: { icon: 'slice_sleep', title: '大睡理论冠军', text: '只要枕头到位，天塌下来也是明早睡醒再评理的事。' },
      coffee: { icon: 'slice_coffee', title: '冰美式忠诚户', text: '你的晨间开机动画，由浓缩咖啡和两颗冰块联合驱动。' },
      game: { icon: 'slice_game', title: '深夜副本常客', text: '“再打一把就睡”荣膺你 2026 年最动听的善意谎言。' }
    },
    ai: {
      badge: '赛博浓度切片',
      opc: { icon: 'slice_opc', title: '一人成军 OPC', text: '把 AI 当合伙人使唤，今年你一个人活出了一整个项目组。' },
      token: { icon: 'slice_token', title: 'Token 点火者', text: '词元烧成烟花，你和模型在深夜反复拉扯出灵感火花。' },
      report: { icon: 'slice_report', title: '职场防身大师', text: '用三句大白话让 AI 展开成体面文档，省下来的时间全归自己。' },
      watch: { icon: 'slice_watch', title: '赛博松鼠馆长', text: '今年收藏夹里躺着 99 个未来神器，随时准备明年统一拆封。' }
    },
    win: {
      badge: '高光结案切片',
      build: { icon: 'slice_build', title: '手搓落袋为安', text: '别小看你做出来的那个东西——从 0 到 1 本身就是 SSR 成就。' },
      body: { icon: 'slice_body', title: '体态与健康赢麻', text: '今年最值钱的资产不是账单，是你越来越精神的自己。' },
      survive: { icon: 'slice_survive', title: '平安就是满分', text: '没崩没垮没大病，稳稳跨进 2027，这波算你完胜。' },
      explore: { icon: 'slice_explore', title: '蓄力伏笔已埋', text: '今年攒下的所有灵感种子，正在等待跨年零点破土。' }
    }
  };

  // 2027 跨年转运签（治愈收尾：爱你老己 / 不烧心 / 能大睡）
  var FORTUNES = [
    { id: 'F1', icon: 'wish_rich', sign: '上上签 · 金光护体', title: '爱你老己，明年双黄', body: '2027 请先把自己当成最稀有的 UR 来养：少烧心、多喝水、睡满八小时，剩下的好运会顺着光自己跑过来。', keyword: '出金 · 不烧心' },
    { id: 'F2', icon: 'wish_peace', sign: '大吉签 · 前额叶满血', title: '烦恼清空，大睡成圣', body: '把 2026 没解决的烂事留在旧年存档里。新的一年愿你晚上秒睡、早起有精神、遇事都能轻松绷住。', keyword: '大睡 · 轻松绷住' },
    { id: 'F3', icon: 'wish_free', sign: '天选签 · 独立点火', title: '手搓开花，自由加倍', body: '你的小想法明年会有大结果。AI 替你扛繁琐，你负责做热爱的部分——少点无效内耗，多点真开心。', keyword: '手搓 · 大结果' },
    { id: 'F4', icon: 'wish_koi', sign: '锦鲤签 · 暴富保底', title: '小保底不歪，钱包鼓起来', body: '去年垫的每一次池子、扛下的每一次卡点，都在 2027 给你结成双倍暴击：该来的金卡一张都不会少。', keyword: '不歪 · 暴富' },
    { id: 'F5', icon: 'wish_fit', sign: '温柔签 · 纯过日子', title: '吃好喝好，万事不慌', body: '不强迫自己时刻闪闪发光。2027 愿你薄肌有线条、饭桌有榨菜、周末真休息，纯过日子也能赢麻。', keyword: '纯过日子 · 稳赢' }
  ];

  global.GachaData = {
    RARITIES: RARITIES,
    QUESTIONS: QUESTIONS,
    CARDS: CARDS,
    SLICE_TEMPLATES: SLICE_TEMPLATES,
    FORTUNES: FORTUNES
  };
})(window);
