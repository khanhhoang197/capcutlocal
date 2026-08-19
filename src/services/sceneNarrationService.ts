import { SceneNarrationSegment, NarrationStyle, NarrationLanguage, NarrationVoiceProfile } from '../types/editor';

export const NARRATION_VOICES: NarrationVoiceProfile[] = [
  // Tiếng Việt
  { id: 'vi-viet-male-cinema', name: 'Trọng Hiếu (Giọng Nam Trầm - Review Phim)', language: 'vi', gender: 'male', tone: 'Trầm ấm, kịch tính, lôi cuốn', recommendedStyle: 'cinema_review' },
  { id: 'vi-viet-female-react', name: 'Mai Linh (Giọng Nữ - Cảm thán & Reaction)', language: 'vi', gender: 'female', tone: 'Hào hứng, ngạc nhiên, sinh động', recommendedStyle: 'viewer_reaction' },
  { id: 'vi-viet-male-esport', name: 'Minh Khang (Bình luận viên Esport / Action)', language: 'vi', gender: 'male', tone: 'Nhanh, nhiệt huyết, dồn dập', recommendedStyle: 'esport_reaction' },
  { id: 'vi-viet-docu-pro', name: 'Quốc Tuấn (Giọng Đọc Phim Tài Liệu)', language: 'vi', gender: 'male', tone: 'Trang trọng, sâu lắng, chiêm nghiệm', recommendedStyle: 'documentary' },
  { id: 'vi-viet-female-tiktok', name: 'Hà My (Giọng Kể Chuyện TikTok / Shorts)', language: 'vi', gender: 'female', tone: 'Tươi vui, bắt trend, cuốn hút', recommendedStyle: 'tiktok_short' },

  // English
  { id: 'en-us-male-epic', name: 'David Cinematic (Epic Movie Narrator)', language: 'en', gender: 'male', tone: 'Deep, cinematic, thrilling', recommendedStyle: 'cinema_review' },
  { id: 'en-us-female-react', name: 'Emma Reactor (Authentic Viewer Reaction)', language: 'en', gender: 'female', tone: 'Expressive, shocked, relatable', recommendedStyle: 'viewer_reaction' },
  { id: 'en-us-male-caster', name: 'Alex Hype (Pro Shoutcaster & Action)', language: 'en', gender: 'male', tone: 'Fast-paced, energetic, intense', recommendedStyle: 'esport_reaction' },
  { id: 'en-gb-male-docu', name: 'Sir Arthur (British BBC Documentary)', language: 'en', gender: 'male', tone: 'Sophisticated, calm, observant', recommendedStyle: 'documentary' },

  // Japanese
  { id: 'ja-jp-anime-voice', name: 'Kenji (Anime Storyteller / ナレーター)', language: 'ja', gender: 'male', tone: 'Dramatic, intense, anime style', recommendedStyle: 'cinema_review' },
  { id: 'ja-jp-female-kawaii', name: 'Sakura (Vtuber Commentary / 実況)', language: 'ja', gender: 'female', tone: 'High-energy, reaction, playful', recommendedStyle: 'viewer_reaction' },

  // Korean
  { id: 'ko-kr-k-drama', name: 'Min-ho (K-Drama Movie Review / 영화 리뷰)', language: 'ko', gender: 'male', tone: 'Emotional, immersive, suspenseful', recommendedStyle: 'cinema_review' },

  // Chinese
  { id: 'zh-cn-film-narrator', name: 'Zhang Wei (Film Review Storyteller / 电影解说)', language: 'zh', gender: 'male', tone: 'Fast-paced, suspenseful, engaging', recommendedStyle: 'tiktok_short' }
];

