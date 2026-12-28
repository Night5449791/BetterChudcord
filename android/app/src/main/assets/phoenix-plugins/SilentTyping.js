// @name SilentTyping
// @description Hide that you are typing
// @author Ven
// @author Rini
// @author ImBanana
// @author Etorix
// @tags Chat, Privacy
// @enabled false
// @vencord true
// @modified true
"use strict";
(() => {
  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/api/ChatButtons.ts
  var addChatBarButton = equicord.ui.chatBox.add.bind(equicord.ui.chatBox);
  var updateChatBarButton = equicord.ui.chatBox.update.bind(equicord.ui.chatBox);
  var removeChatBarButton = equicord.ui.chatBox.remove.bind(equicord.ui.chatBox);
  var listChatBarButtons = equicord.ui.chatBox.list.bind(equicord.ui.chatBox);
  var openChatBarButtonMenu = equicord.ui.chatBox.openMenu.bind(equicord.ui.chatBox);

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/api/Commands.ts
  var registerCommand = equicord.commands.register.bind(equicord.commands);
  var unregisterCommand = equicord.commands.unregister.bind(equicord.commands);
  var listCommands = equicord.commands.list.bind(equicord.commands);
  var sendBotMessage = equicord.commands.sendBotMessage.bind(equicord.commands);
  var findOption = equicord.commands.findOption.bind(equicord.commands);
  var generateId = equicord.commands.generateId.bind(equicord.commands);
  var ApplicationCommandType = equicord.commands.ApplicationCommandType;
  var ApplicationCommandInputType = equicord.commands.ApplicationCommandInputType;
  var ApplicationCommandOptionType = equicord.commands.ApplicationCommandOptionType;
  var OptionalMessageOption = equicord.commands.OptionalMessageOption;
  var RequiredMessageOption = equicord.commands.RequiredMessageOption;
  var prepareOption = equicord.commands.prepareOption.bind(equicord.commands);

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/api/ContextMenu.ts
  var addContextMenuItem = equicord.ui.contextMenus.add.bind(equicord.ui.contextMenus);
  var updateContextMenuItem = equicord.ui.contextMenus.update.bind(equicord.ui.contextMenus);
  var removeContextMenuItem = equicord.ui.contextMenus.remove.bind(equicord.ui.contextMenus);
  var listContextMenuItems = equicord.ui.contextMenus.list.bind(equicord.ui.contextMenus);
  var openContextMenu = equicord.ui.contextMenus.open.bind(equicord.ui.contextMenus);
  var addContextMenuPatch = equicord.ui.contextMenus.addPatch.bind(equicord.ui.contextMenus);
  var removeContextMenuPatch = equicord.ui.contextMenus.removePatch.bind(equicord.ui.contextMenus);
  var addGlobalContextMenuPatch = equicord.ui.contextMenus.addGlobalPatch.bind(equicord.ui.contextMenus);
  var removeGlobalContextMenuPatch = equicord.ui.contextMenus.removeGlobalPatch.bind(equicord.ui.contextMenus);
  var findGroupChildrenByChildId = equicord.ui.contextMenus.findGroupChildrenByChildId;

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/api/MemberListDecorators.ts
  var addMemberListDecorator = equicord.memberListDecorators.addMemberListDecorator.bind(equicord.memberListDecorators);
  var removeMemberListDecorator = equicord.memberListDecorators.removeMemberListDecorator.bind(equicord.memberListDecorators);
  var refreshMemberListDecorators = equicord.memberListDecorators.refresh.bind(equicord.memberListDecorators);

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/api/Settings.ts
  var { definePluginSettings, Settings, PlainSettings, SettingsStore } = equicord;

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/utils/constants.ts
  var Devs = Object.freeze({
    Ven: {
      name: "V",
      id: "343383572805058560",
      equicord: true
    },
    thororen: {
      name: "thororen",
      id: "848339671629299742",
      equicord: true
    },
    Cyn: {
      name: "Cynosphere",
      id: "150745989836308480",
      equicord: true
    },
    Megu: {
      name: "Megumin",
      id: "545581357812678656",
      equicord: true
    },
    Samu: {
      name: "Samu",
      id: "702973430449832038",
      equicord: true
    },
    Nyako: {
      name: "nyako",
      id: "118437263754395652",
      equicord: true
    },
    MaiKokain: {
      name: "Mai",
      id: "722647978577363026",
      equicord: true
    },
    amy: {
      name: "Amy",
      id: "603229858612510720",
      equicord: true
    },
    Nuckyz: {
      name: "Nuckyz",
      id: "235834946571337729",
      equicord: true
    },
    D3SOX: {
      name: "D3SOX",
      id: "201052085641281538",
      equicord: true
    },
    Nickyux: {
      name: "Nickyux",
      id: "427146305651998721",
      equicord: true
    },
    JacobTm: {
      name: "Jacob.Tm",
      id: "302872992097107991",
      equicord: true
    },
    afn: {
      name: "afn",
      id: "420043923822608384",
      equicord: true
    },
    KraXen72: {
      name: "KraXen72",
      id: "379304073515499530",
      equicord: true
    },
    TheSun: {
      name: "sunnie",
      id: "406028027768733696",
      equicord: true
    },
    SammCheese: {
      name: "Samm-Cheese",
      id: "372148345894076416",
      equicord: true
    },
    Aria: {
      name: "Syncxv",
      id: "549244932213309442",
      equicord: true
    },
    TheKodeToad: {
      name: "TheKodeToad",
      id: "706152404072267788",
      equicord: true
    },
    LordElias: {
      name: "LordElias",
      id: "319460781567639554",
      equicord: true
    },
    AutumnVN: {
      name: "AutumnVN",
      id: "393694671383166998",
      equicord: true
    },
    RyanCaoDev: {
      name: "RyanCaoDev",
      id: "952235800110694471",
      equicord: true
    },
    UwUDev: {
      name: "UwU",
      id: "691413039156690994",
      equicord: true
    },
    ImLvna: {
      name: "lillith <3",
      id: "799319081723232267",
      equicord: true
    },
    HypedDomi: {
      name: "HypedDomi",
      id: "354191516979429376",
      equicord: true
    },
    castdrian: {
      name: "castdrian",
      id: "224617799434108928",
      equicord: true
    },
    bb010g: {
      name: "bb010g",
      id: "72791153467990016",
      equicord: true
    },
    ant0n: {
      name: "ant0n",
      id: "145224646868860928",
      equicord: true
    },
    Korbo: {
      name: "Korbo",
      id: "455856406420258827",
      equicord: true
    },
    Samwich: {
      name: "Samwich",
      id: "976176454511509554",
      equicord: true
    },
    Av32000: {
      name: "Av32000",
      id: "593436735380127770",
      equicord: true
    },
    Kyuuhachi: {
      name: "Kyuuhachi",
      id: "236588665420251137",
      equicord: true
    },
    nin0dev: {
      name: "nin0dev",
      id: "1395533040914141235",
      equicord: true
    },
    Inbestigator: {
      name: "Inbestigator",
      id: "761777382041714690",
      equicord: true
    },
    newwares: {
      name: "newwares",
      id: "421405303951851520",
      equicord: true
    },
    Sqaaakoi: {
      name: "Sqaaakoi",
      id: "259558259491340288",
      equicord: true
    },
    iamme: {
      name: "i am me",
      id: "984392761929256980",
      equicord: true
    },
    HAHALOSAH: {
      name: "HAHALOSAH",
      id: "903418691268513883",
      equicord: true
    },
    ImBanana: {
      name: "Im_Banana",
      id: "635250116688871425",
      equicord: true
    },
    ScattrdBlade: {
      name: "ScattrdBlade",
      id: "678007540608532491",
      equicord: true
    },
    Moxxie: {
      name: "Moxxie",
      id: "712653921692155965",
      equicord: true
    },
    Ethan: {
      name: "Ethan",
      id: "721717126523781240",
      equicord: true
    },
    nyx: {
      name: "verticalsync.",
      id: "1280505961546649633",
      equicord: true
    },
    Joona: {
      name: "Joona",
      id: "297410829589020673",
      equicord: true
    },
    sadan: {
      name: "sadan",
      id: "521819891141967883",
      equicord: true
    },
    Obsidian: {
      name: "Obsidian",
      id: "683171006717755446",
      equicord: true
    },
    SerStars: {
      name: "SerStars",
      id: "861631850681729045",
      equicord: true
    },
    niko: {
      name: "niko",
      id: "341377368075796483",
      equicord: true
    },
    SomeAspy: {
      name: "SomeAspy",
      id: "516750892372852754",
      equicord: true
    },
    prism: {
      name: "prism",
      id: "390884143749136386",
      equicord: true
    },
    creations: {
      name: "creations",
      id: "209830981060788225",
      equicord: true
    },
    Davri: {
      name: "Davri",
      id: "457579346282938368",
      equicord: true
    },
    Apexo: {
      name: "Apexo",
      id: "228548952687902720"
    },
    Arjix: {
      name: "ArjixWasTaken",
      id: "674710789138939916",
      badge: false
    },
    Trwy: {
      name: "trey",
      id: "354427199023218689"
    },
    botato: {
      name: "botato",
      id: "440990343899643943"
    },
    fawn: {
      name: "fawn",
      id: "336678828233588736"
    },
    rushii: {
      name: "rushii",
      id: "295190422244950017"
    },
    Glitch: {
      name: "Glitchy",
      id: "269567451199569920"
    },
    katlyn: {
      name: "katlyn",
      id: "250322741406859265"
    },
    nea: {
      name: "nea",
      id: "310702108997320705"
    },
    mantikafasi: {
      name: "mantikafasi",
      id: "287555395151593473"
    },
    Xinto: {
      name: "Xinto",
      id: "423915768191647755"
    },
    DustyAngel47: {
      name: "DustyAngel47",
      id: "714583473804935238"
    },
    BanTheNons: {
      name: "BanTheNons",
      id: "460478012794863637"
    },
    BigDuck: {
      name: "BigDuck",
      id: "1024588272623681609"
    },
    AverageReactEnjoyer: {
      name: "Average React Enjoyer",
      id: "1004904120056029256"
    },
    adryd: {
      name: "adryd",
      id: "0"
    },
    Tyman: {
      name: "Tyman",
      id: "487443883127472129"
    },
    kemo: {
      name: "kemo",
      id: "715746190813298788"
    },
    Ducko: {
      name: "Ducko",
      id: "506482395269169153"
    },
    jewdev: {
      name: "jewdev",
      id: "222369866529636353"
    },
    Luna: {
      name: "Luny",
      id: "821472922140803112"
    },
    Vap: {
      name: "Vap0r1ze",
      id: "454072114492866560"
    },
    KingFish: {
      name: "King Fish",
      id: "499400512559382538"
    },
    Commandtechno: {
      name: "Commandtechno",
      id: "296776625432035328"
    },
    rae: {
      name: "rae",
      id: "1398136199503282277"
    },
    pointy: {
      name: "pointy",
      id: "99914384989519872"
    },
    zt: {
      name: "zt",
      id: "289556910426816513"
    },
    captain: {
      name: "Captain",
      id: "347366054806159360"
    },
    nick: {
      name: "nick",
      id: "347884694408265729",
      badge: false
    },
    whqwert: {
      name: "whqwert",
      id: "586239091520176128"
    },
    lewisakura: {
      name: "lewisakura",
      id: "96269247411400704"
    },
    RuiNtD: {
      name: "RuiNtD",
      id: "157917665162297344"
    },
    hunt: {
      name: "hunt-g",
      id: "222800179697287168"
    },
    cloudburst: {
      name: "cloudburst",
      id: "892128204150685769"
    },
    juby: {
      name: "Juby210",
      id: "324622488644616195"
    },
    Alyxia: {
      name: "Alyxia Sother",
      id: "952185386350829688"
    },
    Remty: {
      name: "Remty",
      id: "335055032204656642"
    },
    skyevg: {
      name: "skyevg",
      id: "1090310844283363348"
    },
    Dziurwa: {
      name: "Dziurwa",
      id: "1001086404203389018"
    },
    arHSM: {
      name: "arHSM",
      id: "841509053422632990"
    },
    pylix: {
      name: "pylix",
      id: "492949202121261067"
    },
    Tyler: {
      name: "\\\\GGTyler\\\\",
      id: "143117463788191746"
    },
    FieryFlames: {
      name: "Fiery",
      id: "890228870559698955"
    },
    KannaDev: {
      name: "Kanna",
      id: "317728561106518019"
    },
    carince: {
      name: "carince",
      id: "818323528755314698"
    },
    PandaNinjas: {
      name: "PandaNinjas",
      id: "455128749071925248"
    },
    CatNoir: {
      name: "CatNoir",
      id: "260371016348336128"
    },
    outfoxxed: {
      name: "outfoxxed",
      id: "837425748435796060"
    },
    amia: {
      name: "amia",
      id: "142007603549962240"
    },
    phil: {
      name: "phil",
      id: "305288513941667851"
    },
    rad: {
      name: "rad",
      id: "610945092504780823"
    },
    AndrewDLO: {
      name: "Andrew-DLO",
      id: "434135504792059917"
    },
    Rini: {
      name: "rini",
      id: "0"
    },
    Arrow: {
      name: "arrow",
      id: "958158495302176778"
    },
    Dolfies: {
      name: "Dolfies",
      id: "852892297661906993"
    },
    RuukuLada: {
      name: "RuukuLada",
      id: "119705748346241027"
    },
    blahajZip: {
      name: "blahaj.zip",
      id: "683954422241427471"
    },
    archeruwu: {
      name: "archer_uwu",
      id: "160068695383736320"
    },
    ProffDea: {
      name: "ProffDea",
      id: "609329952180928513"
    },
    UlyssesZhan: {
      name: "UlyssesZhan",
      id: "586808226058862623"
    },
    Board: {
      name: "BoardTM",
      id: "285475344817848320"
    },
    philipbry: {
      name: "philipbry",
      id: "554994003318276106"
    },
    maisymoe: {
      name: "maisy",
      id: "257109471589957632"
    },
    Lexi: {
      name: "Lexi",
      id: "506101469787717658"
    },
    Mopi: {
      name: "Mopi",
      id: "1022189106614243350"
    },
    Grzesiek11: {
      name: "Grzesiek11",
      id: "368475654662127616"
    },
    coolelectronics: {
      name: "coolelectronics",
      id: "696392247205298207"
    },
    Noxillio: {
      name: "Noxillio",
      id: "138616536502894592"
    },
    Elvyra: {
      name: "Elvyra",
      id: "708275751816003615"
    },
    HappyEnderman: {
      name: "Happy enderman",
      id: "1083437693347827764"
    },
    Vishnya: {
      name: "Vishnya",
      id: "282541644484575233"
    },
    JohnyTheCarrot: {
      name: "JohnyTheCarrot",
      id: "132819036282159104"
    },
    puv: {
      name: "puv",
      id: "469441552251355137"
    },
    IcedMarina: {
      name: "icedmarina",
      id: "594406131670188042"
    },
    nakoyasha: {
      name: "nakoyasha",
      id: "222069018507345921"
    },
    Byeoon: {
      name: "byeoon",
      id: "495683688474869781"
    },
    Kaitlyn: {
      name: "kaitlyn",
      id: "306158896630988801"
    },
    PolisanTheEasyNick: {
      name: "Oleh Polisan",
      id: "242305263313485825"
    },
    GabiRP: {
      name: "GabiRP",
      id: "507955112027750401"
    },
    xocherry: {
      name: "xocherry",
      id: "221288171013406720"
    },
    goodbee: {
      name: "goodbee",
      id: "658968552606400512"
    },
    nekohaxx: {
      name: "nekohaxx",
      id: "1176270221628153886"
    },
    Antti: {
      name: "Antti",
      id: "312974985876471810"
    },
    Kylie: {
      name: "Cookie",
      id: "721853658941227088"
    },
    AshtonMemer: {
      name: "AshtonMemer",
      id: "373657230530052099"
    },
    surgedevs: {
      name: "Chloe",
      id: "1084592643784331324"
    },
    Lumap: {
      name: "Lumap",
      id: "585278686291427338"
    },
    relitrix: {
      name: "Relitrix",
      id: "423165393901715456"
    },
    RamziAH: {
      name: "RamziAH",
      id: "1279957227612147747"
    },
    ThaUnknown: {
      name: "ThaUnknown_",
      id: "252390917665718273"
    },
    jamesbt365: {
      name: "jamesbt365",
      id: "158567567487795200"
    },
    Darxoon: {
      name: "Darxoon",
      id: "409745838898937866"
    },
    samsam: {
      name: "samsam",
      id: "400482410279469056"
    },
    Cootshk: {
      name: "Cootshk",
      id: "921605971577548820"
    },
    koish1: {
      name: "koish1",
      id: "291089948709486593",
      badge: false
    },
    alfred: {
      name: "alfred",
      id: "1038466644353232967"
    },
    vv: {
      name: "VV",
      id: "254866377087778816"
    },
    u32: {
      name: "u32",
      id: "1063237286818488351"
    },
    nightmaresan: {
      name: "NightmareSan",
      id: "304239816466235392"
    },
    angelcube: {
      name: "angelcube",
      id: "958505257288208446"
    },
    Lunascape: {
      name: "Lunascape",
      id: "383365021415243776"
    },
    paige: {
      name: "paige",
      id: "1375697625864601650"
    },
    jax: {
      name: "jax",
      id: "1409995768395464754"
    },
    yuna0x0: {
      name: "yuna0x0",
      id: "213656926414831616"
    },
    theo: {
      name: "theo",
      id: "1081551899397992509"
    },
    scattagain: {
      name: "Amelia",
      id: "1098234477626544180"
    },
    Kaede: {
      name: "Kaede",
      id: "1492642701320126504"
    },
    c0nnorgg: {
      name: "c0nnorgg",
      id: "1088882977985003620"
    },
    f3tch: {
      name: "f3tch",
      id: "1016388460929626174"
    },
    kaxtusik: {
      name: "kaxtusik",
      id: "549599621056561152"
    },
    Kaerion: {
      name: "Kaerion",
      id: "1409130527973441658"
    },
    imnotplayinginreallife: {
      name: "I'm not playing in real life",
      id: "841939724306087986"
    },
    Nays: {
      name: "Nays",
      id: "344871509677965313"
    },
    BioTomateDE: {
      name: "BioTomateDE",
      id: "1383525574508679228"
    },
    NiNoX: {
      name: "NiNoX",
      id: "123435354958200833"
    },
    Cramber: {
      name: "Cramber",
      id: "342564015974907914"
    }
  });
  var EquicordDevs = Object.freeze({
    lethied: {
      name: "lethied",
      id: "892246841016590386"
    },
    nobody: {
      name: "nobody",
      id: "0"
    },
    dotdas: {
      name: "dotdas",
      id: "353229259482857475"
    },
    Cortex: {
      name: "Cortex",
      id: "913205935319691335"
    },
    KrystalSkull: {
      name: "krystalskullofficial",
      id: "929208515883569182"
    },
    Naibuu: {
      name: "hs50",
      id: "1120045713867423835"
    },
    nexpid: {
      name: "Nexpid",
      id: "853550207039832084"
    },
    FoxStorm1: {
      name: "FoxStorm1",
      id: "789872551731527690"
    },
    camila314: {
      name: "camila314",
      id: "738592270617542716"
    },
    nickwoah: {
      name: "nickwoah",
      id: "644298972420374528"
    },
    Wolfie: {
      name: "wolfieeeeeeee",
      id: "347096063569559553"
    },
    ryan: {
      name: "ryan",
      id: "479403382994632704"
    },
    MrDiamond: {
      name: "MrDiamond",
      id: "523338295644782592"
    },
    Fres: {
      name: "fres",
      id: "843448897737064448"
    },
    Dams: {
      name: "Dams",
      id: "769939285792653325"
    },
    KawaiianPizza: {
      name: "KawaiianPizza",
      id: "501000986735673347"
    },
    Perny: {
      name: "Perny",
      id: "1101508982570504244"
    },
    Jaxx: {
      name: "Jaxx",
      id: "901016640253227059"
    },
    Balaclava: {
      name: "Balaclava",
      id: "854886148455399436"
    },
    tt: {
      name: "_.tt",
      id: "497966466617049089"
    },
    dat_insanity: {
      name: "dat_insanity",
      id: "0"
    },
    coolesding: {
      name: "cooles",
      id: "406084422308331522"
    },
    MaxHerbold: {
      name: "MaxHerbold",
      id: "1189527130611138663"
    },
    Combatmaster: {
      name: "Combatmaster331",
      id: "790562534503612437"
    },
    Megal: {
      name: "Megal",
      id: "387790666484285441"
    },
    Synth: {
      name: "synthxcx",
      id: "1116836557396119613"
    },
    Hanzy: {
      name: "hanzydev",
      id: "1093131781043126322"
    },
    zoodogood: {
      name: "zoodogood",
      id: "921403577539387454"
    },
    Drag: {
      name: "dragalt_",
      id: "1189903210564038697"
    },
    bhop: {
      name: "femeie",
      id: "442626774841556992"
    },
    Panniku: {
      name: "Panniku",
      id: "703634705152606318"
    },
    Tolgchu: {
      name: "✨Tolgchu✨",
      id: "329671025312923648"
    },
    DaBluLite: {
      name: "DaBluLite",
      id: "582170007505731594"
    },
    meowabyte: {
      name: "meowabyte",
      id: "105170831130234880"
    },
    Fafa: {
      name: "Fafa",
      id: "428188716641812481"
    },
    Colorman: {
      name: "colorman",
      id: "298842558610800650"
    },
    walrus: {
      name: "walrus",
      id: "305317288775778306"
    },
    Prince527: {
      name: "Prince527",
      id: "364105797162237952"
    },
    ThePirateStoner: {
      name: "ThePirateStoner",
      id: "1196220620376121381"
    },
    Sampath: {
      name: "Sampath",
      id: "984015688807100419"
    },
    catcraft: {
      name: "catcraft",
      id: "290162449213292546"
    },
    ShadyGoat: {
      name: "Shady Goat",
      id: "376079696489742338"
    },
    SimplyData: {
      name: "SimplyData",
      id: "301494563514613762"
    },
    keifufu: {
      name: "keifufu",
      id: "469588398110146590"
    },
    Blackilykat: {
      name: "Blackilykat",
      id: "442033332952498177"
    },
    x3rt: {
      name: "x3rt",
      id: "131602100332396544"
    },
    Hen: {
      name: "Hen",
      id: "279266228151779329"
    },
    Crxa: {
      name: "Crxa",
      id: "711604934201704469"
    },
    vmohammad: {
      name: "vMohammad",
      id: "840854894881538079"
    },
    SpikeHD: {
      name: "SpikeHD",
      id: "221757857836564485"
    },
    bep: {
      name: "bep",
      id: "0"
    },
    llytz: {
      name: "llytz",
      id: "1271128098301022240"
    },
    Grzesiek11: {
      name: "Grzesiek11",
      id: "368475654662127616"
    },
    ProffDea: {
      name: "ProffDea",
      id: "609329952180928513"
    },
    HappyEnderman: {
      name: "Happy enderman",
      id: "1083437693347827764"
    },
    arHSM: {
      name: "arHSM",
      id: "841509053422632990"
    },
    Leko: {
      name: "Leko",
      id: "108153734541942784"
    },
    nvhhr: {
      name: "nvhhr",
      id: "165098921071345666"
    },
    Z1xus: {
      name: "Z1xus",
      id: "377450600797044746"
    },
    Oggetto: {
      name: "Oggetto",
      id: "619203349954166804"
    },
    zyqunix: {
      name: "zyqunix",
      id: "1201415921802170388"
    },
    examplegit: {
      name: "example.user",
      id: "175411535357673473"
    },
    Loukios: {
      name: "Loukios",
      id: "211461918127292416"
    },
    vappstar: {
      name: "vappstar",
      id: "747192967311261748"
    },
    voidbbg: {
      name: "voidbbg",
      id: "117126234588184582"
    },
    OIRNOIR: {
      name: "OIRNOIR",
      id: "720842469024989195"
    },
    cassie: {
      name: "cassie",
      id: "280411966126948353"
    },
    mochienya: {
      name: "mochie",
      id: "1043599230247374869"
    },
    okiso: {
      name: "okiso",
      id: "274178934143451137"
    },
    port22exposed: {
      name: "port",
      id: "1318383159645311009"
    },
    PhoenixAceVFX: {
      name: "PhoenixAceVFX",
      id: "1016895892055396484"
    },
    TheArmagan: {
      name: "TheArmagan",
      id: "707309693449535599"
    },
    seth: {
      name: "S€th",
      id: "1273447359417942128"
    },
    SteelTech: {
      name: "SteelTech",
      id: "1344190786476183643"
    },
    talhakf: {
      name: "talhakf",
      id: "1140716160560676976"
    },
    xijexo: {
      name: "xijexo",
      id: "1284113557201620995"
    },
    omaw: {
      name: "omaw",
      id: "1155026301791514655"
    },
    WKoA: {
      name: "WKoA",
      id: "724416180097384498"
    },
    smuki: {
      name: "smuki",
      id: "691517398523576331"
    },
    ItsAlex: {
      name: "ItsAlex",
      id: "551023598203043840"
    },
    Byeoon: {
      name: "byeoon",
      id: "495683688474869781"
    },
    Skully: {
      name: "Skully",
      id: "150298098516754432"
    },
    Buzzy: {
      name: "Buzzy",
      id: "1273353654644117585"
    },
    Reycko: {
      name: "Reycko",
      id: "1123725368004726794"
    },
    Campfire: {
      name: "Campfire",
      id: "376414446840578081"
    },
    Cootshk: {
      name: "Cootshk",
      id: "921605971577548820"
    },
    sliwka: {
      name: "sliwka",
      id: "1165286199628419129"
    },
    bbgaming25k: {
      name: "bbgaming25k",
      id: "851222385528274964"
    },
    davidkra230: {
      name: "davidkra230",
      id: "652699312631054356"
    },
    GroupXyz: {
      name: "GroupXyz",
      id: "950033410229944331"
    },
    Suffocate: {
      name: "Suffocate",
      id: "772601756776923187"
    },
    veygax: {
      name: "veygax",
      id: "1119938236245094521"
    },
    secp192k1: {
      name: "secp192k1",
      id: "477497542205243392"
    },
    VillainsRule: {
      name: "VillainsRule",
      id: "0"
    },
    Etorix: {
      name: "Etorix",
      id: "94597845868355584"
    },
    Johannes7k75: {
      name: "Johannes7k75",
      id: "587701169103699994"
    },
    DiabeloDEV: {
      name: "DiabeloDEV",
      id: "1231342375465390100"
    },
    ryanamay: {
      name: "ryanamay",
      id: "1262793452236570667"
    },
    Mocha: {
      name: "Mocha",
      id: "808802000224518264"
    },
    justjxke: {
      name: "justjxke",
      id: "852558183087472640"
    },
    nicola02nb: {
      name: "nicola02nb",
      id: "257900031351193600"
    },
    qouesm: {
      name: "qouesm",
      id: "130388483494641664"
    },
    CallMeGii: {
      name: "gii",
      id: "156481332652802048"
    },
    mmeta: {
      name: "mmeta",
      id: "297075664530440192"
    },
    SSnowly: {
      name: "Snowy",
      id: "1183482753375809537"
    },
    ZcraftElite: {
      name: "ZcraftElite",
      id: "926788037785047050"
    },
    mart: {
      name: "mja00",
      id: "108698087769260032"
    },
    vei: {
      name: "Vei",
      id: "239414094799699968"
    },
    square: {
      name: "square",
      id: "219363409097916416"
    },
    neoarz: {
      name: "neoarz",
      id: "218675193592283137"
    },
    KamiRu: {
      name: "KamiRu",
      id: "819191621676695563"
    },
    soapphia: {
      name: "soap phia",
      id: "1012095822957133976"
    },
    benjii: {
      name: "Benjii",
      id: "463702169443368970"
    },
    keircn: {
      name: "Key",
      id: "1230319937155760131"
    },
    PWall: {
      name: "PWall",
      id: "0"
    },
    busyboxkitty: {
      name: "busyboxkitty",
      id: "1312185484159483948"
    },
    BioTomateDE: {
      name: "BioTomateDE",
      id: "553499669226061844"
    },
    korzi: {
      name: "korzi",
      id: "740966310875365416"
    },
    yash: {
      name: "yash",
      id: "889150838658977874"
    },
    Leon135: {
      name: "Leon135",
      id: "309275452231385088"
    },
    luqenov: {
      name: "luqenov",
      id: "279448683672502274"
    },
    mshl: {
      name: "m.shl",
      id: "1025245410224263258"
    },
    Ape: {
      name: "Ape",
      id: "722832640360841308"
    },
    Kiri: {
      name: "Kiri",
      id: "310525496771346434"
    },
    pointy: {
      name: "pointy",
      id: "99914384989519872"
    },
    dka: {
      name: "DKA",
      id: "119386840624005121"
    },
    Gir0fa: {
      name: "gir0fa",
      id: "1282734265955520545"
    },
    yonn2222: {
      name: "yonn2222",
      id: "821835831844012103"
    },
    Moowi: {
      name: "Moowi",
      id: "246128594756173824"
    },
    sketchmyname: {
      name: "sketchmyname",
      id: "1412164910443663491"
    },
    NassCT: {
      name: "NassCT",
      id: "354996937868705793"
    },
    yafyx: {
      name: "kiniyaku",
      id: "658209494609821699"
    },
    dhopcs: {
      name: "dhopcs",
      id: "206309860038410240"
    },
    qdnx: {
      name: "qdnx",
      id: "1374803023506702508"
    },
    BachLe2000: {
      name: "BachLe2000",
      id: "624091967625625610"
    },
    pandaptable: {
      name: "pandaptable",
      id: "97153209843335168"
    },
    SobakinTech: {
      name: "sobakintech",
      id: "745203026335236178"
    },
    Nyro: {
      name: "zeyno36",
      id: "1325431712406179962"
    },
    Jahsohsani: {
      name: "jahsohsani",
      id: "806442568564604968"
    },
    dawn: {
      name: "dawn",
      id: "604653220341743618"
    },
    Willow: {
      name: "Willow",
      id: "965933914092888074"
    },
    kat: {
      name: "kat",
      id: "665120188047556609"
    },
    Star123451: {
      name: "Star123451",
      id: "1037526188039618560"
    },
    auggeeo: {
      name: "August (auggeeo)",
      id: "594864203102158859"
    },
    bastih18: {
      name: "bastih18",
      id: "273797150880563201"
    },
    lucabeyer: {
      name: "luca.beyer",
      id: "405090676771127317"
    },
    benjas333: {
      name: "benjas333",
      id: "456577284464443394"
    },
    k304: {
      name: "k304",
      id: "255004979637649408"
    },
    ELJoOker: {
      name: "ELJoOker",
      id: "605894319408283678"
    },
    penguinwokrs: {
      name: "penguinwokrs",
      id: "385266832136863746"
    },
    Kurt: {
      name: "Kurt",
      id: "112222963276750848"
    },
    heart_menace: {
      name: "heart_menace",
      id: "281162701303185408"
    },
    tie: {
      name: "tie",
      id: "783087994419675201"
    },
    itzmeshadow999: {
      name: "ItzMeShadow999",
      id: "1065604516399026176"
    },
    rot: {
      name: "rot",
      id: "1021210809164111932"
    },
    dev0xz02: {
      name: "dev0xz02",
      id: "1135547862533550141"
    },
    ShaunLWM: {
      name: "sprxsheep",
      id: "130964561900732416"
    },
    Rockykln: {
      name: "Rockykln",
      id: "722068753617125466"
    },
    greyxp1: {
      name: "greyxp1",
      id: "1233920168196046892"
    },
    rusk: {
      name: "rusk",
      id: "1143039379317719121"
    }
  });
  var PermissionsBits = Object.freeze({
    CREATE_INSTANT_INVITE: 1n << 0n,
    KICK_MEMBERS: 1n << 1n,
    BAN_MEMBERS: 1n << 2n,
    ADMINISTRATOR: 1n << 3n,
    MANAGE_CHANNELS: 1n << 4n,
    MANAGE_GUILD: 1n << 5n,
    ADD_REACTIONS: 1n << 6n,
    STREAM: 1n << 9n,
    VIEW_CHANNEL: 1n << 10n,
    SEND_MESSAGES: 1n << 11n,
    MANAGE_MESSAGES: 1n << 13n,
    EMBED_LINKS: 1n << 14n,
    ATTACH_FILES: 1n << 15n,
    READ_MESSAGE_HISTORY: 1n << 16n,
    USE_EXTERNAL_EMOJIS: 1n << 18n,
    CONNECT: 1n << 20n,
    MUTE_MEMBERS: 1n << 22n,
    DEAFEN_MEMBERS: 1n << 23n,
    MOVE_MEMBERS: 1n << 24n,
    USE_VAD: 1n << 25n,
    MANAGE_ROLES: 1n << 28n,
    MANAGE_GUILD_EXPRESSIONS: 1n << 30n,
    USE_EXTERNAL_STICKERS: 1n << 37n,
    SEND_MESSAGES_IN_THREADS: 1n << 38n,
    MODERATE_MEMBERS: 1n << 40n,
    CREATE_GUILD_EXPRESSIONS: 1n << 43n,
    SEND_VOICE_MESSAGES: 1n << 46n,
    PIN_MESSAGES: 1n << 51n
  });

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/utils/native.ts
  var setDraft = equicord.native.setDraft?.bind(equicord.native);
  var setSilentTyping = equicord.native.setSilentTyping?.bind(equicord.native);
  var openChannel = equicord.native.openChannel?.bind(equicord.native);
  var openUserProfile = equicord.native.openUserProfile?.bind(equicord.native);
  var openAccountPanelProfile = equicord.native.openAccountPanelProfile?.bind(equicord.native);
  var anonymisedUploads = equicord.native.anonymisedUploads?.bind(equicord.native);
  var selfVideo = equicord.native.selfVideo?.bind(equicord.native);
  var toggleSelfVideo = equicord.native.toggleSelfVideo?.bind(equicord.native);
  var showToast = equicord.native.showToast?.bind(equicord.native);
  var speak = equicord.native.speak?.bind(equicord.native);
  var requestSpeechVoices = equicord.native.requestSpeechVoices?.bind(equicord.native);
  var openExternal = equicord.native.openExternal?.bind(equicord.native);
  var spawnMpv = equicord.native.spawnMpv?.bind(equicord.native);
  var downloadToDownloads = equicord.native.downloadToDownloads?.bind(equicord.native);
  var showItemInFolder = equicord.native.showItemInFolder?.bind(equicord.native);
  var toggleDevTools = equicord.native.toggleDevTools?.bind(equicord.native);
  var resolveTimeZone = equicord.native.resolveTimeZone?.bind(equicord.native);
  var replaceLastInDraft = equicord.native.replaceLastInDraft?.bind(equicord.native);
  var getSpotifyState = equicord.native.getSpotifyState?.bind(equicord.native);
  var setDevBanner = equicord.native.setDevBanner?.bind(equicord.native);
  var setTypingTweaks = equicord.native.setTypingTweaks?.bind(equicord.native);
  var setMusicLyrics = equicord.native.setMusicLyrics?.bind(equicord.native);
  var setExternalMusicState = equicord.native.setExternalMusicState?.bind(equicord.native);
  var setMicLoopback = equicord.native.setMicLoopback?.bind(equicord.native);
  var setStreamerMode = equicord.native.setStreamerMode?.bind(equicord.native);
  var setLocalActivity = equicord.native.setLocalActivity?.bind(equicord.native);
  var setMemberBanners = equicord.native.setMemberBanners?.bind(equicord.native);
  var setEditUserBanners = equicord.native.setEditUserBanners?.bind(equicord.native);
  var setCustomUserColors = equicord.native.setCustomUserColors?.bind(equicord.native);
  var setIrcColors = equicord.native.setIrcColors?.bind(equicord.native);
  var setEditUserColors = equicord.native.setEditUserColors?.bind(equicord.native);
  var setContentWarnings = equicord.native.setContentWarnings?.bind(equicord.native);
  var setUserAvatars = equicord.native.setUserAvatars?.bind(equicord.native);
  var usrbgBanner = equicord.native.usrbgBanner?.bind(equicord.native);
  var setUsrbgBanners = equicord.native.setUsrbgBanners?.bind(equicord.native);
  var profileBanners = equicord.native.profileBanners?.bind(equicord.native);
  var setRelativeTimeFloor = equicord.native.setRelativeTimeFloor?.bind(equicord.native);
  var selfVoiceState = equicord.native.selfVoiceState?.bind(equicord.native);
  var toggleSelfMute = equicord.native.toggleSelfMute?.bind(equicord.native);
  var toggleSelfDeaf = equicord.native.toggleSelfDeaf?.bind(equicord.native);
  var getDebugInfo = equicord.native.getDebugInfo?.bind(equicord.native);
  var relaunch = equicord.native.relaunch?.bind(equicord.native);
  var listPluginSettings = equicord.native.listPluginSettings?.bind(equicord.native);
  var openEquicordSettings = equicord.native.openEquicordSettings?.bind(equicord.native);
  var openSettingsFolder = equicord.native.openSettingsFolder?.bind(equicord.native);
  var checkForUpdates = equicord.native.checkForUpdates?.bind(equicord.native);

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/api/Stores.ts
  var { stores } = equicord;
  var UserStore = Object.freeze({ getCurrentUser: stores.me, getUser: stores.user });
  var GuildStore = Object.freeze({ getGuild: stores.guild, getGuilds: stores.guilds, getGuildSettings: stores.guildSettings });
  var ChannelStore = Object.freeze({ getChannel: stores.channel, getChannels: stores.channels });
  var SelectedChannelStore = Object.freeze({ getChannelId: stores.activeChannelId });
  var WindowStore = Object.freeze({ isFocused: stores.windowFocused });
  var RelationshipStore = Object.freeze({
    getRelationship: stores.relationship,
    getFriends: stores.friends,
    getBlocked: stores.blocked,
    getPendingRequests: stores.pendingRequests
  });
  var VoiceStateStore = Object.freeze({ getVoiceStateForUser: stores.voiceState, getVoiceStatesForChannel: stores.voiceChannelUsers, getVoiceStates: stores.voiceStates });
  var PresenceStore = Object.freeze({
    getPresence: stores.presence,
    getPresenceByActivity: stores.presenceByActivity,
    getStatus: stores.status
  });
  var MessageStore = Object.freeze({ getMessage: stores.message, getMessages: stores.messages });
  var FrecencyStore = Object.freeze({ getCurrentValue: stores.frecency, load: stores.loadFrecency, setFavoriteGif: stores.setFavoriteGif });
  function profileBase(userId, profile, badges) {
    return {
      userId,
      accentColor: profile.accent_color ?? null,
      badges: badges ?? [],
      banner: profile.banner ?? void 0,
      bio: profile.bio ?? void 0,
      pronouns: profile.pronouns ?? void 0,
      profileEffectId: profile.profile_effect?.id ?? void 0,
      themeColors: Array.isArray(profile.theme_colors) ? profile.theme_colors : void 0
    };
  }
  var UserProfileStore = Object.freeze({
    getUserProfile(userId) {
      const response = stores.profile(userId);
      if (!response?.user_profile) return null;
      return {
        ...profileBase(userId, response.user_profile, response.badges),
        premiumType: response.premium_type ?? void 0,
        premiumSince: response.premium_since ? new Date(response.premium_since) : null,
        premiumGuildSince: response.premium_guild_since ? new Date(response.premium_guild_since) : null,
        legacyUsername: response.legacy_username ?? void 0
      };
    },
    getGuildMemberProfile(userId, guildId) {
      const response = guildId ? stores.profile(userId, guildId) : void 0;
      if (!response?.guild_member_profile) return null;
      return profileBase(userId, response.guild_member_profile, response.guild_badges);
    }
  });
  var StreamerModeStore = Object.freeze({ get enabled() {
    return equicord.native.streamerMode?.() === true;
  } });
  var { DraftType } = equicord.commands;
  var DraftStore = Object.freeze({
    getDraft: (channelId, draftType) => draftType === DraftType.ChannelMessage ? equicord.composer.getDraft(channelId) : "",
    getDrafts: equicord.composer.getDrafts
  });
  var UploadAttachmentStore = Object.freeze({
    getUpload: equicord.commands.uploads.getUpload,
    getUploads: equicord.commands.uploads.getUploads,
    getFirstUpload: equicord.commands.uploads.getFirstUpload,
    getUploadCount: equicord.commands.uploads.getUploadCount
  });
  var UploadManager = Object.freeze({ clearAll: equicord.commands.uploads.clearAll });
  var MediaEngineStore = Object.freeze({
    isSelfMute: () => {
      const state = selfVoiceState?.();
      return Boolean(state?.mute || state?.deaf);
    },
    isSelfDeaf: () => Boolean(selfVoiceState?.()?.deaf)
  });
  var VoiceActions = Object.freeze({
    toggleSelfMute: () => toggleSelfMute?.() ?? false,
    toggleSelfDeaf: () => toggleSelfDeaf?.() ?? false
  });
  var ALL_PERMISSIONS = (1n << 64n) - 1n;
  var THREAD_TYPES = /* @__PURE__ */ new Set([10, 11, 12]);
  function toBits(value) {
    try {
      return BigInt(String(value ?? 0));
    } catch {
      return 0n;
    }
  }
  function computePermissions(context, userId, rolesOrGuild) {
    const fallbackRoles = Array.isArray(rolesOrGuild) ? rolesOrGuild : void 0;
    const snapshot = Array.isArray(rolesOrGuild) ? void 0 : rolesOrGuild;
    const isChannel = typeof context.type === "number";
    const guildId = isChannel ? context.guild_id : context.id;
    const guild = typeof guildId === "string" ? snapshot?.id === guildId ? snapshot : stores.guild(guildId) : void 0;
    const uid = userId ?? stores.me()?.id;
    if (!guild || !uid) return void 0;
    if (String(guild.owner_id ?? "") === uid) return ALL_PERMISSIONS;
    const member = (Array.isArray(guild.members) ? guild.members : []).find((m) => String(m?.user?.id ?? m?.user_id ?? "") === uid);
    const roles = Array.isArray(guild.roles) ? guild.roles : [];
    const everyone = roles.find((r) => String(r?.id ?? "") === guildId);
    const assigned = member?.roles ?? fallbackRoles;
    if (!everyone || !Array.isArray(assigned)) return void 0;
    const roleIds = new Set(assigned.map(String));
    let perms = toBits(everyone.permissions);
    for (const r of roles) {
      if (roleIds.has(String(r?.id ?? ""))) perms |= toBits(r.permissions);
    }
    if ((perms & PermissionsBits.ADMINISTRATOR) !== 0n) return ALL_PERMISSIONS;
    if (!isChannel) return perms;
    const source = THREAD_TYPES.has(context.type) && context.parent_id ? stores.channel(context.parent_id) ?? context : context;
    const overwrites = Array.isArray(source.permission_overwrites) ? source.permission_overwrites : [];
    const everyoneOw = overwrites.find((ow) => String(ow?.id ?? "") === guildId);
    if (everyoneOw) perms = perms & ~toBits(everyoneOw.deny) | toBits(everyoneOw.allow);
    let roleAllow = 0n;
    let roleDeny = 0n;
    for (const ow of overwrites) {
      const id = String(ow?.id ?? "");
      if (id === guildId || !roleIds.has(id) || ow.type !== 0 && ow.type !== "role") continue;
      roleAllow |= toBits(ow.allow);
      roleDeny |= toBits(ow.deny);
    }
    perms = perms & ~roleDeny | roleAllow;
    const memberOw = overwrites.find((ow) => String(ow?.id ?? "") === uid && (ow.type === 1 || ow.type === "member"));
    if (memberOw) perms = perms & ~toBits(memberOw.deny) | toBits(memberOw.allow);
    return perms;
  }
  function can(permission, context, userId) {
    const perms = context && computePermissions(context, userId);
    return perms !== void 0 && (perms & permission) === permission;
  }
  var PermissionStore = Object.freeze({ can, computePermissions });

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/utils/modal.ts
  var openModal = equicord.ui.modals.open.bind(equicord.ui.modals);
  var showAlert = equicord.ui.modals.alert.bind(equicord.ui.modals);
  var confirmAction = equicord.ui.modals.confirm.bind(equicord.ui.modals);

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/shared/utils/types.ts
  var { OptionType } = equicord;
  var types_default = equicord.definePlugin;

  // ../../../../../../../tmp/opencode/Equicord-2/plugins/silentTyping/index.ts
  var settings = definePluginSettings({
    enabledGlobally: {
      type: OptionType.BOOLEAN,
      description: "Toggle functionality of your own typing indicator globally.",
      default: true,
      onChange: refresh
    },
    hideChatBoxTypingIndicators: {
      type: OptionType.BOOLEAN,
      description: "Hide other users' typing indicators from above the chat bar.",
      default: false,
      onChange: refreshIndicators
    },
    hideMembersListTypingIndicators: {
      type: OptionType.BOOLEAN,
      description: "Hide other users' typing indicators from the members list.",
      default: false,
      onChange: refreshIndicators
    },
    hideDmListTypingIndicators: {
      type: OptionType.BOOLEAN,
      description: "Hide typing indicators on conversations in the Direct Messages list.",
      default: false,
      onChange: refreshIndicators
    },
    chatIcon: {
      type: OptionType.BOOLEAN,
      description: "Show an icon in the chat bar for modifying the plugin on the go.",
      default: true,
      onChange: syncSlots
    },
    chatIconLeftClickAction: {
      type: OptionType.SELECT,
      description: "What to do when left clicking the chat icon.",
      options: [
        { label: "Toggle Typing Globally", value: "global" },
        { label: "Toggle Typing in Channel", value: "channel", default: true },
        { label: "Toggle Typing in Guild", value: "guild" },
        { label: "Open Plugin Settings", value: "settings" }
      ]
    },
    chatIconMiddleClickAction: {
      type: OptionType.SELECT,
      description: "What to do when middle clicking the chat icon.",
      options: [
        { label: "Toggle Typing Globally", value: "global" },
        { label: "Toggle Typing in Channel", value: "channel" },
        { label: "Toggle Typing in Guild", value: "guild" },
        { label: "Open Plugin Settings", value: "settings", default: true }
      ]
    },
    chatIconRightClickAction: {
      type: OptionType.SELECT,
      description: "What to do when right clicking the chat icon.",
      options: [
        { label: "Toggle Typing Globally", value: "global", default: true },
        { label: "Toggle Typing in Channel", value: "channel" },
        { label: "Toggle Typing in Guild", value: "guild" },
        { label: "Open Plugin Settings", value: "settings" }
      ]
    },
    chatContextMenu: {
      type: OptionType.BOOLEAN,
      description: "Show a dropdown in the chat context menu to modify plugin settings on the go.",
      default: true,
      onChange: syncSlots
    },
    defaultHidden: {
      type: OptionType.BOOLEAN,
      description: 'If enabled, the plugin will hide your typing from others in any DMs/channels/guilds not listed in "Disabled Locations" below. If disabled, the plugin will show your typing to others for any DMs/channels/guilds not listed in "Enabled Locations" below.',
      default: true,
      onChange: refresh
    },
    alwaysEnableInActiveVoiceChat: {
      type: OptionType.BOOLEAN,
      description: "Always allow your typing indicator to show when typing in a voice channel you are connected to.",
      default: false,
      onChange: refresh
    },
    temporaryEnableThresholdServers: {
      type: OptionType.NUMBER,
      description: "Temporarily allow your typing indicator to show for this many seconds after sending a message in a server channel. If the typing indicator is already visible in the channel, this setting will have no effect.",
      default: 0,
      onChange: refresh
    },
    temporaryEnableThresholdDirectMessages: {
      type: OptionType.NUMBER,
      description: "Temporarily allow your typing indicator to show for this many seconds after sending a message in a DM or Group DM. If the typing indicator is already visible in the channel, this setting will have no effect.",
      default: 0,
      onChange: refresh
    },
    enabledLocations: {
      type: OptionType.STRING,
      description: 'Enable functionality for these IDs. Accepts a comma separated list of DM IDs, channel IDs, and guild IDs. Only used if "Default Hidden" is disabled.',
      default: "",
      onChange: refresh
    },
    disabledLocations: {
      type: OptionType.STRING,
      description: 'Disable functionality for these IDs. Accepts a comma separated list of DM IDs, channel IDs, and guild IDs. Only used if "Default Hidden" is enabled.',
      default: "",
      onChange: refresh
    }
  });
  var lastChannelId;
  var removeButton;
  var refreshTimer;
  var lastSentByChannel = /* @__PURE__ */ new Map();
  var typing = /* @__PURE__ */ new Map();
  var expiry;
  var removeIndicator;
  function refreshIndicators() {
    clearTimeout(expiry);
    const now = Date.now();
    let next = Infinity;
    const names = [];
    for (const [key, entry] of typing) {
      if (entry.expires <= now) {
        typing.delete(key);
        continue;
      }
      next = Math.min(next, entry.expires);
      if (entry.channel === lastChannelId) names.push(entry.name);
    }
    if (next < Infinity) expiry = setTimeout(refreshIndicators, next - now);
    refreshMemberListDecorators();
    if (settings.store.hideChatBoxTypingIndicators || !names.length) {
      removeIndicator?.();
      removeIndicator = void 0;
      return;
    }
    const text = names.length === 1 ? `${names[0]} is typing...` : `${names.length} people are typing...`;
    const node = { type: "text", text, color: "muted", size: 12 };
    if (removeIndicator) updateChatBarButton("silent-typing-users", { node });
    else removeIndicator = addChatBarButton("silent-typing-users", { chat: "main", node });
  }
  function getEffectiveList() {
    const raw = settings.store.defaultHidden ? settings.store.disabledLocations : settings.store.enabledLocations;
    return (raw || "").split(",").map((id) => id.trim()).filter(Boolean);
  }
  function isGloballyEnabled() {
    return settings.store.enabledGlobally;
  }
  function isImplicitlyAllowed(channelId) {
    if (!channelId) return 0;
    const channel = ChannelStore.getChannel(channelId);
    const me = UserStore.getCurrentUser()?.id;
    if (settings.store.alwaysEnableInActiveVoiceChat && me && VoiceStateStore.getVoiceStateForUser(me)?.channel_id === channelId) {
      return 1;
    }
    const threshold = channel?.guild_id ? settings.store.temporaryEnableThresholdServers : settings.store.temporaryEnableThresholdDirectMessages;
    if (threshold <= 0 || !me) return 0;
    const trackedTs = lastSentByChannel.get(channelId);
    if (trackedTs !== void 0 && Date.now() < trackedTs + threshold * 1e3) {
      return 2;
    }
    const recent = MessageStore.getMessages(channelId, 50).some((message) => {
      if (message.author?.id !== me) return false;
      const ts = typeof message.timestamp === "number" ? message.timestamp : Date.parse(message.timestamp);
      return Number.isFinite(ts) && Date.now() < ts + threshold * 1e3;
    });
    return recent ? 2 : 0;
  }
  function isExplicitlyDisallowed(channelId) {
    if (!isGloballyEnabled()) return false;
    const channel = channelId ? ChannelStore.getChannel(channelId) : void 0;
    const guildId = channel?.guild_id;
    const effective = getEffectiveList();
    if (settings.store.defaultHidden) {
      return !(guildId && effective.includes(guildId)) && !(channelId && effective.includes(channelId));
    }
    return Boolean(guildId && effective.includes(guildId) || channelId && effective.includes(channelId));
  }
  function typingHidden(channelId) {
    return isExplicitlyDisallowed(channelId) && isImplicitlyAllowed(channelId) === 0;
  }
  function blockTyping(channelId) {
    lastChannelId = channelId;
    const hidden = typingHidden(channelId);
    if (removeButton) updateChatBarButton("silent-typing", buttonState());
    return hidden;
  }
  function buttonState() {
    const channel = lastChannelId ? ChannelStore.getChannel(lastChannelId) : void 0;
    const effective = getEffectiveList();
    const disallowed = isExplicitlyDisallowed(lastChannelId);
    const implicit = isImplicitlyAllowed(lastChannelId);
    const active = disallowed && implicit === 0;
    const location = channel?.guild_id && effective.includes(channel.guild_id) ? "Guild" : lastChannelId && effective.includes(lastChannelId) ? "Channel" : "Global";
    const tooltip = isGloballyEnabled() ? implicit === 1 ? "Typing Always Visible In The Connected Voice Channel Chat" : implicit === 2 ? "Typing Temporarily Visible In This Channel Due To A Recent Message" : disallowed ? `Typing Hidden (${location})` : `Typing Visible (${location})` : "Typing Visible (Global)";
    return {
      icon: "icons/Keyboard.svg",
      active,
      color: active ? "danger" : "default",
      tooltip
    };
  }
  function refresh() {
    const {
      defaultHidden,
      alwaysEnableInActiveVoiceChat,
      temporaryEnableThresholdServers,
      temporaryEnableThresholdDirectMessages
    } = settings.store;
    const enabled = isGloballyEnabled();
    const hideAll = enabled && defaultHidden && !getEffectiveList().length && !alwaysEnableInActiveVoiceChat && !temporaryEnableThresholdServers && !temporaryEnableThresholdDirectMessages;
    setSilentTyping?.(hideAll, enabled && !hideAll);
    if (removeButton) updateChatBarButton("silent-typing", buttonState());
  }
  function toggleGlobal() {
    settings.store.enabledGlobally = !settings.store.enabledGlobally;
    refresh();
  }
  function toggleLocation(id) {
    const ids = getEffectiveList();
    const idx = ids.indexOf(id);
    if (idx >= 0) ids.splice(idx, 1);
    else ids.push(id);
    if (settings.store.defaultHidden) {
      settings.store.disabledLocations = ids.join(", ");
    } else {
      settings.store.enabledLocations = ids.join(", ");
    }
    refresh();
  }
  function performAction(action, channelId, guildId) {
    lastChannelId = channelId ?? lastChannelId;
    switch (action) {
      case "global":
        toggleGlobal();
        break;
      case "channel":
        if (channelId) toggleLocation(channelId);
        else toggleGlobal();
        break;
      case "guild": {
        const id = guildId ?? (channelId && ChannelStore.getChannel(channelId)?.guild_id);
        if (id) toggleLocation(id);
        break;
      }
      case "settings":
        openModal({ title: "SilentTyping", size: "lg", body: { type: "plugin_settings", name: "SilentTyping" } });
        break;
    }
  }
  function syncSlots() {
    if (settings.store.chatIcon && !removeButton) {
      removeButton = addChatBarButton("silent-typing", {
        ...buttonState(),
        onClick: ({ channelId, guildId }) => performAction(settings.store.chatIconLeftClickAction, channelId, guildId),
        onAuxClick: ({ channelId, guildId }) => performAction(settings.store.chatIconMiddleClickAction, channelId, guildId),
        onContextMenu: ({ channelId, guildId }) => performAction(settings.store.chatIconRightClickAction, channelId, guildId)
      });
    } else if (!settings.store.chatIcon && removeButton) {
      removeButton();
      removeButton = void 0;
    }
  }
  types_default({
    name: "SilentTyping",
    description: "Hide that you are typing",
    authors: [Devs.Ven, Devs.Rini, Devs.ImBanana, EquicordDevs.Etorix],
    isVencord: true,
    isModified: true,
    tags: ["Chat", "Privacy"],
    settings,
    renderMemberListDecorator({ type, user, channel }) {
      if (!typing.size) return;
      const dm = type === "dm";
      if (dm ? settings.store.hideDmListTypingIndicators : settings.store.hideMembersListTypingIndicators) return;
      const entry = dm ? Array.from(typing.values()).find((item) => item.channel === channel?.id) : typing.get(`${lastChannelId}:${user?.id}`);
      if (entry) return { text: "•••", color: "brand", tooltip: `${entry.name} is typing...` };
    },
    contextMenus: {
      "textarea-context"(children) {
        if (!settings.store.chatContextMenu) return;
        const group = findGroupChildrenByChildId("submit-button", children);
        if (!group) return;
        const idx = group.findIndex((c) => c?.id === "submit-button");
        group.splice(idx >= 0 ? idx : 0, 0, {
          id: "vc-silent-typing",
          label: "Silent Typing",
          children: [
            { id: "vc-silent-typing-enabled", label: "Enabled", checked: settings.store.enabledGlobally, onClick: toggleGlobal },
            { id: "vc-silent-typing-chat-bar-indicators", label: "Chat Bar Indicators", checked: settings.store.hideChatBoxTypingIndicators, onClick: () => settings.store.hideChatBoxTypingIndicators = !settings.store.hideChatBoxTypingIndicators },
            { id: "vc-silent-typing-members-list-indicators", label: "Members List Indicators", checked: settings.store.hideMembersListTypingIndicators, onClick: () => settings.store.hideMembersListTypingIndicators = !settings.store.hideMembersListTypingIndicators },
            { id: "vc-silent-typing-dm-list-indicators", label: "DM List Indicators", checked: settings.store.hideDmListTypingIndicators, onClick: () => settings.store.hideDmListTypingIndicators = !settings.store.hideDmListTypingIndicators },
            { id: "vc-silent-typing-chat-icon", label: "Chat Icon", checked: settings.store.chatIcon, onClick: () => settings.store.chatIcon = !settings.store.chatIcon },
            { id: "vc-silent-typing-default", label: "Default Hidden", checked: settings.store.defaultHidden, onClick: () => settings.store.defaultHidden = !settings.store.defaultHidden }
          ]
        });
      }
    },
    start() {
      lastChannelId = SelectedChannelStore.getChannelId() ?? void 0;
      syncSlots();
      refresh();
    },
    stop() {
      typing.clear();
      refreshIndicators();
      clearTimeout(refreshTimer);
      refreshTimer = void 0;
      removeButton?.();
      removeButton = void 0;
      lastChannelId = void 0;
      lastSentByChannel.clear();
      setSilentTyping?.(false);
    },
    commands: [
      {
        name: "silent-typing",
        description: "Hide your typing indicator from chat.",
        inputType: ApplicationCommandInputType.BUILT_IN,
        options: [
          {
            name: "toggle",
            description: "Toggle functionality globally, for the channel, or for the guild.",
            required: false,
            type: ApplicationCommandOptionType.STRING,
            choices: [
              { name: "Global", label: "Global", value: "global" },
              { name: "Channel", label: "Channel", value: "channel" },
              { name: "Guild", label: "Guild", value: "guild" }
            ]
          },
          {
            name: "chat-bar-indicators",
            description: "Hide other users' typing indicators from above the chat bar.",
            required: false,
            type: ApplicationCommandOptionType.BOOLEAN
          },
          {
            name: "members-list-indicators",
            description: "Hide other users' typing indicators from the members list.",
            required: false,
            type: ApplicationCommandOptionType.BOOLEAN
          },
          {
            name: "dm-list-indicators",
            description: "Hide typing indicators on conversations in the Direct Messages list.",
            required: false,
            type: ApplicationCommandOptionType.BOOLEAN
          },
          {
            name: "chat-icon",
            description: "Show an icon in the chat bar for toggling the plugin on the go.",
            required: false,
            type: ApplicationCommandOptionType.BOOLEAN
          },
          {
            name: "chat-context-menu",
            description: "Show a dropdown in the chat context menu to toggle plugin settings on the go.",
            required: false,
            type: ApplicationCommandOptionType.BOOLEAN
          },
          {
            name: "default-hidden",
            description: "Whether to hide typing in DMs/channels/guilds by default or not.",
            required: false,
            type: ApplicationCommandOptionType.BOOLEAN
          }
        ],
        execute(args, ctx) {
          let updated = false;
          const location = findOption(args, "toggle");
          if (typeof location === "string") {
            updated = true;
            if (location === "global") toggleGlobal();
            else {
              const locationId = location === "guild" ? ctx.channel.guild_id : ctx.channel.id;
              if (locationId) toggleLocation(locationId);
            }
          }
          const booleans = [
            ["chat-bar-indicators", "hideChatBoxTypingIndicators"],
            ["members-list-indicators", "hideMembersListTypingIndicators"],
            ["dm-list-indicators", "hideDmListTypingIndicators"],
            ["chat-icon", "chatIcon"],
            ["chat-context-menu", "chatContextMenu"],
            ["default-hidden", "defaultHidden"]
          ];
          for (const [option, key] of booleans) {
            const value = findOption(args, option);
            if (typeof value !== "boolean") continue;
            updated = true;
            settings.store[key] = value;
          }
          syncSlots();
          refresh();
          sendBotMessage(ctx.channel.id, {
            content: updated ? "Silent typing settings updated." : "No changes made to silent typing settings."
          });
        }
      }
    ],
    onBeforeRestRequest(request) {
      if (request.method !== "POST") return;
      const channelId = /^\/channels\/(\d+)\/typing(?:\?|$)/.exec(request.url)?.[1];
      if (channelId && blockTyping(channelId)) return { cancel: true };
    },
    gatewayBefore: {
      "equicord:typing-before"(data) {
        if (typeof data?.channel_id !== "string" || blockTyping(data.channel_id)) return false;
        return { allow: true };
      },
      TYPING_START(data) {
        const { hideChatBoxTypingIndicators, hideMembersListTypingIndicators, hideDmListTypingIndicators } = settings.store;
        if (!hideChatBoxTypingIndicators && !hideMembersListTypingIndicators && !hideDmListTypingIndicators) return;
        const channel = data?.channel_id;
        const user = data?.user_id;
        if (!channel || !user) return;
        const guild = data.guild_id ?? ChannelStore.getChannel(channel)?.guild_id;
        const hideList = guild ? hideMembersListTypingIndicators : hideDmListTypingIndicators;
        if (!hideChatBoxTypingIndicators && !hideList) return;
        if (hideChatBoxTypingIndicators && hideList) return false;
        if (user === UserStore.getCurrentUser()?.id) return false;
        const author = data.member?.user ?? UserStore.getUser(user);
        const name = data.member?.nick || author?.global_name || author?.username || "Someone";
        typing.set(`${channel}:${user}`, { channel, name, expires: Date.now() + 1e4 });
        refreshIndicators();
        return false;
      }
    },
    gateway: {
      READY() {
        typing.clear();
        refreshIndicators();
      },
      "equicord:channel-select"({ channelId }) {
        lastChannelId = channelId;
        if (typing.size) refreshIndicators();
        if (removeButton) updateChatBarButton("silent-typing", buttonState());
      },
      VOICE_STATE_UPDATE(state) {
        if (!settings.store.alwaysEnableInActiveVoiceChat) return;
        if (state?.user_id === UserStore.getCurrentUser()?.id) refresh();
      },
      MESSAGE_CREATE(message) {
        if (typing.delete(`${message.channel_id}:${message.author?.id}`)) refreshIndicators();
        if (message.author?.id !== UserStore.getCurrentUser()?.id) return;
        if (typeof message.channel_id === "string") {
          const ts = typeof message.timestamp === "number" ? message.timestamp : message.timestamp ? Date.parse(message.timestamp) : Date.now();
          lastSentByChannel.set(message.channel_id, Number.isFinite(ts) ? ts : Date.now());
        }
        const threshold = message.guild_id ? settings.store.temporaryEnableThresholdServers : settings.store.temporaryEnableThresholdDirectMessages;
        if (threshold > 0) {
          refresh();
          clearTimeout(refreshTimer);
          refreshTimer = setTimeout(refresh, threshold * 1e3 + 25);
        }
      }
    }
  });
})();
