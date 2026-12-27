// Field-level sources: unverified numbers stay null, never copied from a neighbour.
export const regions={
 '直辖市':['上海','北京','天津'],
 '江苏':['南京','无锡','徐州','常州','苏州','南通','连云港','淮安','盐城','扬州','镇江','泰州','宿迁'],
 '浙江':['杭州','宁波','温州','嘉兴','湖州','绍兴','金华','衢州','舟山','台州','丽水'],
 '河北':['石家庄','唐山','秦皇岛','邯郸','邢台','保定','张家口','承德','沧州','廊坊','衡水','雄安新区','定州','辛集'],
 '大湾区内地':['广州','深圳','珠海','佛山','惠州','东莞','中山','江门','肇庆'],
};
export const cityOptions=Object.entries(regions).flatMap(([region,names])=>names.map(name=>[name,`${name} · ${region}`]));
const source=(label,url)=>({label,url});
export const separateFundRateSources={
 '广州':'https://www.yuexiu.gov.cn/zmhd/hygq/content/post_10966810.html',
 '深圳':'https://www.sz.gov.cn/hdjlpt/detail?pid=3466413&via=pc',
 '江门':'https://www.jiangmen.gov.cn/bmpd/jmszfhcxjsj/zfgl/gjjzc/gjzc/content/post_3522838.html'
};
const jsBase=source('江苏人社：2026年度正式基数5025—25127（追溯全年）','https://jshrss.jiangsu.gov.cn/art/2026/10/8/art_77277_11838872.html');
const jsRates=source('江苏税务：2026吴江申报与养老、失业费率','https://jiangsu.chinatax.gov.cn/art/2026/4/14/art_21737_921.html');
const zjRates=source('浙江税务：2025年起单位养老16%','https://zhejiang.chinatax.gov.cn/art/2025/1/21/art_22104_630903.html');
const gdRates=source('广东税务：2025年起单位养老16%','https://guangdong.chinatax.gov.cn/gdsw/zqsw_tzgg/2024-12/30/content_018b45af0f1947eb81918886a2d9dfd2.shtml');
const gdBase=source('广东：2025年7月养老基数（仅历史）','https://www.shantou.gov.cn/stsshbxjj/zwgk/content/post_2508025.html');
const records={};
const record=(names,values,src,from='2026-07',to='2026-12',status='已核验')=>{for(const city of names){records[city]??=[];records[city].push({values:{...values},source:src,from,to,status});}};
// Su Ren She Fa [2026] 30 replaces the provisional figures retrospectively for 2026.
record(regions.江苏,{pensionMin:5025,pensionMax:25127,medicalMin:5025,medicalMax:25127,unemploymentMin:5025,unemploymentMax:25127,injuryMin:5025,injuryMax:25127},jsBase,'2026-01','2026-12');
// The review horizon only bounds automatic use of ongoing pension rates.
// Annual wage limits and temporary unemployment discounts have their own dates.
const pensionReviewEnd='2027-06';
const jsPension=source('江苏省政府：企业职工基本养老保险省级统筹，单位16%和个人8%','https://www.jiangsu.gov.cn/art/2020/6/10/art_46143_9204372.html');
record(regions.江苏,{pensionP:8,pensionC:16},jsPension,'2026-07',pensionReviewEnd);
record(regions.江苏,{unemploymentP:.5,unemploymentC:.5},jsRates);
record(regions.浙江,{pensionC:16},zjRates,'2026-07',pensionReviewEnd);
record(regions.浙江,{pensionP:8},source('浙江税务：个人养老8%','https://zhejiang.chinatax.gov.cn/art/2022/3/17/art_13314_539906.html'),'2026-07',pensionReviewEnd);
record(regions.浙江,{pensionMin:4986,pensionMax:25299},source('浙江2025基数（仅历史参考，不自动套用2026）','https://zhejiang.chinatax.gov.cn/art/2025/12/11/art_13314_645797.html'),'2025-01','2025-12');
const zjBase=source('浙江人社：2026社会保险有关基数5122—25611','https://rlsbt.zj.gov.cn/col/col1229506773/art/2026/art_2b4555c11a034b9e874038cbff2f84fb.html');
record(regions.浙江,{pensionMin:5122,pensionMax:25611,unemploymentMin:5122,unemploymentMax:25611,injuryMin:5122,injuryMax:25611},zjBase,'2026-01','2026-12');
// The provincial standard does not establish how every city settles earlier
// medical contributions. Only apply the published limits after the release month.
record(regions.浙江,{medicalMin:5122,medicalMax:25611},zjBase,'2026-11','2026-12');
record(regions.浙江,{medicalMin:5122,medicalMax:25611},zjBase,'2026-01','2026-10','历史医保调基时点待核验');
const jxMedical=source('嘉兴市基本医疗保障办法：在职职工费率及省基数公布次月调基','https://www.jxrenda.gov.cn/1000001940/1000001941/1000001957/202503/t20250326_6022807.shtml');
record(['嘉兴'],{medicalP:2,medicalC:9,birthC:0},jxMedical,'2026-01');
record(['嘉兴'],{medicalMin:5122,medicalMax:25611},jxMedical,'2026-11','2026-12');
const gd2026=source('广东税务：粤人社发〔2026〕24号，企业养老分期调整','https://guangdong.chinatax.gov.cn/gdsw/ssfggds/2026-10/08/content_b40dcb7bf605411fbb12e0f81281dc6b.shtml');
record(regions['大湾区内地'],{pensionMin:5510},gd2026,'2026-01','2026-06');
record(regions['大湾区内地'],{pensionMax:27549},gdBase,'2026-01','2026-06');
// 粤人社发〔2026〕24号统一全省上下限，省政府令第57号第五条规定7月至次年6月。
record(regions['大湾区内地'],{pensionMin:5521,pensionMax:27603},gd2026,'2026-07','2027-06');
const gzPension=source('广州12345：2026社保年度企业职工养老缴费基数及比例','https://wx12345.gzonline.gov.cn/km/showMsg?id=BEAFDBCFD');
record(['广州'],{pensionMin:5521,pensionMax:27603,pensionP:8,pensionC:16},gzPension,'2027-01','2027-06');
const gdPensionYear=source('广东省社会养老保险实施细则第五条：缴费年度为7月至次年6月','https://www.gd.gov.cn/attachment/0/490/490489/138580.pdf');
record(regions['大湾区内地'],{},gdPensionYear,'2027-01','2027-06');
const hbBase=source('河北人社：冀人社字〔2026〕57号，养老失业工伤基数4076—20382','https://rst.hebei.gov.cn/pageWarp?isId=1784107904415nkh&id=1');
record(regions.河北,{pensionMin:4076,pensionMax:20382,unemploymentMin:4076,unemploymentMax:20382,injuryMin:4076,injuryMax:20382},hbBase,'2026-01','2026-12');
record(regions['大湾区内地'],{pensionC:16},gdRates,'2026-01',pensionReviewEnd);
record(regions['大湾区内地'],{pensionMin:4775,pensionMax:27549},gdBase,'2025-07','2025-12');
record(['广州'],{pensionMin:5510,pensionMax:27549},gdBase,'2025-07','2025-12');
record(['上海'],{pensionMin:7546,pensionMax:37731,medicalMin:7546,medicalMax:37731,unemploymentMin:7546,unemploymentMax:37731,injuryMin:7546,injuryMax:37731},source('上海税务：2026社保年度缴费基数','https://shanghai.chinatax.gov.cn/tax/zcfw/rdwd/202608/t481376.html'),'2026-07','2027-06');
record(['上海'],{pensionP:8,pensionC:16},source('上海发改委：企业职工养老费率','https://fgw.sh.gov.cn/ys-laogong-2.3.1.2/index.html'),'2026-07','2027-06');
record(['上海'],{medicalP:2,medicalC:8.5,medicalExtraC:.5,birthC:0,fixedP:0,fixedC:0},source('上海医保2026阶段性费率（基本含生育）','https://www.shanghai.gov.cn/gwk/search/content/921e047144694b61b6df8ca0c5ef2cfc'),'2026-03','2027-02');
record(['上海'],{unemploymentP:.5},source('上海2026职工个人失业费率','https://www.shanghai.gov.cn/nw17239/20260913/37398bbb63ad4fffa64e0b9deb0f6afc.html'));
record(['上海'],{fundMin:2740,fundMax:37731,fundRateMax:7},source('上海公积金：沪公积金管委会〔2026〕3号正式年度通知','https://www.shzfgjj.cn/html/newxxgk/zcwj/gfxwj/228478.html'),'2026-07','2027-06');
record(['北京'],{pensionMin:7270,pensionMax:36348,medicalMin:7270,medicalMax:36348,unemploymentMin:7270,unemploymentMax:36348,injuryMin:7270,injuryMax:36348},source('北京人社等三部门：2026年度各项社会保险缴费工资基数上下限','https://rsj.beijing.gov.cn/xxgk/2024zcwj/202608/t20260821_4831461.html'),'2026-07','2027-06');
record(['北京'],{},source('北京海淀人社：社保缴费年度和工资基数核定，第6、8页','https://zyk.bjhd.gov.cn/zwdt/tdzt/2018/csrlsb/sbhnz/202612/P020261224510726435453.pdf'),'2027-01','2027-06');
record(['北京'],{pensionP:8,pensionC:16},source('北京房山政务：城镇职工养老保险缴费比例','https://www.bjfsh.gov.cn/zsk/zcwd/202608/t20260818_40116625.shtml'),'2027-01',pensionReviewEnd);
record(['北京'],{pensionP:8,pensionC:16,unemploymentP:.5,unemploymentC:.5,medicalP:2,medicalC:9.8,medicalExtraC:0,birthC:0,fixedP:3,fixedC:0},source('北京市商务局2026投资指南：职工缴费表','https://sw.beijing.gov.cn/zwxx/swxx/202605/P020260512520283489932.pdf'));
record(['北京'],{fundMin:2540,fundMax:36348,fundRateMax:12,fundRounding:0},source('北京2026公积金年度通知','https://gjj.beijing.gov.cn/web/zwgk61/2024zcwj/436433461/744103382/index.html'),'2026-07','2027-06');
const tjMedical=source('天津职工医保通知：普通单位，含生育','https://www.tj.gov.cn/zwgk/szfgb/xqk/2026/12/bmgfxwj/202607/t20260703_7329233.html');
record(['天津'],{medicalP:2,medicalC:10.5,medicalExtraC:0,birthC:0},tjMedical,'2026-03','2031-02');
record(['苏州'],{medicalP:2,medicalC:7,birthC:.8,medicalExtraC:0,fixedP:5,fixedC:0},jsRates);
record(['杭州'],{medicalP:2,medicalC:9.5,birthC:0,medicalExtraC:0},source('杭政函〔2025〕88号：2026年职工医保单位9.5%（含生育0.6%）、个人2%','https://zfgb.hangzhou.gov.cn/upload/default/bigfile/2025/10/15/20251015_ec3d3e35772bc2a066570411d334c03f.pdf'),'2026-01');
const szMedical2026=source('深圳医保：2026年度职工医保及生育缴费基数','https://hsa.sz.gov.cn/xwzx/tzgg/content/post_12567884.html');
const szMedical2027=source('深圳医保：2027年度职工医保及生育缴费基数','https://hsa.sz.gov.cn/gkmlpt/content/13/13090/post_13090564.html');
const szMedicalRates=source('深圳医疗保障办法：职工医保一档、二档及生育费率','https://hsa.sz.gov.cn/ztzl/szsylbzbf/content/post_10875761.html');
record(['深圳'],{medicalMin:6727,medicalMax:33633,medicalExtraC:0},szMedical2026,'2026-01','2026-12');
record(['深圳'],{medicalMin:7188,medicalMax:35940,medicalExtraC:0},szMedical2027,'2027-01','2027-12');
record(['深圳'],{birthC:.5},szMedicalRates,'2026-01','2027-12');
record(['天津'],{pensionMin:5180,pensionMax:25902,medicalMin:5180,medicalMax:25902,unemploymentMin:5180,unemploymentMax:25902,injuryMin:5180,injuryMax:25902},source('天津人社等三部门2026标准：9月1日起执行','https://www.tjftz.gov.cn/contents/6256/382302.html'),'2026-09','2026-12');
// Distinct insurance schemes must be selected explicitly; a district is not a city-wide default.
export const medicalPlans={
 '深圳':[['sz1','深圳 · 职工医保一档'],['sz2','深圳 · 职工医保二档']],
 '苏州':[['wj','苏州 · 吴江普通企业职工'],['sip','苏州 · 工业园区普通企业职工'],['other','苏州 · 其他区域普通企业职工（园区除外）']],
 '东莞':[['dgSingle','东莞 · 单建统筹'],['dgAccount','东莞 · 统账结合（有个人账户）'],['dgNoAccount','东莞 · 统账结合（无个人账户）']],
 '中山':[['zsAccount','中山 · 统账结合'],['zsSingle','中山 · 单建统筹']],
 '珠海':[['zhAccount','珠海 · 统账结合（在职职工）'],['zhSingle','珠海 · 单建统筹（在职职工）']],
 '惠州':[['hzAccount','惠州 · 统账结合（在职职工）'],['hzSingle','惠州 · 单建统筹（在职职工）']]
};
for(const r of records.苏州)if(r.values.medicalP!==undefined)r.plan='wj';
const planRecord=(city,plan,values,src,from='2026-07',to='2026-12')=>{record([city],values,src,from,to);records[city].at(-1).plan=plan;};
const sipMedical=source('园区社保和公积金中心：职工医保个人2%、月固定5元及单位分期费率','https://www.sipspf.org.cn/publish/main/210/2022/20220111112007000004791/20220111112007000004791_.html');
planRecord('苏州','sip',{medicalP:2,fixedP:5,fixedC:0,medicalExtraC:0},sipMedical,'2026-01','2027-03');
planRecord('苏州','sip',{medicalC:5},source('园区管委会：医保单位费率分步调整，2026年4月前5%','https://jiangsu.chinatax.gov.cn/art/2023/4/14/art_22451_885.html'),'2026-01','2026-03');
planRecord('苏州','sip',{medicalC:6},sipMedical,'2026-04','2027-03');
planRecord('苏州','sip',{birthC:.8},sipMedical,'2027-01','2027-03');
planRecord('苏州','other',{medicalP:2,medicalC:7},source('苏州医保：园区以外单位基本医保7%、个人2%','https://www.suzhou.gov.cn/szsrmzf/bmwj/202312/520891b6afe947829a4fd939c7f82fa7.shtml'));
planRecord('苏州','other',{fixedP:5},source('苏州医保参保登记口径：在职职工每月5元大额医疗共济金','https://ybj.suzhou.gov.cn/szybj/zgylbx/202509/abe0e40b1d8c478d9a5a753f5521c365.shtml'));
const suzhouMedicalDecember=source('苏州医保：2026年12月职工参保登记，园区以外缴费表','https://ybj.suzhou.gov.cn/szybj/zgylbx/202612/9c2c7647498e40d68b10e34ce5ae0e09.shtml');
for(const plan of ['wj','other'])planRecord('苏州',plan,{medicalP:2,medicalC:7,birthC:.8,medicalExtraC:0,fixedP:5,fixedC:0},suzhouMedicalDecember,'2026-12','2027-06');
record(['上海'],{fundRounding:0},source('上海公积金业务资料：单位个人各自月缴存额元以下四舍五入','https://www.shzfgjj.cn/images/ywzlb.pdf'),'2026-07','2027-06');
record(['天津'],{pensionP:8,pensionC:16},source('天津税务：2022年起养老单位16%、个人8%','https://tianjin.chinatax.gov.cn/11200000000/0300/030002/20211009154650282.shtml'),'2026-07',pensionReviewEnd);
record(regions.河北,{pensionP:8,pensionC:16},source('廊坊人社2026企业职工养老政策解答（河北省口径）','https://rsj.lf.gov.cn/ecdomain/fileHandle.do?action=read&infoChecked=0&objectID=20260820101922548'),'2026-07',pensionReviewEnd);
record(regions['大湾区内地'],{pensionP:8},source('人社部社会保险法释义：企业职工个人养老统一8%（仅引用该项）','https://www.mohrss.gov.cn/fgs/syshehuibaoxianfa/201208/t20120806_28572.html'),'2026-01',pensionReviewEnd);
planRecord('深圳','sz1',{medicalP:2,medicalC:6},szMedicalRates,'2026-01','2027-12');
planRecord('深圳','sz2',{medicalP:.5,medicalC:1.5},szMedicalRates,'2026-01','2027-12');
record(['广州'],{medicalMin:6234,medicalMax:31170,medicalP:2,medicalC:6,birthC:.85,medicalExtraC:0},source('广州12345：2026年度职工医保和生育缴费基数及比例','https://wx12345.gzonline.gov.cn/km/showMsg?id=BEAFDBCFD'),'2026-01','2026-12');
record(['广州'],{medicalP:2,medicalC:6,birthC:.85,medicalExtraC:0},source('穗医保规字〔2026〕4号：2027年职工医保和生育筹资标准','https://www.gz.gov.cn/gfxwj/sbmgfxwj/gzsylbzj/content/post_11029016.html'),'2027-01','2027-12');
record(['佛山'],{medicalMin:4669,medicalMax:9660,medicalP:2,medicalC:4.5,birthC:1},source('佛山税务：2026年职工医保及生育缴费','https://guangdong.chinatax.gov.cn/gdsw/fssw_tzgg/2025-12/26/content_1ef0102803aa439da6549c69b4caa81e.shtml'),'2026-01');
record(['江门'],{medicalMin:4280,medicalMax:21399,medicalP:2,medicalC:6,birthC:0},source('江门医保局：2026年费率及基数（单位含生育）','https://www.jiangmen.gov.cn/bmpd/jmsylbzj/zwgk/zcfg/bjwj/content/post_3413909.html'),'2026-01');
const dgMedical=source('东莞医保局：2026年7—12月缴费标准','https://www.dg.gov.cn/ylbzj/gkmlpt/content/4/4553/post_4553461.html');
record(['东莞'],{medicalMin:4775,medicalMax:27549,birthC:.7,medicalExtraC:.5},dgMedical);
for(const [plan,medicalP,medicalC]of [['dgSingle',.5,2.45],['dgAccount',2,5],['dgNoAccount',.5,4.5]])planRecord('东莞',plan,{medicalP,medicalC},dgMedical);
const zsMedical=source('中山医保局：2026年医保缴费标准','https://hsa.zs.gov.cn/attachment/0/558/558340/2583314.pdf');
record(['中山'],{medicalMin:4250,medicalMax:21250,medicalExtraC:0},zsMedical,'2026-01','2026-11');
for(const [plan,medicalP,medicalC]of [['zsAccount',2,5.8],['zsSingle',.7,3.3]])planRecord('中山',plan,{medicalP,medicalC},zsMedical,'2026-01','2026-11');
const zsMedicalUpdate=source('中山医保局：2026年12月及2027年职工医保、生育和长护险缴费表','https://hsa.zs.gov.cn/zwgk/zcgw/qtwj/content/post_2660567.html');
record(['中山'],{medicalMin:4252,medicalMax:21258},zsMedicalUpdate,'2026-12','2026-12');
record(['中山'],{medicalMin:4692,medicalMax:23460},zsMedicalUpdate,'2027-01','2027-12');
record(['中山'],{birthC:.8,medicalExtraC:0,longTermCareP:.15,longTermCareC:.15},zsMedicalUpdate,'2026-12','2027-12');
for(const [plan,medicalP,medicalC]of [['zsAccount',2,4.85],['zsSingle',.7,2.35]])planRecord('中山',plan,{medicalP,medicalC},zsMedicalUpdate,'2026-12','2027-12');
record(['常州'],{medicalP:2,medicalC:8,birthC:.8},source('常州税务2026征收标准：基本医保8%及生育0.8%分别列示','https://jiangsu.chinatax.gov.cn/art/2026/5/22/art_8539_372039.html'),'2026-05');
record(['南京'],{fundMin:2660,fundMax:42400,fundRateMax:12},source('南京公积金：2026年度基数调整','https://gjj.nanjing.gov.cn/zwgk/tzgg/202607/t20260717_5878580.html'),'2026-07','2027-06');
record(['连云港'],{fundMin:2260,fundMax:31545,fundRateMax:12,fundRounding:0},source('连云港公积金：2026年度基数及金额取整','https://www.lyg.gov.cn/zglygzfmhwz/zcwj_zffw/content/92db1896-3c45-497f-b6d6-a101ac694293.html'),'2026-01');
record(['常州'],{fundMin:2660,fundMax:34080,fundRateMax:12},source('常州公积金：官方历年基数表，2026.7—2027.6','https://gjj.changzhou.gov.cn/html/gjj/2026/LPQCMPQB_0629/13939.html'),'2026-07','2027-06');
record(['东莞'],{fundMin:2080,fundMax:27391,fundRateMax:12},source('东莞公积金：2026年原缴存基数（7月上限另有调整）','https://dggjj.dg.gov.cn/zwgk/zfxxgkml/qt/tzgg/content/post_4472090.html'),'2026-01','2026-06');
const dgFund=source('东莞公积金：东公积金通〔2026〕36号，7月上限27700、9月下限分人员','http://dggjj.dg.gov.cn/xwdt/zxdt/content/post_4577715.html');
record(['东莞'],{fundMin:2080,fundMax:27700,fundRateMax:12},dgFund,'2026-07','2026-08');
record(['东莞'],{fundMax:27700,fundRateMax:12},dgFund,'2026-09','2026-12');
record(['无锡'],{fundMin:2490,fundMax:36800,fundRateMax:12},source('无锡公积金：锡房金规〔2026〕2号，最低按上一年度最低工资','https://www.wuxi.gov.cn/gjj/doc/2026/08/05/4814421.shtml'),'2026-07','2027-06');
const gzFund=source('广州公积金：2026缴存年度调整，上限41697','https://gjj.gz.gov.cn/gg/tzgg/content/post_10879601.html');
record(['广州'],{fundMin:2500,fundMax:41697,fundRateMax:12},gzFund,'2026-07','2026-08');
record(['广州'],{fundMax:41697,fundRateMax:12},gzFund,'2026-09','2027-06');
record(['广州'],{fundMin:2680},source('广州公积金：穗公积金中心〔2026〕57号，9月起下限2680','https://gjj.gz.gov.cn/gkmlpt/content/10/10983/post_10983424.html'),'2026-09','2027-06');
const hzFund=source('惠州公积金：2026年度正式通知，上限34290、比例5%—12%','http://hzgjj.huizhou.gov.cn/zwgk/bmwj/bmxgwj/content/post_5798098.html');
record(['惠州'],{fundMax:34290,fundRateMax:12},hzFund,'2026-07','2027-06');
const hangzhouFund=source('杭州发布刊载杭州公积金中心2026年度缴存调整通知','https://hznews.hangzhou.com.cn/jingji/content/2026-07/25/content_9263759.htm');
record(['杭州'],{fundMax:42151,fundRateMax:12},hangzhouFund,'2026-07','2027-06');
const wenzhouFund=source('温州住房公积金：2026年度月缴存额调整原文（政务号）','https://www.thepaper.cn/newsDetail_forward_33613903');
record(['温州'],{fundMax:32964,fundRateMax:12,fundRounding:0},wenzhouFund,'2026-07','2027-06');
const jmFund=source('江门公积金：江房金字〔2026〕19号，基数和比例调整','https://www.jiangmen.gov.cn/bmpd/jmszfhcxjsj/zfgl/gjjzc/gjzc/content/post_3522838.html');
record(['江门'],{fundMax:27628,fundRateMax:12,fundRounding:0},jmFund,'2026-07','2027-06');
record(['江门'],{fundMin:1850},jmFund,'2026-07','2026-08');
record(['泰州'],{fundMax:30258,fundRateMax:12},source('泰州公积金：2026年度调整通知，上限30258','https://gjj.taizhou.gov.cn/xwzx/tzgg/art/2025/art_cff5ffd72d4441e49031016a50eeb7cd.html'),'2026-01','2026-12');
const sjzMedicalBase=source('石家庄医保局：石医保字〔2026〕9号，职工医保和生育最低缴费基数','https://www.sjz.gov.cn/zmhd/zfxxdetail.jsp?id=585474');
const sjzMedicalRates=source('石医保规〔2025〕1号：企业职工医保和生育费率','https://www.gc.gov.cn/attachments/1/202501/08/%E3%80%8A%E7%9F%B3%E5%AE%B6%E5%BA%84%E5%B8%82%E7%94%9F%E8%82%B2%E4%BF%9D%E9%99%A9%E5%92%8C%E8%81%8C%E5%B7%A5%E5%9F%BA%E6%9C%AC%E5%8C%BB%E7%96%97%E4%BF%9D%E9%99%A9%E5%90%88%E5%B9%B6%E5%AE%9E%E6%96%BD%E7%BB%86%E5%88%99%E7%9A%84%E9%80%9A%E7%9F%A5%E3%80%8B%E7%9F%B3%E5%8C%BB%E4%BF%9D%E8%A7%84%E3%80%942025%E3%80%951%E5%8F%B720250108141747807.pdf');
record(['石家庄'],{medicalMin:5955.25},sjzMedicalBase,'2026-07','2026-12');
record(['石家庄'],{medicalP:2,medicalC:6.5,birthC:1},sjzMedicalRates,'2026-07','2026-12');
const sjzFund=source('石家庄公积金：石公积金〔2026〕10号，含区县及低于5588的审核条件','https://www.sjzgjj.cn/tzgg/2479.jhtml');
record(['石家庄'],{fundMax:27938},sjzFund,'2026-07','2027-06');
record(['廊坊'],{fundMin:2380,fundMax:30261},source('廊坊公积金：2026年度缴存基数调整（官方图文）','https://www.lfzfgjj.net/website/notice-announ-detail.html?seqno=9071&itemId=09'),'2026-07','2027-06');
const tjFund=source('津公积金委〔2026〕3号：2026年住房公积金缴存额调整通知','https://www.zfgjj.cn/tjgjjcms/mainSiteApp/content/app_zwgk/app_zcwj/app_bsgfxwj/app_bsgfxwj/379421.html');
record(['天津'],{fundMin:2510,fundMax:28917},tjFund,'2026-07','2027-06');
// Independent source fields are merged; an old transition notice cannot override the annual notice.
const zsFund=source('中山公积金：2026年度缴存基数与缴存额调整','https://zszfgjj.zs.gov.cn/gkmlpt/content/2/2630/post_2630600.html');
record(['中山'],{fundMin:2080,fundMax:29430,fundRateMax:12},zsFund,'2026-07','2026-08');
record(['中山'],{fundMax:29430,fundRateMax:12},zsFund,'2026-09','2027-06');
record(['北京'],{medicalC:8.8,medicalExtraC:1},source('海淀政务：单位医保9.8%=医疗生育8.8%+大额互助1%','https://www.bjhd.gov.cn/zsk/ldrsjc/shbz/202112/t20211203_4499330.shtml'));
record(['苏州'],{birthC:.8},source('苏州医保：苏州政规〔2026〕10号，10月起全市生育费率0.8%','https://ybj.suzhou.gov.cn/szybj/zcfg/202608/23b2f70f8dc0483eb58d89c97f2e07a4.shtml'),'2026-10','2027-06');
const hzSocial=source('惠州人社、税务、社保：2026年分期费基及失业费率','https://guangdong.chinatax.gov.cn/gdsw/hzsw_gkwj/2026-11/04/content_6b82716639f348da9fb818c20a633c3e.shtml');
record(['惠州'],{pensionP:8,pensionC:16,unemploymentP:.2,unemploymentC:.8},hzSocial,'2026-01');
record(['惠州'],{unemploymentMin:1850,unemploymentMax:26520},hzSocial,'2026-01','2026-06');
record(['惠州'],{unemploymentMin:1850,unemploymentMax:28710},hzSocial,'2026-07','2026-08');
record(['惠州'],{unemploymentMin:2040,unemploymentMax:28710},hzSocial,'2026-09','2026-12');
// The medical schedule and its footnotes are separate from the social fee table.
const hzMedical=source('惠州税务、医保：2026职工医保费率费基表（图片正文）','https://guangdong.chinatax.gov.cn/gdsw/hzsw_gkwj/2025-12/11/content_e5065243847d4b23a370554853ced49c.shtml');
record(['惠州'],{medicalMin:4463,medicalMax:22315,birthC:0,medicalExtraC:0},hzMedical,'2026-01','2026-11');
planRecord('惠州','hzAccount',{medicalP:2,medicalC:5.6},hzMedical,'2026-01','2026-11');
planRecord('惠州','hzSingle',{medicalP:0,medicalC:4},hzMedical,'2026-01','2026-11');
const hzMedicalDecember=source('惠州医保、税务：2026年12月医保、生育及长护险执行表','https://guangdong.chinatax.gov.cn/gdsw/hzsw_gkwj/2026-12/02/content_15025e1892324408a86c36309bcd0352.shtml');
const hzLongTermCare=source('惠医保规〔2026〕3号：职工长护险及医保单位费率调整','https://www.huizhou.gov.cn/zfxxgkml/hzsylbzj/bmwj/bmwj/content/post_5892398.html');
record(['惠州'],{medicalMin:4463,medicalMax:22315,birthC:0,medicalExtraC:0},hzMedicalDecember,'2026-12','2026-12');
planRecord('惠州','hzAccount',{medicalP:2},hzMedicalDecember,'2026-12','2026-12');
planRecord('惠州','hzSingle',{medicalP:0},hzMedicalDecember,'2026-12','2026-12');
record(['惠州'],{longTermCareP:.15,longTermCareC:.15},hzLongTermCare,'2026-12','2031-11');
planRecord('惠州','hzAccount',{medicalC:5.45},hzLongTermCare,'2026-12','2031-11');
planRecord('惠州','hzSingle',{medicalC:3.85},hzLongTermCare,'2026-12','2031-11');
// The separate large-medical contribution uses a fixed 7438 base, not medicalWage.
// Its actual assessed amount stays a required unknown fixed fee until supplied.
const zqTable=source('肇庆税务：2026年9月更新费基费率表，医保与失业分险种','https://guangdong.chinatax.gov.cn/gdsw/zqsw_sbfblzn/2026-08/31/content_97d444fdf12346508080c6bfea137c25.shtml');
record(['肇庆'],{medicalMin:4520,medicalMax:22599,medicalP:2,medicalC:6.3,birthC:0},zqTable,'2026-01','2026-12');
record(['肇庆'],{unemploymentMax:28220,unemploymentP:.2,unemploymentC:.8},zqTable,'2026-07','2026-12');
record(['肇庆'],{unemploymentMin:2040},zqTable,'2026-09','2026-12');
const bdFund=source('保定公积金：2026年度基数，明确不含定州、雄安','https://bdgjj.baoding.gov.cn/tzgg/18869177.jhtml');
record(['保定'],{fundMax:24345,fundRateMax:12},bdFund,'2026-07','2027-06');
const xaFund=source('雄安新区住房管理中心：2026年度缴存基数与疏解单位例外','https://www.xiongan.gov.cn/20260702/bac48781681f445b91c63480d0c75079/c.html');
record(['雄安新区'],{fundMin:2380,fundRateMax:12},xaFund,'2026-07','2027-06');
// Scope notes travel with both the form and calculation/export. A single city-wide
// minimum must not silently replace a district, employment or approval condition.
const policyNote=(city,note,src,from,to)=>{record([city],{},src,from,to);records[city].at(-1).note=note;};
policyNote('天津','2026年1月至6月新招用、新调入职工，公积金仍按在新单位缴存首月的全月应发工资核定。请核对公积金工资。',tjFund,'2026-07','2027-06');
policyNote('天津','普通单位医保费率已含生育保险。津政发〔2006〕104号规定的困难企业另按核定口径办理。',tjMedical,'2026-03','2031-02');
// Article 8 sets the unemployment floor; a new minimum wage never changes the local cap.
const gdUnemploymentLaw=source('广东省失业保险条例第八条：职工缴费工资下限按参保地最低工资','https://rsj.gz.gov.cn/zcfg/flfg/content/post_10241930.html');
const gdMinSep=source('粤府函〔2026〕188号：9月起各市全日制月最低工资','https://zhrsj.zhuhai.gov.cn/zc/zxwj/content/post_3935353.html');
record(regions['大湾区内地'],{},gdUnemploymentLaw,'2026-09','2027-06');
record(['广州'],{unemploymentMin:2680},gdMinSep,'2026-09','2027-06');
record(['深圳'],{unemploymentMin:2700},gdMinSep,'2026-09','2027-06');
record(['东莞'],{unemploymentMin:2300},gdMinSep,'2026-09','2027-06');
record(['江门'],{unemploymentMin:2040},gdMinSep,'2026-09','2027-06');
record(['肇庆'],{unemploymentMin:2040},gdMinSep,'2027-01','2027-06');
record(['江门'],{unemploymentMax:27627},source('江门人社、税务等部门：2026社保年度失业保险上限','https://guangdong.chinatax.gov.cn/gdsw/jmsw_zcwj/2026-07/14/content_8de7fc89d5b24802ab56b4ff902cd438.shtml'),'2026-07','2027-06');
const zhSocial=source('珠海人社：单位职工养老、失业缴费比例','https://zhrsj.zhuhai.gov.cn/hd/hygq/sb/content/post_3904271.html');
record(['珠海'],{pensionP:8,pensionC:16},zhSocial,'2026-07',pensionReviewEnd);
record(['珠海'],{unemploymentP:.2,unemploymentC:.8},zhSocial,'2026-07','2026-12');
const zhUnemployment=source('珠海社保中心：失业保险上限36279元，下限按本市最低工资','https://zhsi.zhuhai.gov.cn/zcfg/content/post_3922984.html');
record(['珠海'],{unemploymentMax:36279},zhUnemployment,'2026-07','2027-06');
record(['珠海'],{unemploymentMin:2300},source('珠府函〔2026〕135号：9月起全日制月最低工资','https://www.zhuhai.gov.cn/zw/fggw/qtwj/ztzfwj/content/post_3936303.html'),'2026-09','2027-06');
record(['佛山'],{unemploymentMin:2300,unemploymentMax:31395},source('佛山人社、税务：2026社保年度失业基数下限调整','https://guangdong.chinatax.gov.cn/gdsw/fssw_tzgg/2026-08/28/content_61192ec020bf49f4a8957e14b0c79049.shtml'),'2026-09','2027-06');
record(['中山'],{unemploymentMin:2300,unemploymentMax:29430},source('中山人社、税务：9月起失业保险上下限','https://guangdong.chinatax.gov.cn/gdsw/sbfxgzcwj/2026-08/31/content_ed9d7f81942a4c098bdbc38050104727.shtml'),'2026-09','2027-06');
record(['惠州'],{unemploymentMin:2040,unemploymentMax:28710},source('惠州人社、税务：9月起失业保险下限及上限','https://guangdong.chinatax.gov.cn/gdsw/hzsw_tzgg/2026-09/04/content_c9f47c61f4a7484dbdb080044222a762.shtml'),'2027-01','2027-06');
const dgUnemployment=source('东莞人社：失业保险上限27702元，9月下限另按新最低工资','https://dghrss.dg.gov.cn/xwzx/gsgg/tzgg/content/post_4558566.html');
record(['东莞'],{unemploymentMin:2080},dgUnemployment,'2026-07','2026-08');
record(['东莞'],{unemploymentMax:27702},dgUnemployment,'2026-07','2027-06');
const zhMedical26=source('珠医保〔2025〕62号政策问答：2026年度职工医保缴费表','https://zhsi.zhuhai.gov.cn/zcjd/content/mpost_3863065.html');
const zhMedical27=source('珠医保〔2026〕79号：2027年度职工医保缴费表','https://www.zhuhai.gov.cn/zw/fggw/qtwj/qtbmzcwj/content/post_3969701.html');
for(const [year,medicalMin,medicalMax,src] of [[2026,4775,27549,zhMedical26],[2027,5521,27603,zhMedical27]]){
 const from=year+'-01',to=year+'-12';
 record(['珠海'],{medicalMin,medicalMax,birthC:0,medicalExtraC:0},src,from,to);
 planRecord('珠海','zhAccount',{medicalP:1.5,medicalC:6},src,from,to);
 planRecord('珠海','zhSingle',{medicalP:0,medicalC:3},src,from,to);
 policyNote('珠海','单位在职职工医保费率已含生育保险0.5%，无需另加。',src,from,to);
}
const zhCare=source('珠医保〔2026〕72号：单位职工长期护理保险','https://www.zhuhai.gov.cn/zw/fggw/gfxwj/bmgfxwj/content/post_3969065.html');
record(['珠海'],{longTermCareP:.15,longTermCareC:.15},zhCare,'2027-01','2031-12');
policyNote('珠海','在职职工长护险与医保共用基数，单位和个人各缴0.15%。退休人员、灵活就业人员不适用本表。',zhCare,'2027-01','2031-12');
const szFund=source('苏州公积金中心：2026年度缴存基数、缴存比例和核准例外','https://www.suzhou.gov.cn/szsrmzf/bmwj/202607/4ebad3bfb66a40a09eb0997a93899cd2.shtml');
record(['苏州'],{fundMax:40600,fundRateMax:12},szFund,'2026-07','2027-06');
policyNote('苏州','公积金上限40600元。通常按本市社保最低缴费基数（2026年5025元）作为下限；低于该值须经公积金中心核准，且不得低于本市最低月工资标准。请填写本人已核定基数。',szFund,'2026-07','2026-12');
policyNote('苏州','公积金下限按本市适用社保最低基数及经办核准情况确定。请填写对应月份的本人已核定基数。',szFund,'2027-01','2027-06');
const ycFund=source('建湖县政府刊载盐城2026年度公积金缴存基数调整通知','https://www.jianhu.gov.cn/art/2026/7/27/art_44943_4442118.html');
record(['盐城'],{fundMax:31314,fundRateMax:12},ycFund,'2026-07','2027-06');
policyNote('盐城','公积金下限：市直、亭湖、盐都、开发区、盐南高新区、大丰、东台2260元；建湖、射阳、阜宁、滨海、响水2010元。请按属地填写已核定基数。',ycFund,'2026-07','2027-06');
const nbFund=source('宁波海曙政府：2026年度公积金暂行上限与各区县下限','https://www.haishu.gov.cn/col/col1229100020/art/2026/art_ed8daf35d53e482893accae0bcb57abd.html');
record(['宁波'],{fundMax:38907,fundRateMax:12},nbFund,'2026-07','2026-11');
policyNote('宁波','公积金上限暂按38907元，正式标准另行通知；海曙、江北、镇海、北仑、鄞州、奉化下限2660元，余姚、慈溪、宁海、象山2430元。请按所属区县及实际核定值填写。',nbFund,'2026-07','2026-11');
policyNote('东莞','公积金：9月起新参加工作、新调入职工下限2300元；存量职工2026年内仍为2080元。请填写员工已核定基数，不默认套用同一下限。',dgFund,'2026-09','2026-12');
policyNote('泰州','公积金下限：海陵、姜堰、高港2660元；靖江、泰兴、兴化2430元。请按区县填写已核定基数。',source('泰州公积金：2026年最低基数补充通知','https://gjj.taizhou.gov.cn/xwzx/tzgg/art/2026/art_0d3c5588297a49238c3c81696f195096.html'),'2026-01','2026-12');
policyNote('石家庄','2026年下半年职工医保及生育最低基数为5955.25元。请按实际申报填医保已核定基数；基本医保与生育已分别列出。',sjzMedicalBase,'2026-07','2026-12');
policyNote('石家庄','公积金下限按区县为2380、2230或2080元；上年月均工资低于5588元，调整基数须经所属管理部审核。请填写已核定基数。',sjzFund,'2026-07','2027-06');
policyNote('中山','公积金：9月起新参加工作、新调入职工下限2300元；存量职工到2027年度再调整。请填写员工已核定基数。',source('中山公积金：最低工资调整后的人员适用范围','https://zszfgjj.zs.gov.cn/tzgg/content/post_2646242.html'),'2026-09','2027-06');
policyNote('中山','2026年12月起，职工医保、生育保险、长护险分别核算。长护险与医保同基数，单位和个人各缴0.15%；系统已计入，请勿重复填报。',zsMedicalUpdate,'2026-12','2027-12');
const fsFundFloor=source('顺德区政府：佛山公积金缴存下限调整通知','https://sdjy.shunde.gov.cn/index.php/index/policy/detail.html?columnName=%E6%94%BF%E7%AD%96%E6%B3%95%E8%A7%84&id=3590');
policyNote('佛山','单位办理职工新增业务，申报从2026年9月起缴存的，公积金下限2300元。存量职工过渡期不低于2080元，最迟按2027年7月所属期执行新下限。请填已核定基数。',fsFundFloor,'2026-09','2027-06');
record(['佛山'],{fundMin:2300},fsFundFloor,'2027-07','2028-06');
policyNote('江门','公积金：9月起新参加工作、新调入职工下限2040元；原低基数须在2027年7月31日前调整，过渡期不默认统一下限。请填写员工已核定基数。',source('江门公积金：江房金字〔2026〕25号，下限分人员执行','https://www.jiangmen.gov.cn/bmpd/jmszfhcxjsj/zfgl/gjjzc/gjzc/content/post_3544755.html'),'2026-09','2027-06');
for(const city of regions.浙江.filter(name=>name!=='嘉兴')){
 policyNote(city,'医保：历史月份调基与补差按当地执行。暂未确认该月份的医保上下限，请填当月经办核定基数。',zjBase,'2026-01','2026-10');
}
policyNote('嘉兴','医保：省级新标准于10月公布，按市办法从11月起执行5122—25611元。1—10月请填当月已核定基数。',jxMedical,'2026-01','2026-12');
policyNote('杭州','住房公积金上限42151元；杭州市区下限2660元，桐庐、淳安、建德2430元。2026年新录用职工不参加本次年度调基，按实际核定基数填写。',hangzhouFund,'2026-07','2027-06');
policyNote('温州','住房公积金上限32964元；鹿城、龙湾、瓯海、洞头及海洋经济发展示范区下限2660元，乐清、瑞安2430元，其余相关县（市）2180元。按单位所在地及本人核定基数填写。',wenzhouFund,'2026-07','2027-06');
policyNote('惠州','住房公积金：上限34290元，缴存比例5%—12%。当月下限与人员过渡口径请按公积金经办核定，填写本人已核定基数。',hzFund,'2026-07','2027-06');
policyNote('惠州','普通企业工伤按职工工资总额及单位核定费率计缴。当地表中5521—27603元为特定人员对应范围，请按员工实际计缴口径填入基数。',hzSocial,'2026-01','2026-12');
const hzMedicalExtraNote='大额医疗费用补助另按7438元基数、单位0.1%核定，请在“公司固定附加费（月）”填实际应缴金额。';
policyNote('惠州','医保单位费率已含生育0.5%。'+hzMedicalExtraNote,hzMedical,'2026-01','2026-11');
policyNote('惠州','12月职工医保及长护险按本人月工资收入核定基数。与社保缴费工资不同时，请填写医保缴费工资。'+hzMedicalExtraNote,hzMedicalDecember,'2026-12','2026-12');
policyNote('惠州','2026年12月起，单位和在职职工各按医保基数缴0.15%长护险，已自动计入，请勿重复填写。单位基本医保费率已含生育0.5%。',hzLongTermCare,'2026-12','2031-11');
policyNote('保定','公积金下限分地区为2380或2230元，按所属区县填写已核定基数；24345元上限不适用于定州或雄安。',bdFund,'2026-07','2027-06');
policyNote('雄安新区','公积金下限2380元；一般单位上限31267元，北京非首都功能疏解单位及个人上限按北京标准另核。未区分单位类型，不自动采用同一上限，请填已核定基数。',xaFund,'2026-07','2027-06');
policyNote('雄安新区','职工长护险按医保基数计，个人0.15%从医保个人账户扣缴，单位0.15%通过调整基本医保费率征缴。请按当地缴费明细核对，避免在工资或单位成本中重复计入。',source('雄安新区：长护险实施细则及征缴口径','https://www.xiongan.gov.cn/20260930/e49d071db0dd4cac8d6cb6891d0070ad/c.html'),'2026-10','2027-12');
// Audited observations are retained, but unofficial reposts no longer drive calculations.
export function cityPolicy(city,month,context={}){
 if(!cityOptions.some(([name])=>name===city))throw Error('请选择目录中的城市');
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month)))throw Error('请选择有效缴费月份');
 const all=records[city]||[],active=all.filter(x=>month>=x.from&&month<=x.to&&x.status==='已核验'&&(!x.plan||x.plan===context.medicalPlan));
 const values={},evidence={};for(const row of active)for(const [key,value]of Object.entries(row.values)){values[key]=value;evidence[key]=row;}
 return {city,month,values,evidence,notes:active.filter(r=>r.note).map(r=>({text:r.note,source:r.source})),sources:[...new Map(active.map(r=>[r.source.url,r])).values()],historical:all.filter(x=>x.to<month),pending:all.filter(x=>x.status!=='已核验'),unsupported:false,version:`city-20261227/${city}/${month}/${context.medicalPlan||'standard'}`};
}