// Sample scene generation templates based on style & language
const SCENE_TEMPLATES: Record<NarrationLanguage, Record<NarrationStyle, { actions: string[]; exclamations: string[]; scripts: string[] }>> = {
  vi: {
    cinema_review: {
      actions: [
        'Nhân vật chính cẩn thận quan sát xung quanh và bắt đầu tiến vào khu vực nguy hiểm.',
        'Anh ấy nhanh chóng phát hiện ra sự bất thường và ngay lập tức có phản ứng phòng thủ.',
        'Một khoảnh khắc căng thẳng khi đối phương bất ngờ xuất hiện từ trong bóng tối.',
        'Nhân vật tung ra một quyết định táo bạo, đảo ngược hoàn toàn cục diện trận chiến.',
        'Khung cảnh dần lắng xuống, để lại ánh nhìn đầy quyết tâm hướng về phía chân trời.'
      ],
      exclamations: [
        'Ôi trời ơi, tình huống này quá nguy hiểm!',
        'Hãy nhìn biểu cảm đó mà xem, một ánh mắt đầy toan tính!',
        'Quá kịch tính! Liệu anh ấy có kịp trở tay?',
        'Thật không thể tin nổi, một pha xử lý không ai ngờ tới!',
        'Đúng là đỉnh cao của sự liều lĩnh!'
      ],
      scripts: [
        'Vào giây phút này, anh chàng nhận ra mình đã bước vào một cái bẫy hoàn hảo. Nhưng thay vì hoảng sợ, ánh mắt anh ấy bừng lên sự tập trung cao độ.',
        'Mọi chuyển động đều phải tính toán đến từng mili-giây. Hãy nhìn cách anh ấy nhẹ nhàng lách qua góc chết của camera quan sát!',
        'Bất ngờ chưa kìa! Đối phương vừa ập tới thì anh ta đã chuẩn bị sẵn một bất ngờ cực lớn. Đúng là gừng càng già càng cay!',
        'Không một chút do dự, một đòn quyết định được tung ra khiến toàn bộ cục diện bị đảo lộn trong sự ngỡ ngàng của tất cả mọi người.',
        'Cảnh quay kết thúc với một nụ cười bí ẩn. Rõ ràng đây mới chỉ là khởi đầu cho một kế hoạch thậm chí còn điên rồ hơn phía trước.'
      ]
    },
    viewer_reaction: {
      actions: [
        'Nhân vật bước vào khung hình với vẻ mặt vô cùng tự tin.',
        'Anh ta bắt đầu thực hiện thử thách và gặp ngay chướng ngại vật đầu tiên.',
        'Tình huống bất ngờ xảy ra khiến nhân vật gần như mất thăng bằng.',
        'Anh ấy nỗ lực cứu vãn tình thế trong gang tấc.',
        'Kết quả cuối cùng khiến cả người xem lẫn nhân vật đều phải há hốc mồm.'
      ],
      exclamations: [
        'U là trời! Xem anh ấy tự tin chưa kìa!',
        'Ủa ủa, chuyện gì đang xảy ra vậy nè?',
        'Trời đất ơi, suýt chút nữa là toang rồi!',
        'Đỉnh thực sự! Coi mà nín thở luôn á!',
        'Haha trời ơi, không ngờ cái kết lại như thế này!'
      ],
      scripts: [
        'Nhìn kìa nhìn kìa, dáng đi tự tin dữ chưa! Để coi phen này làm nên trò trống gì không nha.',
        'Ủa rồi xong, vừa nói dứt câu là vấp ngay chướng ngại vật! Coi cái mặt hoang mang chưa kìa mọi người!',
        'Ôi mẹ ơi! Tới khúc này tim tôi đập thình thịch luôn á, một chút xíu nữa thôi là xong đời rồi!',
        'Ngoạn mục quá mọi người ơi! Cứ tưởng là bỏ cuộc rồi chứ, ai dè bẻ lái xuất sắc thiệt sự!',
        'Haha xem cái mặt ngơ ngác sau khi hoàn thành kìa! Đúng là xem xong chỉ biết vỗ tay thán phục thôi!'
      ]
    },
    esport_reaction: {
      actions: [
        'Tuyển thủ di chuyển cắm mắt và kiểm soát tầm nhìn ở khu vực hang rồng.',
        'Giao tranh nổ ra chớp nhoáng với liên tiếp các chiêu thức tầm xa được tung ra.',
        'Tình huống 1 đấu 2 vô cùng nghẹt thở ngay trước cửa căn cứ đối phương.',
        'Một pha phản xạ né chiêu mẫu mực và phản công thần tốc.',
        'Quét sạch đối thủ và tiến thẳng vào phá hủy nhà chính!'
      ],
      exclamations: [
        'Pha di chuyển quá thông minh!',
        'Giao tranh rồi! Tốc độ quá chóng mặt!',
        'Một pha xử lý đẳng cấp thế giới!',
        'Double kill! Không thể ngăn cản!',
        'Chiến thắng hoàn toàn xứng đáng!'
      ],
      scripts: [
        'Hãy nhìn cách anh ấy đọc trận đấu! Di chuyển từng bước cực kỳ kín kẽ và đón đầu hướng đi của đối phương!',
        'Bắt đầu rồi! Chiêu cuối được kích hoạt chuẩn xác vào vị trí của chủ lực đối phương! Sát thương bùng nổ khủng khiếp!',
        'Một cú xoay sở giữa vòng vây! Né được kỹ năng khống chế chỉ bằng vài pixel! Tay bấm quá nhanh!',
        'Phản công ngược lại! Một mạng, hai mạng gục xuống! Cả khán đài đang nổ tung trước pha thi đấu đỉnh cao này!',
        'Không còn gì để cứu vãn cho đối phương nữa! Một chiến thắng áp đảo tuyệt đối từ chiến thuật đến kỹ năng cá nhân!'
      ]
    },
    documentary: {
      actions: [
        'Toàn cảnh thiên nhiên hùng vĩ mở ra dưới ánh nắng bình minh rực rỡ.',
        'Sinh vật bắt đầu hành trình tìm kiếm sự sống trong môi trường khắc nghiệt.',
        'Bản năng sinh tồn trỗi dậy khi phát hiện dấu vết của kẻ săn mồi.',
        'Một cuộc rượt đuổi nghẹt thở giữa sự sống và cái chết.',
        'Màn đêm buông xuống, khép lại một ngày đầy thử thách của tự nhiên.'
      ],
      exclamations: [
        'Một kỳ quan tráng lệ của tạo hóa.',
        'Bản năng sinh tồn kỳ diệu.',
        'Ranh giới mong manh giữa sự sống và cái chết.',
        'Sức mạnh phi thường của tự nhiên.',
        'Bức tranh tuyệt mỹ của hành tinh chúng ta.'
      ],
      scripts: [
        'Giữa không gian bao la của đất trời, ánh sáng ban mai bắt đầu rọi xuống, đánh thức muôn loài bước vào một ngày sinh tồn mới.',
        'Mỗi bước chân di chuyển đều phải vô cùng cẩn trọng. Trong thế giới tự nhiên khắc nghiệt, chỉ một sai sót nhỏ cũng phải trả giá đắt.',
        'Nhận thức được hiểm nguy đang rình rập, mọi giác quan đều được đẩy lên mức cảnh giác cao độ nhất.',
        'Cuộc rượt đuổi diễn ra với tốc độ kinh ngạc, nơi sức mạnh và sự khéo léo được thử thách đến tột cùng.',
        'Khi ánh hoàng hôn dần tắt, sự tĩnh lặng trở lại, khắc họa vẻ đẹp nguyên sơ và bất diệt của quy luật sinh tồn.'
      ]
    },
    tiktok_short: {
      actions: [
        'Mở đầu với hình ảnh nhân vật tạo dáng cực chất.',
        'Bất ngờ biến hình với trang phục và phong cách hoàn toàn mới.',
        'Tương tác hài hước với bạn bè xung quanh.',
        'Thể hiện kỹ năng điêu luyện khiến ai cũng trầm trồ.',
        'Pha kết thúc bắt trend cực dính.'
      ],
      exclamations: [
        'Đoạn này đỉnh chóp luôn nè!',
        'Biến hình mượt xỉu!',
        'Top 1 trending không nói nhiều!',
        'U là trời cuốn quá!',
        'Thả tim gấp cho pha này nha!'
      ],
      scripts: [
        'Bí quyết để có một chiếc video triệu view là đây chứ đâu! Xem ngay kẻo lỡ nha cả nhà!',
        'Đếm 1 2 3 biến hình nè! Mượt mà không một vết xước, góc quay quá là nghệ thuật!',
        'Nhìn cái thần thái này xem, đúng là sinh ra để làm tâm điểm của sự chú ý!',
        'Pha này mà không lên xu hướng thì hơi phí nha các bạn ơi, quá là xuất sắc!',
        'Đừng quên bấm like và follow để theo dõi những video tiếp theo siêu bánh cuốn nhé!'
      ]
    },
    humorous_comedy: {
      actions: [
        'Nhân vật định làm một hành động cực ngầu nhưng đời không như là mơ.',
        'Cố gắng tỏ ra chuyên nghiệp nhưng sự cố liên tục ập đến.',
        'Cái nhìn bất lực của nhân vật trước trò đùa của số phận.',
        'Pha xử lý cồng kềnh đi vào lòng đất.',
        'Kết quả hài hước ngoài sức tưởng tượng.'
      ],
      exclamations: [
        'Ối dồi ôi, cứu tôi với!',
        'Tính làm anh hùng ai dè thành trò cười!',
        'Cười xỉu với pha xử lý này!',
        'Đúng là đỉnh cao của sự cồng kềnh!',
        'Cái kết không thể đắng hơn!'
      ],
      scripts: [
        'Nhìn tướng đi tưởng đâu soái ca tổng tài, ai dè một giây sau cái kết nó lạ lắm à nghen!',
        'Tự tin khoe cá tính và cái kết nhận lại là một tràn cười rung chuyển cả xóm!',
        'Khi bạn cố tỏ ra mình ổn nhưng thực tế thì vũ trụ đã chọn bạn làm danh hài!',
        'Một pha xử lý cực kỳ cồng kềnh đến từ vị trí của thanh niên tự tin nhất xóm!',
        'Thôi thì xin vĩnh biệt cụ, lần sau nhớ tém tém lại nha chàng trai!'
      ]
    }
  },
  en: {
    cinema_review: {
      actions: [
        'The protagonist cautiously scans the surroundings and steps into the danger zone.',
        'He quickly notices a suspicious shadow and prepares for an immediate clash.',
        'Tension spikes as the antagonist emerges from the darkness.',
        'A high-stakes tactical move shifts the momentum of the entire confrontation.',
        'The camera slowly pulls back as determination settles in his eyes.'
      ],
      exclamations: [
        'Good grief, this is intense!',
        'Look at that calculation in his eyes!',
        'Incredible reflexes right when it matters!',
        'No way! What a jaw-dropping turnaround!',
        'Pure tactical brilliance!'
      ],
      scripts: [
        'At this exact moment, he realizes it is an ambush. But instead of backing down, his focus reaches absolute zero.',
        'Every single step is timed down to the microsecond. Watch how he skillfully exploits the blind spot of the surveillance!',
        'Here it comes! Just as the enemy charges in, he executes an unthinkable counter-attack with surgical precision.',
        'Without a second of hesitation, a decisive blow lands, completely turning the tables to everyone’s utter disbelief.',
        'The scene fades out with an enigmatic smile. Clearly, this was only phase one of a much grander master plan.'
      ]
    },
    viewer_reaction: {
      actions: [
        'The character enters the frame radiating sheer confidence.',
        'He initiates the sequence but immediately encounters an unexpected twist.',
        'A sudden close call leaves the character scrambling for balance.',
        'Against all odds, he pulls off an unbelievable recovery.',
        'The final outcome leaves both the viewer and the subject completely stunned.'
      ],
      exclamations: [
        'Oh boy, look at that confidence!',
        'Wait wait, what is going on here?!',
        'Oh my goodness, that was way too close!',
        'Look at that save! Are you kidding me?!',
        'Haha wow, nobody could have predicted this ending!'
      ],
      scripts: [
        'Check out that swagger! Let us see if he can actually pull this crazy stunt off.',
        'Hold on a second! Right as he takes the leap, everything starts going completely off the rails!',
        'Oh man! My heart literally stopped for a split second right there! That was centimeters away from disaster!',
        'He actually saved it! Look at that insane agility! Absolutely mind-blowing recovery!',
        'Haha look at that stunned look on his face! That was easily the most entertaining moment of the entire week!'
      ]
    },
    esport_reaction: {
      actions: [
        'The player secures vision around the high-ground objective.',
        'A chaotic teamfight erupts with abilities flying across the screen.',
        'A high-intensity 1v2 clutch unfolds under heavy pressure.',
        'Pixel-perfect dodging and relentless counter-damage.',
        'Ace achieved, paving the way for a decisive victory!'
      ],
      exclamations: [
        'Incredible map awareness!',
        'The fight is on! Look at the speed!',
        'World-class mechanical execution!',
        'Double kill on the board! Unstoppable!',
        'What a championship performance!'
      ],
      scripts: [
        'Look at the positioning! Total mastery over spacing and zone control before the objective even spawns!',
        'They initiate! Ultimate ability connects perfectly onto the enemy carry! Massive burst damage erupts!',
        'Trapped in a 1-versus-2! Dodging critical skillshots by mere pixels! The hand speed is unreal!',
        'Turning the fight completely around! One down, two down! The crowd is going absolutely wild in the arena!',
        'Total sweep! An absolute masterclass in mechanics and strategic dominance from start to finish!'
      ]
    },
    documentary: {
      actions: [
        'The majestic wilderness awakens beneath the morning sunlight.',
        'A lone creature embarks on its perilous journey across the terrain.',
        'Primal instincts sharpen as a predator’s scent is detected.',
        'A breathless chase unfolds across the open expanse.',
        'Dusk descends, concluding another chapter in the cycle of nature.'
      ],
      exclamations: [
        'A breathtaking spectacle of nature.',
        'Miraculous survival instinct in motion.',
        'The fragile boundary between life and peril.',
        'Unmatched power and grace.',
        'A poignant portrait of our living world.'
      ],
      scripts: [
        'Across the boundless expanse of untouched wilderness, dawn breaks, summoning creatures to another day of survival.',
        'Every movement carries immense weight. In this unforgiving landscape, the slightest miscalculation can prove fatal.',
        'Sensing impending danger lurking in the shadows, every natural sensory instinct is pushed to its absolute limit.',
        'The chase commences at astonishing speeds, pushing endurance and instincts to the very edge of capability.',
        'As dusk gently settles, tranquil quiet returns, reaffirming the timeless and awe-inspiring balance of the wild.'
      ]
    },
    tiktok_short: {
      actions: [
        'Hook scene grabbing instant visual attention.',
        'A seamless beat-drop transition reveals a stylish new look.',
        'Fun, relatable interaction on the set.',
        'An impressive flex of skill leaving everyone amazed.',
        'A catchy call-to-action outro.'
      ],
      exclamations: [
        'This transition is so clean!',
        'Instant viral material right here!',
        'Look at that aesthetic!',
        'Obsessed with this energy!',
        'Double tap if you loved that!'
      ],
      scripts: [
        'Here is the secret formula to a viral masterpiece! Watch closely because you do not want to miss this transition!',
        'Three, two, one, drop! Look how seamless that cut was, pure visual perfection on the beat!',
        'That effortless confidence is unmatched! Born to be right in the spotlight!',
        'If this does not hit the algorithm immediately, I do not know what will! Absolutely legendary!',
        'Drop a like and follow for more insane content coming your way!'
      ]
    },
    humorous_comedy: {
      actions: [
        'The subject attempts to look ultra-cool but fate has other plans.',
        'Trying hard to maintain professionalism as chaos ensues.',
        'That defeated look of someone betrayed by physics.',
        'An overly complicated solution leading to instant disaster.',
        'The hilarious aftermath of an epic fail.'
      ],
      exclamations: [
        'Oh no no no, what was he thinking?!',
        'Tried to be the hero, ended up as a meme!',
        'I am crying laughing right now!',
        'Peak comedy right here!',
        'The universe definitely said NO!'
      ],
      scripts: [
        'Look at that swagger thinking he is in an action movie! Wait for what happens in three, two, one...',
        'Confidence was at 100%, execution landed somewhere around negative ten! You cannot write this kind of comedy!',
        'When you try your absolute best to stay composed, but gravity has a personal grudge against you!',
        'The most over-engineered attempt at looking cool that went straight into disaster territory!',
        'Rest in peace to his dignity! Better luck next time, my friend!'
      ]
    }
  },
  ja: {
    cinema_review: {
      actions: [
        '主人公は周囲を警戒しながら、静かに危険区域へと足を踏み入れる。',
        'わずかな気配を察知し、瞬時に戦闘態勢へと移行する。',
        '暗闇の中から現れた敵と、緊迫の一騎打ちが始まる。',
        '予想外の一撃が戦況を大きく覆す。',
        '決意を秘めた瞳で、主人公は次なる戦いへと視線を向ける。'
      ],
      exclamations: [
        'なんて圧倒的な緊張感なんだ！',
        '見ろ、あの研ぎ澄まされた眼差しを！',
        '信じられない！ここで起死回生の一手だ！',
        'まさに神業の領域！',
        'これぞ真の覚醒だ！'
      ],
      scripts: [
        'この瞬間、彼は自分が包囲されていることを悟る。しかし、その瞳に宿るのは恐怖ではなく、冷徹なまでの闘志だ。',
        '一瞬の油断も許されない。カメラの死角を突く無駄のない身のこなしに注目してほしい。',
        '敵が間合いを詰めた瞬間、彼は用意していた奥の手を繰り出す！まさに計算され尽くしたカウンターだ！',
        '迷いなき一撃が敵を捉え、誰もが予想しなかった大逆転劇が幕を開ける。',
        '不敵な笑みを浮かべ、物語は次なるステージへと動き出す。'
      ]
    },
    viewer_reaction: {
      actions: ['自信満々で登場', '突然のトラブル発生', 'ギリギリの神回避', '驚きの逆転劇', '大爆笑の結末'],
      exclamations: ['うわっ、すごい自信！', 'えっ、ちょっと待って！？', '危なすぎるって！', 'うおおおお神回避！', '最高すぎるｗｗｗ'],
      scripts: [
        '見てくださいこの自信満々の歩き方！一体何をやらかしてくれるんでしょうか！',
        'ちょっ、待って待って！いきなり予想外の展開すぎて声出たｗｗ！',
        'うわあああ危ない！本当にあと数ミリで大惨事になるところでした！',
        'ええええ！？そこから立て直すの！？反射神経どうなってるの！？',
        'もう笑いすぎてお腹痛いｗｗ！最高のリアクションをありがとう！'
      ]
    },
    esport_reaction: {
      actions: ['視界確保', '集団戦開始', 'クラッチプレイ', 'ダブルキル', '完全勝利'],
      exclamations: ['完璧な視界コントロール！', 'ファイト開始！', 'これがプロの技術！', 'ダブルキル炸裂！', 'GG！圧倒的勝利！'],
      scripts: [
        'マップコントロールが完璧すぎる！相手の動きを完全に読み切っています！',
        '仕掛けた！アルティメットが完璧にクリーンヒット！凄まじいバーストダメージ！',
        '1対2の圧倒的不利な状況！神がかったステップでスキルをミリ避けしていく！',
        '一気にカウンター！1人、2人と薙ぎ払っていく！会場は大歓声の渦です！',
        'これで勝負あり！戦術、フィジカル、すべてにおいて相手を凌駕した圧巻の勝利です！'
      ]
    },
    documentary: {
      actions: ['大自然の夜明け', '獲物を追う旅', '迫る危機', '生死を分ける追走劇', '静寂の黄昏'],
      exclamations: ['息をのむ美しさ', '命の神秘', '過酷な生存競争', '自然の力強さ', '永遠の循環'],
      scripts: [
        '果てしなき大自然に朝の光が差し込み、命の息吹が目覚めを告げます。',
        '生き抜くための過酷な旅が始まります。一歩の判断ミスが生死を分ける世界です。',
        '研ぎ澄まされた野生の勘が、迫りくる気配を瞬時に捉えます。',
        '大地を疾走するその姿には、生命の力強い美しさが宿っています。',
        '夕闇が包み込み、自然の悠久なる営みは静かに明日へと受け継がれます。'
      ]
    },
    tiktok_short: {
      actions: ['オープニング', 'ビフォーアフター変身', 'おしゃれな演出', '神技披露', 'エンディング'],
      exclamations: ['この編集神すぎる！', '変身すごっ！', 'バズる気しかしない！', 'センスの塊！', 'いいね必須！'],
      scripts: [
        'これぞ100万回再生の秘訣！一瞬も見逃せない超絶クオリティ！',
        '3、2、1で大変身！音ハメが完璧すぎて鳥肌が立ちます！',
        '圧倒的なオーラ！まさに主人公の風格です！',
        'これ絶対バズるやつ！みんなも真似してみてね！',
        '高評価とチャンネル登録、ぜひよろしくお願いします！'
      ]
    },
    humorous_comedy: {
      actions: ['ドヤ顔', '予期せぬ失敗', '絶望の表情', '無駄なあがき', '爆笑の結末'],
      exclamations: ['おいおいおいｗｗ', 'フラグ回収早すぎ！', '腹筋崩壊ｗｗ', 'なんでそうなるの！？', '草生えるｗｗ'],
      scripts: [
        'めちゃくちゃカッコつけて歩いてるけど、このあと悲劇が待っていますｗｗ',
        '言わんこっちゃない！見事なフラグ回収に拍手喝采です！',
        '本人は必死なのに、物理法則に裏切られてて草しか生えないｗｗ',
        '人類史上最もカッコ悪いリカバリーをご覧くださいｗｗ',
        'お疲れ様でしたｗｗ！次回のリベンジを心よりお待ちしております！'
      ]
    }
  },
  ko: {
    cinema_review: {
      actions: [
        '주인공이 주변을 신중하게 살피며 위험 구역으로 진입합니다.',
        '순간적인 낌새를 눈치채고 즉각적인 방어 태세를 취합니다.',
        '어둠 속에서 적이 나타나며 팽팽한 대립이 시작됩니다.',
        '예상치 못한 결정적 한 방이 판도를 완전히 뒤엎습니다.',
        '결연한 눈빛으로 주인공은 다음 행보를 결심합니다.'
      ],
      exclamations: [
        '와, 숨 막히는 긴장감!',
        '저 집중하는 눈빛 좀 보세요!',
        '말도 안 돼! 여기서 역전극이?!',
        '완벽한 계산과 실행력!',
        '소름 돋는 명장면입니다!'
      ],
      scripts: [
        '이 순간, 그는 자신이 함정에 빠졌음을 직감합니다. 하지만 당황하지 않고 차가운 결의를 다집니다.',
        '모든 움직임이 치밀합니다. 감시의 사각지대를 파고드는 저 유연함을 보십시오.',
        '적이 들이닥치는 찰나, 미리 준비해 둔 결정적인 카드를 꺼내 듭니다!',
        '한 치의 망설임도 없는 일격으로 전세를 한순간에 역전시켜 버립니다.',
        '의미심장한 미소와 함께, 더 거대한 작전이 이제 막 시작되었음을 암시합니다.'
      ]
    },
    viewer_reaction: {
      actions: ['자신감 뿜뿜 등장', '갑작스런 돌발상황', '아슬아슬한 슈퍼 세이브', '대반전', '유쾌한 마무리'],
      exclamations: ['어머 저 자신감 봐!', '헐 잠깐만 무슨 일이야?!', '대박 심장 떨어질 뻔!', '와 이걸 살리네 미쳤다!', 'ㅋㅋㅋ 결말 실화냐고!'],
      scripts: [
        '포스 넘치는 걸음걸이 좀 보세요! 과연 성공할 수 있을까요?',
        '어어어?! 말 끝나기 무섭게 돌발 상황 터졌습니다 ㅋㅋㅋ!',
        '와 진짜 방금 몇 센티미터 차이로 대형 사고 날 뻔했네요!',
        '이걸 이렇게 슈퍼 세이브로 살린다고요?! 반사신경 실화입니까?!',
        'ㅋㅋㅋ 끝까지 방심할 수 없는 역대급 명장면이었습니다!'
      ]
    },
    esport_reaction: {
      actions: ['시야 장악', '한타 개시', '클러치 플레이', '더블킬', '완벽한 승리'],
      exclamations: ['완벽한 맵 리딩!', '한타 열렸습니다!', '클래스가 다른 피지컬!', '더블킬 작렬!', '승리를 확정짓습니다!'],
      scripts: [
        '상대의 움직임을 완벽하게 꿰뚫어 보고 시야를 장악합니다!',
        '궁극기 대박 적중! 엄청난 딜이 꽂히면서 상대 진영이 무너집니다!',
        '1대 2 위기 상황에서 신들린 무빙으로 스킬을 다 피해냅니다!',
        '역으로 킬을 쓸어 담습니다! 경기장이 떠나갈 듯한 환호가 터져 나옵니다!',
        '완벽한 전술과 피지컬로 만들어낸 압도적인 승리입니다!'
      ]
    },
    documentary: {
      actions: ['대자연의 아침', '생존을 위한 여정', '포식자의 위협', '필사의 추격전', '노을빛 안식'],
      exclamations: ['경이로운 대자연', '놀라운 생존 본능', '생과 사의 갈림길', '자연의 위대함', '영원한 생명의 순환'],
      scripts: [
        '광활한 대지에 아침 햇살이 비추며 새로운 생명의 하루가 시작됩니다.',
        '살아남기 위한 고독한 여정 속에서 한 걸음 한 걸음이 신중합니다.',
        '예리한 본능으로 다가오는 위험의 그림자를 감지합니다.',
        '생존을 건 질주 속에서 자연의 웅장한 힘과 역동성이 드러납니다.',
        '황혼이 깃들며 자연은 다시금 고요하고 영원한 조화를 되찾습니다.'
      ]
    },
    tiktok_short: {
      actions: ['시선 강탈 오프닝', '비트 드롭 변신', '힙한 분위기 연출', '레전드 스킬', '엔딩'],
      exclamations: ['이 편집 미쳤다!', '변신 레전드!', '무조건 떡상 각!', '감성 폭발!', '좋아요 필수!'],
      scripts: [
        '조회수 100만 각 나오는 특급 비결! 눈을 뗄 수 없는 퀄리티입니다!',
        '비트에 딱 맞춘 완벽한 변신 트랜지션! 소름 돋는 완성도네요!',
        '화면을 압도하는 남다른 아우라와 분위기!',
        '이건 알고리즘이 무조건 선택할 수밖에 없는 레전드 영상입니다!',
        '좋아요와 팔로우 잊지 마시고 다음 영상도 기대해 주세요!'
      ]
    },
    humorous_comedy: {
      actions: ['허세 가득', '예상치 못한 봉변', '동공 지진', '몸 개그', '웃픈 결말'],
      exclamations: ['아이고 배야 ㅋㅋㅋ', '폼 잡다가 망했네!', '진짜 웃겨 죽음 ㅋㅋㅋ', '이게 왜 여기서 터져?!', '눈물의 똥꼬쇼 ㅋㅋㅋ'],
      scripts: [
        '폼은 세상에서 제일 멋있게 잡았는데 1초 뒤가 너무 불길합니다 ㅋㅋㅋ',
        '자신만만하더니 결국 바닥과 격렬한 포옹을 나누네요 ㅋㅋㅋ',
        '온 우주가 합심해서 개그맨으로 만들어 주는 기적의 순간!',
        '열심히 수습해 보려 하지만 수습할수록 더 커지는 몸 개그의 향연!',
        '마음껏 웃고 갑니다 ㅋㅋㅋ 다음 도전도 응원할게요!'
      ]
    }
  },
  zh: {
    cinema_review: {
      actions: [
        '主角警惕地观察四周，小心翼翼地潜入危险区域。',
        '察觉到风吹草动的瞬间，立刻做出精准的防御反击。',
        '黑暗中敌人突然现身，紧张的气氛瞬间达到顶点。',
        '出人意料的关键一击，彻底扭转了原本不利的战局。',
        '坚定的目光望向远方，暗示着更宏大的风暴即将来临。'
      ],
      exclamations: [
        '天呐，这气氛太窒息了！',
        '看那眼神，绝对是运筹帷幄！',
        '神级反应！简直不可思议！',
        '逆风翻盘！绝杀就在一瞬间！',
        '太燃了！这就是顶级智谋！'
      ],
      scripts: [
        '就在这一瞬间，他意识到自己已落入陷阱。但他眼中没有丝毫慌乱，反而闪烁着绝对冷静的光芒。',
        '每一个动作都精准到微秒级别。看他如何巧妙地避开监控盲区！',
        '敌人刚一扑上，他就拿出了早已准备好的杀手锏，这就是老谋深算的实力！',
        '毫不拖泥带水，雷霆一击瞬间击溃对手，让在场所有人目瞪口呆。',
        '嘴角掠过一丝神秘的微笑，这仅仅是他宏大计划的第一步。'
      ]
    },
    viewer_reaction: {
      actions: ['自信满满出场', '突发意外状况', '极限神级救场', '意想不到的翻转', '爆笑收尾'],
      exclamations: ['哎呀看这步伐多自信！', '等等发生了什么？！', '我的天差点就凉了！', '这都能救回来？！', '哈哈哈哈笑死我了！'],
      scripts: [
        '瞧这霸气的步伐，让我们看看他今天到底能秀出什么花样！',
        '哎哟喂！刚说完帅不过三秒，立马就翻车了哈哈！',
        '天哪！刚才那一下我的心跳都漏了半拍，真的就差一点点！',
        '这也太牛了吧！居然在绝境中完成了神级救场，手速逆天！',
        '哈哈看他那懵逼的小眼神，这波操作真是笑料拉满了！'
      ]
    },
    esport_reaction: {
      actions: ['抢占视野', '团战爆发', '极限操作', '斩获双杀', '锁定胜局'],
      exclamations: ['顶级意识视野！', '开团了！手速飞起！', '天秀走位！', '双杀到手势不可挡！', '毫无悬念的完胜！'],
      scripts: [
        '这波意识堪称教科书！提前卡住咽喉要道，把对手的动向看得一清二楚！',
        '大招果断出手！瞬间命中敌方后排核心，爆发伤害直接拉满！',
        '一打二绝境走位！毫厘之间躲掉关键控制技能，手速快到飞起！',
        '绝地反打！连斩两人！全场观众彻底沸腾了！',
        '摧枯拉朽的团灭！从战术配合到个人操作全面碾压，太漂亮了！'
      ]
    },
    documentary: {
      actions: ['旷野拂晓', '寻觅生机', '危机潜伏', '生死追逐', '暮色苍茫'],
      exclamations: ['大自然的鬼斧神工', '震撼的生命本能', '生死一线的搏杀', '自然的壮美力量', '生生不息的轮回'],
      scripts: [
        '晨曦破晓，第一缕阳光洒向无垠的大地，万物在自然的律动中苏醒。',
        '在广袤而严酷的环境中，每一次前行都是对生存智慧的考验。',
        '敏锐的感官捕捉到了暗处潜藏的危机，野性的本能瞬间紧绷。',
        '在速度与力量的极限博弈中，展现出生命最原始、最震撼的张力。',
        '夜幕降临，旷野重归宁静，谱写着生生不息的自然史诗。'
      ]
    },
    tiktok_short: {
      actions: ['黄金前3秒抓眼球', '卡点变身', '超强氛围感', '神技展示', '结尾互动'],
      exclamations: ['这转场绝了！', '百万播放预定！', '太有高级感了！', '全程高能！', '一键三连走起！'],
      scripts: [
        '百万点赞的秘诀全在这里了！看完你也能拍出大片感！',
        '三二一，卡点变身！丝滑得毫无痕迹，视觉冲击力直接拉满！',
        '这气场这颜值，妥妥的霸道主角既视感！',
        '这波操作不火简直天理难容，赶紧收藏学起来！',
        '喜欢记得点赞关注，下期带来更惊艳的精彩内容！'
      ]
    },
    humorous_comedy: {
      actions: ['帅不过三秒', '当场社死', '生无可恋', '垂死挣扎', '搞笑名场面'],
      exclamations: ['救命啊笑不活了！', '帅气登场当场翻车！', '哈哈哈哈绝了！', '宇宙级搞笑名场面！', '这结局太打脸了！'],
      scripts: [
        '前面走得像超级英雄，下一秒就展现了什么叫物理打脸哈哈！',
        '自信心爆棚，结果现实直接给了他当头一棒！',
        '当你想在全场面前耍帅，而地心引力却对你有别的想法！',
        '这一通操作猛如虎，一看战绩零点五，太搞笑了！',
        '心疼你一秒钟，下次耍帅记得先看一下路哈哈！'
      ]
    }
  }
};

