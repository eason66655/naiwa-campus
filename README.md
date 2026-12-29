# 奶娃：广东机电校园漫游记

从广东机电职业技术学院北校区的北门出发，控制奶娃步行或骑车探索校园，进教室、去饭堂、参观宿舍，收集八枚校园印章。这是基于 Three.js 和 Vite 制作的非官方校园游戏，地图经过游戏化调整。

**[▶ 直接在线玩](https://eason66655.github.io/naiwa-campus/)** · [下载单文件游戏](https://github.com/eason66655/naiwa-campus/raw/refs/heads/main/play/naiwa.html) · [操作说明](#立即游玩) · [本地开发](#本地开发) · [测试记录](TESTS.md)

手机可扫码打开，加载后直接从北门广场出发。左下摇杆控制走跑，拖动画面转向，双指缩放。点击「骑上九号电动车」即可上车。建议横屏游玩。

[<img src="screenshots/play-qr.png" width="152" alt="扫码在线玩奶娃校园漫游记">](https://eason66655.github.io/naiwa-campus/)

电脑可直接在线玩，也可下载后用支持 WebGL 2 的 Chrome 或 Edge 打开 `naiwa.html`。按 **WASD** 移动，拖动鼠标转向，按 **E** 互动或骑车，按 **M** 打开地图。

![北门实机画面](screenshots/gate.jpg)

[常设北门](screenshots/normal.jpg) · [西门](screenshots/west.jpg) · [校园地图](screenshots/map.jpg)

开发视角俯看 [强能楼和汽车实训楼之间的校道](screenshots/strong-overview.jpg)、[一饭两个入口和二饭彩梯](screenshots/canteen-overview.jpg) 与 [超市一侧的三楼直达扶梯](screenshots/lift-overview.jpg)。游戏正常游玩时使用第三人称跟随镜头。[资料和估算范围](references/campus/README.md)

## 从汽车实训楼去强能楼

![从弯道看强能楼](screenshots/strong.jpg)

按 **M** 在楼宇导航里选「强能楼」。从汽车实训楼旁边的弯道走到门前，面对楼名，左边是连续窗带，右边是浅色窗框和红砖柱廊。可以走[中间台阶或右侧坡道](screenshots/strong-entry.jpg)上平台，靠近玻璃门按 **E** 进入智慧教室。

## 从学四送一份快递

![学四拿到包裹](screenshots/parcel.jpg)

1. 开局在北门按 **E** 骑车，按 **M** 选「生活区」，点「小夏的包裹」。按住 **W** 前进，跟随路面箭头去学四快递站。按 **G** 可隐藏或恢复箭头。
2. 停车按 **E** 下车，走近柜台按 **E** 读留言。接单后向右走，找黄色柜子，按取件单上的号码开柜。
3. 奶娃会抱着包裹。再骑车时包裹自动绑到后座，按 **E** 下车就能取回。到学三东侧找小夏，交付后可收下[明信片](screenshots/postcard.jpg)。误选柜号可以重试，取件中途刷新也能继续。此委托与八枚印章分开存档。

![生活区地图](screenshots/district.jpg)

「生活区」可直接标记学一至学十、四个饭堂、三楼餐厅、学三饮用水站、学四快递站、学五医务室和三饭旁的便利超市。随时点击顶部方向提示打开相应地图。楼栋位置、楼层和室内布置的参考依据见[生活区校对记录](references/campus/README.md)。

## 一饭外乘扶梯去三楼餐厅

![一饭外的扶梯和二饭彩梯](screenshots/lift-wide.jpg)

按 **M → 生活区 → 三楼餐厅**，跟着导航到生活超市对面。下车后走到[绿色 3F 指示牌](screenshots/lift-entry.jpg)旁按 **E**，奶娃会[随踏步上行](screenshots/lift-up.jpg)，中途不停靠二楼。到站后往前走过平台，在[餐厅玻璃门](screenshots/lift-door.jpg)前按 **E**。进入[三楼餐厅](screenshots/lift-room.jpg)后，可以选鲜蒸点心、广式煲仔饭和手作糖水。

用餐后从原门回到外廊，走到平台另一端按 **E** 乘扶梯下楼。游戏把同一部扶梯设置为可往返。触屏可以直接点交互提示。

## 从饭堂到宿舍

![第一饭堂](screenshots/first.jpg)

从学三内街进一饭，选 **M → 生活区 → 第一饭堂**。从生活超市出来，可以选[一饭侧门](screenshots/first-east.jpg)。靠近任一扇门按 **E** 都能进一饭，离开时回到原门。去二饭从超市这头沿[彩色楼梯](screenshots/steps0.jpg)上楼。

学一北面是第三、第四食堂。进门后靠近左、中、右三个档口，按 **E** 点餐。连同一饭楼上的三楼餐厅，游戏共设 15 个档口，每个提供两种选择。[三饭旁便利超市](screenshots/mart.jpg)可以选冻柠茶或饭团。

进入学一至学五任一栋，从[天井](screenshots/courtyard.jpg)走到远端右侧的参观标记，也可以在休息点选「参观六人间」。沿床铺间的过道到书桌前按 **E** 看书。去[洗漱阳台](screenshots/balcony.jpg)看窗外的邻楼，回到门口按 **E** 回天井，再从原来进楼的门出去。

![六人间读书](screenshots/reading.jpg)

点日落和天气图标可以分别切换白天与傍晚、晴天与阵雨。傍晚窗灯与路灯渐亮，雨天行人撑伞，进屋后雨声减弱。可以试试[傍晚骑过长廊](screenshots/dusk-ride.jpg)或从[图书馆前看晚霞](screenshots/dusk-library.jpg)。

## 北门广场到西门实训区

![从进校大道看图书馆，右侧是大礼堂](screenshots/library-front.jpg)

从北门进去，过桥前右转能到[创新楼](screenshots/innovate.jpg)。沿主路过桥，前面是图书馆，左手边是[崇实楼](screenshots/office.jpg)，右手边是[图文楼](screenshots/westhall.jpg)和大礼堂。沿[两侧有花槽的台阶](screenshots/library-step.jpg)上去，在玻璃门前按 **E** 能进入[借阅大厅](screenshots/library-room.jpg)。

**按 M 打开地图，再选「楼宇导航」。** 点左边地图上的楼名，或右边列表中的任一行，都会标出前往入口的路线。到门口后下车，按 **E** 进楼，走近室内标记再按 **E** 互动。转身沿中间过道走回出口就能离开。九处新互动可以重复玩，不增加通关所需的八枚印章。

| 位置 | 进去能做什么 |
|---|---|
| 创新楼 | 启动[风电模型](screenshots/wind-power.jpg)，观察叶片和小镇灯光 |
| 崇实楼 | 从[行政中庭](screenshots/office-court.jpg)走到咨询台，看办事指南 |
| 图文楼 | 在传统文化体验室展开[校训卷轴](screenshots/calligraphy.jpg) |
| [体育馆](screenshots/gym-front.jpg) | 从看台之间走到[篮球场](screenshots/gym-court.jpg)的投篮点，让奶娃[跳投](screenshots/gym-shot.jpg) |
| [汽车实训楼](screenshots/auto.jpg) | 在[整车展厅](screenshots/showroom.jpg)点亮车灯 |
| [电子实训楼](screenshots/electronic.jpg) | 在[创客中心](screenshots/maker.jpg)放飞无人机 |
| [数控实训楼](screenshots/machining.jpg) | 从[机床观察窗](screenshots/workshop.jpg)看主轴往复移动 |
| [电气技术学院](screenshots/electrical.jpg) | 在蓝色实训台旁启动[机械臂](screenshots/robot-arm.jpg) |
| [强能楼](screenshots/strong.jpg) | 在[智慧教室](screenshots/smart.jpg)点亮灯光矩阵 |

![楼宇导航实机画面](screenshots/directory.jpg)

游戏使用了校方相册中的实训楼简称。找报到图上的汽车学院、电子与通信学院和先进制造技术学院时，分别选汽车实训楼、电子实训楼和数控实训楼。房间和活动按专业主题选取，具体楼层、设备和门牌经过简化。[教师公寓](screenshots/faculty.jpg)仅做外景。[参考依据与未核实的细节](references/campus/README.md)见项目资料库。

## 七层公寓和修德楼

从[学一公寓外侧](screenshots/seven-floors.jpg)看，底层上方有六排阳台。学一至学五各七层，外墙、梯间、空中连廊和[天井](screenshots/room-d2.jpg)共用一套层高。打开地图选“文化广场”可到[学二楼前](screenshots/residence-front.jpg)，沿弧形台阶往上走就能到另一段内街。公寓内开放首层公共区。

![从西门一侧看修德楼](screenshots/xiude.jpg)

按 **M** 选“修德楼”设为导航目的地。从西门方向看，[大台阶](screenshots/xiude-stairs.jpg)靠右，两侧都可以走上二楼。旁边留有黄色引导带的通道直通[内院](screenshots/xiude-court.jpg)，经连廊下方可以到[宿舍方向的楼后出口](screenshots/xiude-rear.jpg)。路过时可以直接走穿教学楼。

在通道口或者二楼两扇门前按 **E** 进入[教室](screenshots/xiude-class.jpg)。走到讲台前按 **E** 参加小测验。三个入口通往同一间示范教室，离开时会回到来时的入口。楼层和尺寸取舍见[参考说明](references/campus/README.md)。

## 北门到大礼堂

![图书馆旁的大礼堂](screenshots/hallside.jpg)

从北门进校，过桥后在图书馆前右转，沿图书馆和大礼堂之间的校道走。看到白色竖排楼名后，走到长雨棚下的中间门，按 **E** 进入。按 **M** 也可以直接选“大礼堂”导航。从体育馆过来可看见[高层楼翼与转角](screenshots/hallroad.jpg)。

沿[蓝色座椅间的红地毯](screenshots/hallinside.jpg)走到舞台前，按 **E** 选择“开始演奏”。听完转身走向后排的安全出口，按 **E** 回到门前。二层看台为布景，音乐会可以重复触发，保留八枚印章的进度规则。外形与室内参考见[校方全景记录](references/campus/README.md)。

## 从第三食堂走到学三

![从学一沿宿舍内街回望第三食堂](screenshots/mall.jpg)

按 **M** 选 [文化广场](screenshots/court-map.jpg)，沿着虚线走。北侧从[第三食堂](screenshots/d1Cafe.jpg)门前的斑马线进入，经过两排圆树池，右边是学一。穿过[红檐连廊](screenshots/passage.jpg)，前方有圆形地纹和弧形看台，左侧是学四。

朝斜右方走上[弧形台阶](screenshots/court.jpg)。到另一段内街后学二在右手边，左边是学五。沿深色横条铺装继续走，在右侧能看到学三。学一到学五的公寓内院里有[蓝色羽毛球场](screenshots/room-d2.jpg)。校方图集中的文化广场对应这处阶梯广场。原来地图中的齿轮任务改为直接标注“齿轮雕塑”，已有印章保留。

[五栋公寓与两段内街俯视图](screenshots/site2.jpg) · [上层往下看](screenshots/curve.jpg) · [从学三往学二走](screenshots/mall2.jpg) · [参考资料与近似范围](references/campus/README.md)

## 田径场到生活区

![从环岛往学二公寓走](screenshots/stair.jpg)

从[田径场](screenshots/stadium.jpg)南端出门，向东走到环岛。沿坡脚可以看见通向学二公寓的扶手台阶。步行可从这里上楼前平台，骑车可以走旁边的石砖坡道。学一、学二、学三在靠山坡和生活区校道这两端均能进出。公寓里沿[天井](screenshots/room-d2.jpg)走到长椅旁，按 E 休息。

[看台与围网](screenshots/net.jpg) · [坡顶回望田径场](screenshots/downhill.jpg) · [学一公寓侧面](screenshots/seven-floors.jpg) · [公寓门禁](screenshots/dormface.jpg)

从空中看[环岛和草坡](screenshots/hillside.jpg) · [田径场和公寓间的校道](screenshots/fieldbank.jpg) · [生活区](screenshots/housing.jpg) · [饭堂外观](screenshots/cafeteria.jpg)

来到[第三、第四饭堂](screenshots/foodview.jpg)，靠近正门按 E 去[第三食堂](screenshots/room-food1.jpg)，走上绿色外梯到二楼门口按 E 去第四食堂。第二饭堂可从彩色楼梯上楼。出门时会回到进入的一侧。若在门口停好九号，出门后靠近车按 F 可继续骑行。

## 北门骑车去宿舍

出生点旁停着一辆薄荷绿色的九号电动车。开局直接按 **E** 骑车，按住 **W** 就能沿右侧通道进校并过桥。想先报到，可以步行靠近穿红马甲的志愿者小穗。车在室外停车点等你，重新载入游戏或从暂停菜单返回北门时会回到起点。

| 骑行按键 | 动作 |
|---|---|
| E | 上车或停车下车。车旁有门或人物时，E 优先互动，F 上车 |
| W / S | 前进、减速后倒车 |
| A / D | 向左、向右转向，低速时转弯更灵活 |
| Shift / 空格 | 按住 Shift 并前进可加速，按空格刹车 |
| 鼠标拖动 | 自由看向四周，松开片刻后镜头跟回车后 |
| M | 在地图底部选择“大礼堂”“长廊”“学一公寓”或“文化广场”设定导航。“找车”指向停车点，橙色 9 标记车辆位置 |

## 从体育馆去宿舍区和教学区

按 **M** 选择“长廊”，沿小地图虚线到体育馆南侧。两边的步行廊有顶棚，下雨可以避雨。骑车走中间的露天车道。到达长廊后可继续在地图上选择目的地。进楼、交谈、挑战跑道前先下车。

从体育馆朝球场走，荷塘在右边。沿红柱绿顶走到底就能看到围网和球场。回头能看到体育馆的百叶外墙，正面的大台阶在靠大礼堂的一侧。[俯瞰整段长廊](screenshots/gallery-overview.jpg) · [体育馆正面与侧面](screenshots/gym-angle.jpg) · [校方航拍的查看方法与还原范围](references/campus/README.md)

![体育馆长廊与中间车道](screenshots/gallery-ride.jpg)

| 去哪里 | 从体育馆沿长廊往南走 |
|---|---|
| [学一公寓](screenshots/gym-d1.jpg) | 沿蓝色球场外侧走到尽头，在[岔路口](screenshots/turn-sign.jpg)左转，经过第三、第四饭堂前的路口右转，学一公寓就在右手边。地图底部可直接选“学一公寓” |
| [其他学生公寓](screenshots/gym-d3.jpg) | 从饭堂前右转后继续往生活区深处走。“学生公寓”印章的导航终点在学三公寓，在其他开放公寓休息也能盖章 |
| [修德楼](screenshots/gym-teach.jpg) | 选“修德楼”再点“设为导航目的地”。沿虚线穿过球场间的支路，经过田径场东侧和南环岛前往教学区。若沿外侧主路一直走到尽头，也可在岔路右转前往环岛 |

[长廊入口](screenshots/gallery-entry.jpg) · [走进廊下](screenshots/gallery-walk.jpg) · [阵雨中的长廊](screenshots/gallery-rain.jpg)

[大礼堂前骑行](screenshots/riding.jpg) · [临水弯道](screenshots/waterway.jpg) · [球场一侧](screenshots/sports.jpg) · [宿舍入口](screenshots/homes.jpg) · [从大礼堂导航至学一公寓](screenshots/fromhall.jpg)

九号的外形为游戏原创的卡通近似，未指定量产型号。按住 **W** 直行常速为 40 公里/小时，按住 **Shift + W** 加速至 90 公里/小时。转弯时自动降低加速上限，回正后恢复。按空格可以刹停。速度仅供游戏使用。[常速过桥实机画面](screenshots/ride40.jpg)

## 校园尺度

北门面向图书馆，西门面向修德楼。室外路线按卫星图轮廓和 2026 级报到指南重新布局。按 M 看全图，右下角有 200 米比例尺。手册地点卡显示直线距离，顶部导航提示按推荐路线估算距离，接近目标后切换到直线距离。跑道任务分四段，沿途依次通过 32 个引导点。

| 场景 | 上一版 | 当前版 |
|---|---:|---:|
| 地图东西、南北跨度 | 216 × 347 | 712 × 1,242 |
| 北门校名墙至图书馆外墙 | 40.5 | 231 |
| 田径场地面宽度、长度 | 35 × 56 | 100 × 180 |
| 学一、学二公寓之间的外墙间距 | 9 | 38 |
| 学二、学三公寓之间的外墙间距 | 9 | 44.5 |

数值为游戏世界中的米，表示模型之间的距离，不能用作实测数据。奶娃仍高约 1.67 米，跑速仍为每秒 6.72 米。沿初始朝向从出生点跑到图书馆前约需 36 秒。

[进校大道](screenshots/avenue.jpg) · [修德楼前](screenshots/xiude.jpg) · [田径场](screenshots/sport.jpg) · [公寓之间](screenshots/residence-front.jpg)

## 立即游玩

下载仓库后可直接用浏览器打开 `play/naiwa.html`。如果想修改游戏，按下方的本地开发步骤运行 Vite，再打开终端显示的本机地址。默认地址为 http://127.0.0.1:5176/ 。

执行 `npm run portable` 后，用 Chrome 或 Edge 普通窗口打开本机开发地址，浏览器会缓存备用页。服务停止后，可用同一浏览器配置再次打开该地址。换浏览器、换地址、清除网站数据、隐私模式或强制刷新可能使备用页不可用，届时可以直接打开单文件游戏。源码目录下的 `index.html` 需要通过 Vite 启动。

奶娃从北门广场出发。先按 W 走近穿红马甲的志愿者小穗，出现提示后按 E。领到第一枚印章后，沿着右侧车道直走过桥，向左转到图书馆门口。所有区域从开局起均可步行抵达。完成一次地点活动后，点开地图或手册里的地点即可快速前往。

| 输入 | 动作 |
|---|---|
| WASD、Shift、Space | 相对镜头移动、按住奔跑、跳跃 |
| 按住鼠标左键拖动、滚轮 | 视线跟随拖动方向，向上拖抬头，向下拖低头。滚轮调节镜头距离 |
| E | 与附近人物、门口和活动点互动，弹窗内默认选第一项 |
| M、B | 校园地图、漫游手册。点击右侧地点选择导航或快速前往 |
| Esc | 关闭面板或暂停。在暂停菜单可降低画质、查看操作、切换北门迎新布置或返回北门 |
| G | 选定目标后切换地面引导箭头，也可在地图上点「路面箭头」 |
| 右上角、右下角 | 声音、全屏和暂停，晴雨与时段切换 |

[触屏布局](screenshots/touch.jpg)左下角摇杆控制移动，推到底奔跑。用另一根手指拖动画面转向，点交互提示上车、下车或进楼。右下角可跳跃，骑车后改为刹车。点左上小地图选路线。精细画质下的桌面浏览器可显示接触阴影，触屏、流畅模式及超大绘图缓冲区会关闭这项效果。

点击或按键后才开始播放音乐。进度按浏览器存放在 localStorage，保留已盖章的地点。重新打开从北门出发。默认显示 2026 级迎新拱门。关闭后只保留常设门区，设置会保存在本机。旧版印章沿用对应地点，已有西门章仍记在西门。单文件和本地服务器分别存档，移动单文件或使用隐私窗口可能无法延续原存档。

## 八个地点

| 地点 | 玩法 |
|---|---|
| 北门广场 | 走近志愿者小穗，领取报到印章 |
| 图书馆 | 从北面进入，在服务台阅读机械小书 |
| 田径场 | 在南端起跑，跟随标记通过四段跑道。选其他导航点可退出挑战 |
| 学生公寓 | 走进天井，到两侧长椅旁休息 |
| 饭堂 | 任一饭堂都可盖章，到窗口点一份餐食 |
| 齿轮雕塑 | 走近金色齿轮，启动雕塑 |
| 修德楼 | 进门后到讲台前，完成齿轮小测验。答错可以重试 |
| 西门广场 | 出校门后，在石墙外按 E 留念 |

室内可转身走近“安全出口”按 E，或在第一次盖章的结算卡中选择“回到室外”。同类建筑共享印章，饭堂按楼层变换档口和陈设。课堂、借阅、就餐、休息是短互动。室内按活动区建模，没有逐层开放。

![校园地图实机画面](screenshots/map.jpg)

## 本地开发

在线版从 `gh-pages` 分支的根目录发布。更新时运行 `npm run build`，将 `dist/` 中的全部文件（含 `.nojekyll`）按原目录结构提交到该分支。只更新 `main` 不会改变线上版本。发布后可运行 `node tools/webplay.js` 检查手机和电脑入口，或在命令后加预览网址进行本地检查。测试默认使用 Chrome。

使用 Node.js 22.12 或更高的兼容版本及 npm。Windows PowerShell 也可使用 `npm.cmd`。

```sh
git clone https://github.com/eason66655/naiwa-campus.git
cd naiwa-campus
npm ci
npm run dev
```

| 命令 | 用途 |
|---|---|
| `npm run dev` | 开发服务器默认使用 http://127.0.0.1:5176/ ，以终端输出为准 |
| `npm run model` | 根据 tools/model.js 重新生成 public/naiwa.glb |
| `npm test` | 测试楼栋占地、道路中心线、碰撞与路线 |
| `npm run build` | 构建 dist，部署时保留目录结构 |
| `npm run portable` | 更新 `play/naiwa.html`，同时在项目上级目录写出 `奶娃-广东机电校园漫游记.html` 供本机备用页和测试使用 |
| `npm run test:delivery` | 先生成离线包。用 Chrome 在断网条件下跟随游戏里的导航，从北门跑到学四，再到学三交件并验证重载 |
| `npm run test:launch` | 先生成离线包。启动独立的 5196 测试端口，验证浏览器在服务器停止后仍可使用原网址和存档，恢复服务后优先加载开发版 |
| `npm run test:browser -- --offline` | 启动单独的 Vite 服务及 Chrome，自动完成骑行、八枚印章、八类室内和离线包启动检查。先生成离线包。可设置 BROWSER_CHANNEL 为 msedge |

## 修改内容

- src/lifeStreet.js、studentLife.js 和 handheld.js 负责沿街服务点、送件存档和手持道具。src/canteen.js、menus.js、market.js 和 bedroom.js 管理餐饮、零售及寝室。src/lighting.js、outlook.js、contacts.js 负责光照、窗景和近距离阴影。src/touch.js 处理摇杆和多指输入，src/guidance.js 根据导航结果放置箭头。

- src/map.js 统一定义楼栋、入口、道路、边界和目的地。x 向东，z 向南。新增建筑时指定正门方向与室内类型。src/physics.js 维护碰撞、相机探测和寻路。
- src/northBuildings.js 和 src/training.js 分别生成北侧公共建筑和西门实训楼，src/facades.js 复用窗格、门头、遮阳和踏步结构。src/map.js 的 flights 供建模与高度采样共用。src/studios.js 定义馆内活动与展品动画，src/basketball.js 处理球场和投篮。src/mapview.js 中的 callouts 只控制文字框在地图上的位置，引线跟随建筑入口。
- src/xiude.js 生成修德楼外墙、台阶和教室。src/map.js 中的 wings 标明实体楼翼，xiudeSteps 统一定义台阶和平台，供碰撞、视角和脚下高度计算使用。公寓的 floors 和 eaves 统一记录楼层和檐高。
- src/world.js、art.js、buildings.js、gates.js、garden.js、ground.js 控制光照、分区实例化、立面、树木、铺地和运动区。室外常驻，按距离隐藏细节批次，室内首次进入时生成并缓存。src/rooms.js 定义教室、饭堂、图书馆、公寓、生活超市、大礼堂、主题实训与体育馆八类室内。src/auditorium.js 负责礼堂和两翼立面，src/concert.js 负责舞台、座椅和灯光。超市小吃和音乐会不计入八枚印章。
- src/relief.js 定义东侧生活区坡面、楼前平台和两段台阶。改动坐标后运行 npm test 验证地基与入口是否平整。src/residence.js、dining.js、commons.js 分别生成公寓、饭堂外观和公共空间。src/map.js 的 entrances 增加侧门和饭堂外梯，不会重复计算建筑面积。
- tools/model.js 生成 30 个网格部件的 GLB，src/rig.js 在加载时绑定 15 个关节，处理蒙皮、脚掌着地、手臂跟随与躯干姿态。src/player.js 根据实际移动距离推进步态并控制起跳和落地，camera.js 负责跟随与避障。
- src/ninebot.js 建模并模拟转向、加速、制动、倒车、前后轮与车身碰撞。src/rig.js 根据车把世界坐标调整肘部与手腕。src/avenue.js 沿共用道路曲线铺设路面、树列、护栏与路标。
- src/gallery.js 沿约 148 个游戏单位长的中心线生成双坡绿顶、红柱、矮墙和露天车道。屋面范围用于镜头限高、雨滴遮挡与地图绘制。src/embankment.js 用与碰撞边界相同的轮廓在地形上开出荷塘和另一侧的湿地。src/gymnasium.js 生成体育馆外景，src/walkers.js 控制廊下来往的背景学生，带对话的角色由 src/people.js 管理。
- src/game.js、people.js、ui.js、icons.js、style.css、mapview.js 负责人物、任务、交互和地图。audio.js 用 Web Audio 合成音乐和环境声，weather.js 控制天气和粒子。
- [开发计划](PLAN.md)、[校园资料与原图来源](references/campus/README.md)、[验收记录](TESTS.md) 可供下一轮校准参考。

## 还原范围

这是根据广州市规划公示、卫星影像与校方相册制作的北校区卡通漫游版本。保留大分区、主要道路关系和两侧入口各自的道路方向，楼宇占地与间距按影像估算。26 栋建筑中有 25 栋可进入，教师公寓只开放楼外区域。北门按 2026 年 9 月迎新实拍及报到指南修订。西门参照校方相册中未标注拍摄日期的照片，尚未核实 2026 年正面现状。大礼堂至宿舍路段按报到图和局部卫星图重绘，未找到能核实日期的全程街景。路面、树种、护栏、标牌和楼栋出入口均有推定，未模拟实测坡度。游戏距离仅供游玩。参考动画从 19 帧用户分镜中分析，原始视频和 WebP 未随工作区提供。角色以用户给出的正侧背 JPG 为依据。

参考照片只供开发核对。对外分发请保留第三方许可与署名，用户提供的参考图不包含在离线版中。