/**
 * Automatically analyze timeline or video duration and generate third-person scene narration segments
 */
export function generateSceneNarration(
  duration: number,
  style: NarrationStyle = 'cinema_review',
  language: NarrationLanguage = 'vi',
  segmentCount: number = 4
): SceneNarrationSegment[] {
  const templates = SCENE_TEMPLATES[language]?.[style] || SCENE_TEMPLATES.vi.cinema_review;
  const count = Math.max(2, Math.min(8, segmentCount));
  const segmentDuration = duration / count;

  const voicesForLang = NARRATION_VOICES.filter((v) => v.language === language);
  const matchedVoice = voicesForLang.find((v) => v.recommendedStyle === style) || voicesForLang[0] || NARRATION_VOICES[0];

  const moods: ('suspense' | 'action' | 'humor' | 'amazed' | 'dramatic' | 'calm')[] = [
    'suspense',
    'action',
    'amazed',
    'dramatic',
    'humor',
    'calm'
  ];

  const thumbnails = [
    'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=320&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=320&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=320&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=320&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=320&auto=format&fit=crop&q=80'
  ];

  const segments: SceneNarrationSegment[] = [];

  for (let i = 0; i < count; i++) {
    const start = parseFloat((i * segmentDuration).toFixed(2));
    const end = parseFloat(((i + 1) * segmentDuration).toFixed(2));
    const templateIndex = i % templates.actions.length;

    const action = templates.actions[templateIndex];
    const exclamation = templates.exclamations[templateIndex];
    const script = templates.scripts[templateIndex];

    segments.push({
      id: `narration-scene-${Date.now()}-${i}`,
      startTime: start,
      endTime: end,
      thumbnail: thumbnails[i % thumbnails.length],
      sceneTitle: `Cảnh ${i + 1} (${start.toFixed(1)}s - ${end.toFixed(1)}s)`,
      visualAction: action,
      exclamation,
      narrationScript: `${exclamation} ${script}`,
      detectedMood: moods[i % moods.length],
      voiceId: matchedVoice.id,
      audioDuration: parseFloat((end - start).toFixed(2))
    });
  }

  return segments;
}

/**
 * Play narration speech via Web Speech API or SAPI5
 */
export function playNarrationSpeech(
  text: string,
  language: NarrationLanguage,
  rate: number = 1.0,
  pitch: number = 1.0,
  onEnd?: () => void
): () => void {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return () => {};
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.pitch = pitch;

  const langCodeMap: Record<NarrationLanguage, string> = {
    vi: 'vi-VN',
    en: 'en-US',
    ja: 'ja-JP',
    ko: 'ko-KR',
    zh: 'zh-CN'
  };

  utterance.lang = langCodeMap[language] || 'vi-VN';

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
  };
}
