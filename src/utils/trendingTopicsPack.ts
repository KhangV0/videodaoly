import type {
  FreeScriptTopicMeta,
  FreeViralScriptEntry,
  ThemeComposerPool,
} from './freeScriptGenerator.ts';
import type { TopListScriptTemplate } from './topListScripts.ts';

export const EXTRA_TRENDING_TOPICS_META: FreeScriptTopicMeta[] = [
  {
    key: 'overthinking',
    label: 'Overthinking & 2 giờ sáng',
    query: 'câu nói suy nghĩ lúc 2 giờ sáng overthinking mất ngủ',
  },
  {
    key: 'introvert',
    label: 'Người hướng nội (Introvert)',
    query: 'tâm sự người hướng nội thích ở một mình',
  },
  {
    key: 'workplace',
    label: 'Công sở & Áp lực đi làm',
    query: 'áp lực công sở kiệt sức burnout đi làm',
  },
  {
    key: 'psychology',
    label: 'Tâm lý học & Đọc vị',
    query: 'mẹo tâm lý học đọc vị hành vi lòng người',
  },
  {
    key: 'friendship',
    label: 'Tình bạn & Trưởng thành',
    query: 'tình bạn trưởng thành ít bạn nhưng chất lượng',
  },
  {
    key: 'peer-pressure',
    label: 'Áp lực đồng trang lứa (Gen Z)',
    query: 'áp lực đồng trang lứa peer pressure tuổi 25',
  },
  {
    key: 'breakup',
    label: 'Sau chia tay & Hết thương',
    query: 'khoảnh khắc hết thương buông tay người yêu cũ',
  },
  {
    key: 'study',
    label: 'Học tập & Vượt trì hoãn',
    query: 'động lực học tập tập trung vượt qua trì hoãn',
  },
  {
    key: 'silent-pain',
    label: 'Suy · Cố tỏ ra ổn & Tổn thương',
    query: 'câu nói suy tâm trạng cố tỏ ra mạnh mẽ ổn',
  },
  {
    key: 'unrequited',
    label: 'Suy · Yêu đơn phương & Người đến sau',
    query: 'câu nói suy yêu đơn phương thương thầm',
  },
  {
    key: 'nostalgia',
    label: 'Suy · Hoài niệm & Người từng rất thân',
    query: 'câu nói suy hoài niệm kỷ niệm cũ người dưng',
  },
  {
    key: 'mood-storytelling',
    label: 'Suy · Kể chuyện tâm trạng (Mood)',
    query: 'kể chuyện tâm trạng đêm khuya mood storytelling suy',
  },
  {
    key: 'unfinished-love',
    label: 'Suy · Tình cảm dang dở',
    query: 'tình cảm dang dở đúng người sai thời điểm suy',
  },
  {
    key: 'quiet-letting-go',
    label: 'Suy · Buông bỏ trong lặng lẽ',
    query: 'buông bỏ trong lặng lẽ rời đi không ồn ào suy',
  },
  {
    key: 'time-nostalgia',
    label: 'Suy · Hoài niệm thời gian',
    query: 'hoài niệm thời gian trôi nhanh tuổi thơ kỷ niệm cũ',
  },
  {
    key: 'two-person-confession',
    label: 'Tâm sự 2 người: Anh & Em',
    query: 'tâm sự hai người anh và em tình yêu thấu hiểu gắn kết',
  },
  {
    key: 'stoicism',
    label: 'Global EN · Stoicism & Khắc kỷ',
    query: 'stoicism daily wisdom inner peace Marcus Aurelius mindset quotes',
  },
  {
    key: 'dark-psychology',
    label: 'Global EN · Dark Psychology & Tâm lý',
    query: 'dark psychology human behavior body language manipulation signs',
  },
  {
    key: 'late-night-pov',
    label: 'Global EN · 2 AM POV & Tâm sự khuya',
    query: '2 am thoughts late night pov healing quotes emotional reality',
  },
  {
    key: 'quiet-wealth',
    label: 'Global EN · Quiet Wealth & Habits',
    query: 'quiet wealth silent success discipline money habits mindset',
  },
  {
    key: 'unspoken-rules',
    label: 'Global EN · Unspoken Life Rules',
    query: 'unspoken rules of life hard truths growth wisdom quotes',
  },
];

export const EXTRA_FREE_VIRAL_SCRIPT_SETS: FreeViralScriptEntry[] = [
  {
    id: 'free-overthinking-2am',
    topicKey: 'overthinking',
    keywords: ['overthinking', '2 giờ sáng', 'mất ngủ', 'suy nghĩ', 'đêm khuya'],
    hook: '2 GIỜ SÁNG LÀ LÚC ĐẦU ÓC TỰ LÀM KHỔ CHÍNH MÌNH',
    author: '— Trạm Đêm Khuya',
    lines: [
      {
        vi: 'Ban ngày bạn có thể *cười nói* rất tự nhiên như chẳng có chuyện gì.',
        en: 'During the day you smile effortlessly as if nothing hurts.',
      },
      {
        vi: 'Nhưng cứ qua nửa đêm [ngừng 0.6s] hàng trăm câu hỏi *giá như* lại ùa về.',
        en: 'Yet past midnight, a hundred silent what-ifs rush back at once.',
      },
      {
        vi: 'Người *overthinking* luôn nhớ từng ánh mắt vô tình của người khác suốt nhiều ngày.',
        en: 'An overthinking mind replays a single passing glance for days.',
      },
      {
        vi: 'Bạn sợ làm người khác buồn [ngừng 0.5s] nên tự nhận hết *tổn thương* về mình.',
        en: 'Afraid of disappointing others, you quietly swallow every bruise yourself.',
      },
      {
        vi: 'Không phải bạn yếu đuối, chỉ là trái tim bạn đặt *cảm xúc* quá sâu.',
        en: 'You are not weak; your heart simply feels everything too deeply.',
      },
      {
        vi: 'Đa phần nỗi sợ trong đêm đều không bao giờ xảy ra ngoài *thực tế*.',
        en: 'Most midnight fears never even happen in the light of morning.',
      },
      {
        vi: 'Đặt điện thoại xuống, hít thở thật chậm, để đầu óc được *nghỉ ngơi* một chút.',
        en: 'Set your phone aside, breathe slowly, and let your mind rest.',
      },
      {
        vi: 'Sáng mai thức dậy, mọi chuyện rồi sẽ nhẹ hơn *đêm nay* rất nhiều.',
        en: 'By morning light, everything will feel lighter than tonight.',
      },
    ],
  },
  {
    id: 'free-introvert-quiet',
    topicKey: 'introvert',
    keywords: ['hướng nội', 'introvert', 'một mình', 'im lặng', 'đám đông'],
    hook: 'NGƯỜI HƯỚNG NỘI KHÔNG LẠNH LÙNG, CHỈ LÀ HỌ SỐNG SÂU SẮC',
    author: '— Góc Hướng Nội',
    lines: [
      {
        vi: 'Người *hướng nội* không ghét con người, họ chỉ nhanh cạn pin giữa chỗ ồn ào.',
        en: 'Introverts do not dislike people; noisy crowds simply drain their battery fast.',
      },
      {
        vi: 'Sau một buổi tụ tập đông vui, họ cần cả buổi tối *im lặng* để hồi phục.',
        en: 'After a loud gathering, they need a quiet evening alone to recharge.',
      },
      {
        vi: 'Họ ít nói trong đám đông [ngừng 0.5s] nhưng có thể tâm sự thâu đêm với *đúng người*.',
        en: 'Silent in a crowd, they still talk till dawn with the right soul.',
      },
      {
        vi: 'Đừng hiểu lầm sự *ít nói* của họ là kiêu ngạo hay khó gần.',
        en: 'Never mistake their quietness for coldness or pride.',
      },
      {
        vi: 'Thế giới nội tâm của người hướng nội phong phú hơn bạn *tưởng tượng* rất nhiều.',
        en: 'Their inner world holds far more color than words ever show.',
      },
      {
        vi: 'Họ quan sát tinh tế, nhớ lâu và *trân trọng* từng cử chỉ tử tế nhỏ nhất.',
        en: 'They observe closely and treasure every small act of kindness.',
      },
      {
        vi: 'Khi một người hướng nội chủ động mở lòng, nghĩa là bạn rất *đặc biệt*.',
        en: 'When an introvert opens their door to you, you truly matter.',
      },
      {
        vi: 'Hãy dịu dàng với những tâm hồn *trầm lặng* xung quanh mình nhé.',
        en: 'Be gentle with the quiet hearts walking beside you.',
      },
    ],
  },
  {
    id: 'free-workplace-burnout',
    topicKey: 'workplace',
    keywords: ['công sở', 'đi làm', 'burnout', 'đồng nghiệp', 'kiệt sức', 'lương'],
    hook: 'ĐI LÀM ĐỦ LÂU MỚI HIỂU: BÌNH AN QUAN TRỌNG HƠN MỌI DANH XƯNG',
    author: '— Nhật Ký Công Sở',
    lines: [
      {
        vi: 'Có những ngày tan làm ngồi trên xe rất lâu mà chẳng muốn *về nhà* ngay.',
        en: 'Some evenings after work, you sit in silence just catching your breath.',
      },
      {
        vi: 'Áp lực *KPI* và tin nhắn công việc lúc nửa đêm bào mòn dần niềm vui.',
        en: 'Endless targets and midnight work chats slowly wear down your joy.',
      },
      {
        vi: 'Chốn công sở [ngừng 0.5s] đừng nhầm lẫn đồng nghiệp thân thiện với *bạn thân*.',
        en: 'At work, never confuse friendly coworkers with lifelong confidants.',
      },
      {
        vi: 'Đừng đem hết *sức khỏe* đi đánh đổi lấy lời khen ngợi nhất thời của sếp.',
        en: 'Never trade away your health for temporary praise at the office.',
      },
      {
        vi: 'Bạn có thể thay thế ở công ty bất cứ lúc nào, nhưng ở nhà bạn là *duy nhất*.',
        en: 'A company can replace your seat tomorrow, yet home cannot replace you.',
      },
      {
        vi: 'Hãy làm việc *chuyên nghiệp* trong giờ hành chính, và giữ ranh giới khi hết giờ.',
        en: 'Work with integrity on the clock, and guard your rest off the clock.',
      },
      {
        vi: 'Tích lũy năng lực và tiền dự phòng để luôn có quyền *chọn lựa* nơi xứng đáng.',
        en: 'Build real skills and savings so you never feel trapped in one desk.',
      },
      {
        vi: 'Công việc chỉ là phương tiện nuôi sống ước mơ, đừng để nó *nuốt chửng* cuộc đời bạn.',
        en: 'A job funds your life—never let it swallow your whole life.',
      },
    ],
  },
  {
    id: 'free-psychology-read',
    topicKey: 'psychology',
    keywords: ['tâm lý', 'đọc vị', 'hành vi', 'ánh mắt', 'giao tiếp', 'thấu hiểu'],
    hook: 'HIỂU TÂM LÝ HỌC ĐỂ ĐỌC VỊ LÒNG NGƯỜI KHÔNG CẦN ĐOÁN MÒ',
    author: '— Tâm Lý Ứng Dụng',
    lines: [
      {
        vi: 'Người càng hay *khoa trương* điều gì, bên trong lại càng thiếu thốn điều đó.',
        en: 'Whatever someone boasts about loudest is often what they lack deepest.',
      },
      {
        vi: 'Muốn biết một người có thật lòng không [ngừng 0.5s] hãy nhìn cách họ đối xử lúc *bất lợi*.',
        en: 'To see true character, watch how people behave when nothing benefits them.',
      },
      {
        vi: 'Khi ai đó đột ngột *nói nhanh* và né tránh ánh mắt, họ đang giấu điều bất an.',
        en: 'Sudden rushed speech and darting eyes often hide quiet discomfort.',
      },
      {
        vi: 'Người biết lắng nghe không ngắt lời thường sở hữu *trí tuệ cảm xúc* rất cao.',
        en: 'Those who listen without interrupting carry rare emotional maturity.',
      },
      {
        vi: 'Lời nói đùa lặp đi lặp lại nhiều lần thực chất mang theo một nửa *sự thật*.',
        en: 'A joke repeated too often usually hides half a serious truth.',
      },
      {
        vi: 'Cách một người nói về *người vắng mặt* chính là cách họ sẽ nói về bạn sau lưng.',
        en: 'How someone speaks of absent people predicts how they speak of you.',
      },
      {
        vi: 'Đọc vị người khác không phải để tính toán, mà để *bảo vệ* sự bình yên của mình.',
        en: 'Reading behavior is not for manipulation, but to protect your peace.',
      },
      {
        vi: 'Tỉnh táo quan sát bằng *con mắt*, và đối đãi bằng trái tim ấm áp.',
        en: 'Observe sharply with clear eyes while keeping a warm, steady heart.',
      },
    ],
  },
  {
    id: 'free-friendship-mature',
    topicKey: 'friendship',
    keywords: ['tình bạn', 'bạn bè', 'trưởng thành', 'xa cách', 'chân thành'],
    hook: 'TRƯỞNG THÀNH LÀ NHẬN RA TÌNH BẠN CŨNG CẦN CHỌN LỌC',
    author: '— Góc Tình Bạn',
    lines: [
      {
        vi: 'Hồi trẻ thích tụ tập càng đông càng vui, lớn lên chỉ mong có vài người *hiểu mình*.',
        en: 'Younger days chased big crowds; maturity cherishes two friends who truly listen.',
      },
      {
        vi: 'Có những người từng ngày nào cũng nhắn tin, rồi bỗng dưng trở thành *người lạ*.',
        en: 'Some people went from daily messages to silent strangers overnight.',
      },
      {
        vi: 'Không hẳn vì cãi vã [ngừng 0.5s] mà vì *tần số* cuộc sống không còn đi chung nữa.',
        en: 'Not every distance begins with anger; sometimes paths simply drift apart.',
      },
      {
        vi: 'Bạn thật sự không ganh tị khi bạn *tiến bộ*, và không biến mất lúc bạn khó khăn.',
        en: 'True friends never envy your rise nor vanish during your storm.',
      },
      {
        vi: 'Đừng cố giữ những mối quan hệ bạn bè chỉ gọi tên khi cần *nhờ vả*.',
        en: 'Stop clinging to friendships that only knock when they need favors.',
      },
      {
        vi: 'Tình bạn đẹp nhất là dù nửa năm không gặp, ngồi xuống vẫn *cười* như hôm qua.',
        en: 'Real friendship picks up effortlessly even after months of silence.',
      },
      {
        vi: 'Ít bạn đi một chút không phải cô đơn, mà là bạn đang *nâng chuẩn* sống của mình.',
        en: 'A smaller circle is not loneliness—it is healthier discernment.',
      },
      {
        vi: 'Trân trọng những người bạn vẫn ở lại khi bạn không còn *hào nhoáng* nhất.',
        en: 'Treasure the friends who stay when you have nothing fancy to offer.',
      },
    ],
  },
  {
    id: 'free-peer-pressure-genz',
    topicKey: 'peer-pressure',
    keywords: ['đồng trang lứa', 'peer pressure', 'tuổi 25', 'so sánh', 'gen z'],
    hook: 'BẠN KHÔNG CHẬM HƠN AI, CHỈ LÀ ĐANG ĐI TRÊN MÚI GIỜ CỦA RIÊNG MÌNH',
    author: '— Tuổi 20+ Suy Ngẫm',
    lines: [
      {
        vi: 'Mở mạng xã hội thấy bạn bè đồng trang lứa mua xe, mua nhà mà lòng *chênh vênh*.',
        en: 'Scrolling past peers buying homes and cars leaves your chest quietly heavy.',
      },
      {
        vi: 'Áp lực đồng trang lứa khiến tuổi hai mươi mệt mỏi vì chạy theo *thước đo* người khác.',
        en: 'Peer pressure exhausts your twenties by forcing you into someone else’s race.',
      },
      {
        vi: 'Ai cũng chỉ đăng phần *rực rỡ* nhất lên mạng [ngừng 0.5s] chẳng ai khoe những đêm bật khóc.',
        en: 'People post their brightest highlights, never the nights spent crying alone.',
      },
      {
        vi: 'Mỗi người xuất phát từ một *nền tảng* khác nhau, sao có thể bắt nở hoa cùng một ngày.',
        en: 'Different roots bloom in different seasons—stop rushing your spring.',
      },
      {
        vi: 'Đi chậm mà vững vàng còn hơn chạy thật nhanh rồi *kiệt sức* giữa chừng.',
        en: 'Moving slowly on steady feet beats burning out trying to look fast.',
      },
      {
        vi: 'Hôm nay bạn chỉ cần giỏi hơn *chính mình* của tháng trước là đã rất đáng tự hào.',
        en: 'Outgrowing who you were last month is already quiet victory.',
      },
      {
        vi: 'Tắt bớt tiếng ồn so sánh, quay về chăm chút từng *kỹ năng* nhỏ mỗi ngày.',
        en: 'Mute the noise of comparison and water your own craft daily.',
      },
      {
        vi: 'Rồi mùa hoa của riêng bạn sẽ nở rộ đúng lúc *xứng đáng* nhất.',
        en: 'Your own season will bloom brightly right on time.',
      },
    ],
  },
  {
    id: 'free-breakup-after',
    topicKey: 'breakup',
    keywords: ['chia tay', 'hết thương', 'người cũ', 'buông tay', 'tổn thương'],
    hook: 'KHOẢNH KHẮC NHẬN RA MÌNH ĐÃ THỰC SỰ HẾT THƯƠNG MỘT NGƯỜI',
    author: '— Góc Hậu Chia Tay',
    lines: [
      {
        vi: 'Hết thương không phải là gào khóc trách móc, mà là nhìn thấy họ lòng bỗng *phẳng lặng*.',
        en: 'Falling out of love is not screaming—it is feeling stillness when you see them.',
      },
      {
        vi: 'Ngày trước một câu nói vô tình cũng làm bạn *mất ngủ* cả đêm dài.',
        en: 'Once, one careless remark of theirs kept you awake till dawn.',
      },
      {
        vi: 'Còn bây giờ [ngừng 0.6s] họ đi đâu hay bên ai cũng chẳng còn làm bạn *bận tâm* nữa.',
        en: 'Now, wherever they go or whomever they choose barely touches your calm.',
      },
      {
        vi: 'Không phải bạn hết tình nghĩa, mà là bạn đã *thất vọng* đủ nhiều để tự rời đi.',
        en: 'You did not stop caring carelessly; disappointment taught your heart to leave.',
      },
      {
        vi: 'Người yêu cũ là bài học đắt giá nhất dạy bạn biết *yêu thương* bản thân đúng cách.',
        en: 'Past heartbreak becomes the sternest teacher of self-respect.',
      },
      {
        vi: 'Đừng nhắn tin hỏi thăm lúc yếu lòng, vì câu trả lời cũ sẽ lại làm *đau* vết sẹo mới.',
        en: 'Never text back out of loneliness and reopen wounds you fought to heal.',
      },
      {
        vi: 'Gấp lại trang sách cũ thật gọn gàng, dù từng có những dòng viết rất *đẹp*.',
        en: 'Close the old chapter cleanly, honoring even the pages that once shone.',
      },
      {
        vi: 'Rồi sẽ có một người đến khiến bạn hiểu vì sao người trước phải *rời đi*.',
        en: 'One day someone new will make you understand why the old story ended.',
      },
    ],
  },
  {
    id: 'free-study-focus',
    topicKey: 'study',
    keywords: ['học tập', 'trì hoãn', 'tập trung', 'thi cử', 'cố gắng', 'tự học'],
    hook: 'BỎ ĐIỆN THOẠI XUỐNG 60 PHÚT, TƯƠNG LAI CỦA BẠN SẼ BIẾT ƠN BẠN',
    author: '— Góc Tự Học',
    lines: [
      {
        vi: 'Thứ giết chết ước mơ không phải bài thi khó, mà là thói quen *trì hoãn* mỗi tối.',
        en: 'What steals dreams is rarely hard exams, but tonight’s endless procrastination.',
      },
      {
        vi: 'Bạn lướt điện thoại ba tiếng thấy chớp mắt, nhưng ngồi vào bàn *mười phút* đã nản.',
        en: 'Three hours of scrolling vanish fast, yet ten minutes of study feel endless.',
      },
      {
        vi: 'Cảm giác *tội lỗi* lúc nửa đêm vì chưa học gì nặng nề hơn mệt mỏi rất nhiều.',
        en: 'Midnight guilt for doing nothing weighs far heavier than honest effort.',
      },
      {
        vi: 'Đừng đợi đến khi có *hứng thú* mới mở sách [ngừng 0.5s] cứ ngồi xuống làm năm phút trước.',
        en: 'Stop waiting for motivation—sit down and begin for five honest minutes.',
      },
      {
        vi: 'Đặt điện thoại sang phòng khác, bạn sẽ bất ngờ với sức *tập trung* của chính mình.',
        en: 'Leave your phone in another room and watch your focus return.',
      },
      {
        vi: 'Mỗi trang sách hôm nay là viên gạch xây nên *tự do* của bạn năm năm tới.',
        en: 'Every page studied today lays one brick toward tomorrow’s freedom.',
      },
      {
        vi: 'Đừng sợ điểm số thấp lúc bắt đầu, điều đáng sợ nhất là *bỏ cuộc* giữa chừng.',
        en: 'Do not fear low scores at first; only quitting midway guarantees defeat.',
      },
      {
        vi: 'Cố thêm một chút nữa thôi, cánh cửa bạn mơ ước đang ở rất *gần* rồi.',
        en: 'Push through one more chapter—the door you dream of stands near.',
      },
    ],
  },
  {
    id: 'free-suy-silent-pain',
    topicKey: 'silent-pain',
    keywords: ['suy', 'cố tỏ ra ổn', 'mạnh mẽ', 'nước mắt', 'tổn thương', 'mệt mỏi'],
    hook: 'BÊN NGOÀI CƯỜI NÓI BÌNH THƯỜNG, NHƯNG BÊN TRONG ĐÃ MỆT NHOÀI',
    author: '— Góc Tâm Trạng Suy',
    lines: [
      {
        vi: 'Có những ngày người ta hỏi có ổn không, bạn chỉ biết *mỉm cười* gật đầu cho qua.',
        en: 'Some days when people ask if you are okay, you only nod with a practiced smile.',
      },
      {
        vi: 'Không phải không muốn kể [ngừng 0.6s] mà là kể ra cũng chẳng ai thật sự *hiểu* nổi.',
        en: 'It is not that you have nothing to say, only that few truly understand.',
      },
      {
        vi: 'Tổn thương lớn nhất không làm bạn gào khóc, mà khiến bạn trở nên *im lặng*.',
        en: 'The deepest hurt does not make you scream; it teaches you to go quiet.',
      },
      {
        vi: 'Bạn gồng mình làm chỗ dựa cho bao người, đến lúc gục xuống lại chẳng có *vai* nào.',
        en: 'You stay strong for everyone else, yet find no shoulder when you crumble.',
      },
      {
        vi: 'Đeo tai nghe lên giữa đêm mưa, chỉ có âm nhạc mới chạm tới *vết xước* trong lòng.',
        en: 'Headphones on through midnight rain, only music reaches the quiet bruises inside.',
      },
      {
        vi: 'Cố tỏ ra ổn lâu ngày thành thói quen, đến nỗi quên mất cách *yếu đuối* trước ai.',
        en: 'Pretending to be fine becomes such a habit you forget how to lean on anyone.',
      },
      {
        vi: 'Nếu hôm nay mệt quá rồi [ngừng 0.6s] cứ cho phép bản thân *khóc* một trận thật nhẹ lòng.',
        en: 'If today feels too heavy, allow yourself one quiet cry without guilt.',
      },
      {
        vi: 'Ôm lấy chính mình thật chặt nhé, rồi ngày mai mình lại *từ từ* bước tiếp.',
        en: 'Hold yourself gently tonight; tomorrow you can take one small step again.',
      },
    ],
  },
  {
    id: 'free-suy-unrequited',
    topicKey: 'unrequited',
    keywords: ['suy', 'đơn phương', 'thương thầm', 'người đến sau', 'tin nhắn', 'lỡ'],
    hook: 'ĐAU NHẤT LÀ THƯƠNG MỘT NGƯỜI KHÔNG BAO GIỜ THUỘC VỀ MÌNH',
    author: '— Trạm Suy Đơn Phương',
    lines: [
      {
        vi: 'Mình đứng rất gần thế giới của người ấy, nhưng lại chẳng có *tư cách* gì để ghen.',
        en: 'Standing so close to their world, yet holding no right to feel jealous.',
      },
      {
        vi: 'Một dòng tin nhắn trả lời muộn cũng đủ làm bạn *buồn* suốt cả buổi chiều.',
        en: 'A single late reply can quietly darken your entire afternoon.',
      },
      {
        vi: 'Mỗi lần họ kể chuyện người thương [ngừng 0.6s] bạn vẫn phải *cười* lắng nghe thật dịu dàng.',
        en: 'Whenever they talk about someone else, you still listen with a gentle smile.',
      },
      {
        vi: 'Bạn nhớ từng thói quen nhỏ của họ, còn họ chỉ xem bạn là *phương án* lúc cô đơn.',
        en: 'You memorize every habit of theirs while remaining only backup company.',
      },
      {
        vi: 'Chờ mãi một câu hồi đáp trong vô vọng, hóa ra sự *im lặng* đã là câu trả lời.',
        en: 'Waiting endlessly for a sign, until silence finally speaks the truth.',
      },
      {
        vi: 'Thương một người không thương mình chẳng khác nào chờ *tuyết rơi* giữa mùa hạ.',
        en: 'Loving someone who looks elsewhere feels like waiting for snow in July.',
      },
      {
        vi: 'Đến lúc đủ đau rồi, trái tim sẽ tự biết cách *rút lui* trong im lặng.',
        en: 'Once it aches enough, even the most loyal heart learns to step back.',
      },
      {
        vi: 'Hãy đem sự dịu dàng ấy trả lại cho *chính mình*, bạn xứng đáng được yêu trọn vẹn.',
        en: 'Return that tenderness to yourself; you deserve to be chosen wholeheartedly.',
      },
    ],
  },
  {
    id: 'free-suy-nostalgia',
    topicKey: 'nostalgia',
    keywords: ['suy', 'hoài niệm', 'ngày xưa', 'người dưng', 'kỷ niệm', 'mùa mưa'],
    hook: 'BUỒN NHẤT LÀ NHỮNG NGƯỜI TỪNG RẤT THÂN NAY HÓA NGƯỜI DƯNG',
    author: '— Mùa Ký Ức',
    lines: [
      {
        vi: 'Chẳng ai ngờ đoạn tin nhắn dài nhất ngày xưa nay lại dừng ở chữ *đã xem*.',
        en: 'Nobody imagined yesterday’s longest chats would end in silence.',
      },
      {
        vi: 'Có những con đường quen đi qua bất chợt thấy *tim* mình chùng xuống một nhịp.',
        en: 'Walking past familiar streets still makes your chest skip a quiet beat.',
      },
      {
        vi: 'Ảnh cũ vẫn còn trong máy [ngừng 0.6s] chỉ là hai nhân vật trong ảnh chẳng còn *liên lạc*.',
        en: 'Old photos still sleep in your phone long after the people drifted apart.',
      },
      {
        vi: 'Thứ làm ta nhớ mãi không phải một người, mà là phiên bản *vô tư* của mình năm ấy.',
        en: 'What we miss most is not always one person, but who we were back then.',
      },
      {
        vi: 'Trưởng thành trả cho ta sự điềm tĩnh, nhưng lại lấy đi những ngày *cười* chẳng cần lý do.',
        en: 'Growing up hands us poise while quietly taking our carefree laughter.',
      },
      {
        vi: 'Gặp lại nhau giữa phố đông, chỉ dám gật đầu chào như *hai người lạ* từng quen.',
        en: 'Passing in a crowded street, you nod politely like strangers sharing memories.',
      },
      {
        vi: 'Kỷ niệm đẹp xin giữ lại ở một góc thật *êm* trong ngăn kéo quá khứ.',
        en: 'Fold sweet memories into a quiet corner of yesterday’s drawer.',
      },
      {
        vi: 'Cảm ơn vì đã từng đi cùng nhau một đoạn *thanh xuân* rực rỡ đến thế.',
        en: 'Thank you for walking beside me through one unforgettable season.',
      },
    ],
  },
  {
    id: 'free-mood-storytelling-night',
    topicKey: 'mood-storytelling',
    keywords: ['kể chuyện', 'tâm trạng', 'mood', 'storytelling', 'đêm mưa', 'radio'],
    hook: 'CHUYỆN ĐÊM MUỘN: NGỒI TRÊN CHUYẾN XE BUÝT CUỐI CÙNG VỀ NHÀ',
    author: '— Radio Tâm Trạng',
    lines: [
      {
        vi: 'Chín giờ tối, cơn mưa phùn lất phất ngoài ô kính làm ánh đèn đường *nhòe* đi.',
        en: 'At nine in the evening, soft drizzle blurs streetlamps across the bus window.',
      },
      {
        vi: 'Trên chuyến xe buýt cuối ngày chỉ còn vài người lạ đang *ngủ gật* sau giờ làm.',
        en: 'On the final night bus, a few tired strangers doze quietly after work.',
      },
      {
        vi: 'Ai cũng đeo tai nghe [ngừng 0.6s] mang theo một câu chuyện chẳng biết *kể* cùng ai.',
        en: 'Everyone wears headphones, guarding an untold story behind quiet eyes.',
      },
      {
        vi: 'Bên cạnh là người trẻ vừa nhận lương vẫn kịp gọi về hỏi thăm *bữa cơm* của mẹ.',
        en: 'Beside you, a tired worker still phones home to ask if mom has eaten.',
      },
      {
        vi: 'Hóa ra giữa thành phố rộng lớn này, ai cũng đang gồng mình vì một điều *quý giá*.',
        en: 'Inside this vast city, everyone quietly fights for someone dear.',
      },
      {
        vi: 'Đèn xanh rồi đèn đỏ, dòng người hối hả đi qua nhau không kịp nhớ *gương mặt*.',
        en: 'Traffic lights shift while hurried faces pass without ever learning names.',
      },
      {
        vi: 'Về đến ngõ nhỏ thấy ánh đèn hiên nhà còn sáng, lòng bỗng thấy *ấm* lạ thường.',
        en: 'Reaching your quiet alley porch light softens every ache from today.',
      },
      {
        vi: 'Đêm nay ngủ thật ngon nhé, ngày mai mặt trời vẫn mọc dịu dàng *như cũ*.',
        en: 'Sleep peacefully tonight; tomorrow’s sun still rises gently just the same.',
      },
    ],
  },
  {
    id: 'free-unfinished-love-story',
    topicKey: 'unfinished-love',
    keywords: ['dang dở', 'tình cảm', 'lỡ hẹn', 'sai thời điểm', 'suy'],
    hook: 'CHÚNG TA ĐÃ TỪNG HỨA RẤT NHIỀU, CHỈ TIẾC LÀ DỪNG LẠI QUÁ SỚM',
    author: '— Góc Dang Dở',
    lines: [
      {
        vi: 'Có những đoạn tình cảm chẳng có lỗi lầm nào lớn, chỉ là *dang dở* giữa chừng.',
        en: 'Some love stories break with no grand betrayal—they simply stay unfinished.',
      },
      {
        vi: 'Hai người từng cùng ngồi chọn tên quán cà phê cho tương lai [ngừng 0.6s] rồi chẳng bao giờ *tới*.',
        en: 'Two hearts once planned future cafés together yet never walked through those doors.',
      },
      {
        vi: 'Gặp nhau vào năm tháng chênh vênh nhất, thương nhau thật đấy nhưng lại *thiếu* bình tĩnh.',
        en: 'Meeting in restless years, we cared deeply yet lacked steady calm.',
      },
      {
        vi: 'Lời xin lỗi nói ra quá muộn, còn cái ôm cuối cùng thì lại *vội vàng*.',
        en: 'Apologies arrived too late while our final embrace ended far too fast.',
      },
      {
        vi: 'Chính vì chưa từng đi hết con đường cùng nhau nên ký ức mới *day dứt* mãi.',
        en: 'Unfinished chapters linger loudest precisely because we never saw their ending.',
      },
      {
        vi: 'Đôi lúc đi ngang thành phố cũ vẫn tự hỏi nếu hôm ấy *kiên nhẫn* hơn thì sao.',
        en: 'Passing old streets still whispers what might have bloomed with patience.',
      },
      {
        vi: 'Nhưng cuộc đời không có chữ nếu, có những cái nắm tay sinh ra để *học* cách trân trọng.',
        en: 'Yet life holds no rewind button; some hands teach us how to cherish later.',
      },
      {
        vi: 'Xin gửi lại đoạn dang dở ấy cho gió mùa cũ, để lòng còn *nhẹ* bước tiếp.',
        en: 'Leave those half-written pages with yesterday’s wind so you can walk lighter.',
      },
    ],
  },
  {
    id: 'free-quiet-letting-go',
    topicKey: 'quiet-letting-go',
    keywords: ['buông bỏ', 'lặng lẽ', 'im lặng', 'rời đi', 'suy'],
    hook: 'BUÔNG BỎ ĐAU NHẤT LÀ KHÔNG CHẶN SỐ, KHÔNG CÃI VÃ, CHỈ LẶNG LẼ RỜI ĐI',
    author: '— Lặng Lẽ Buông Tay',
    lines: [
      {
        vi: 'Khi còn thương, người ta sẵn sàng cãi nhau cả đêm chỉ để tìm lại *chút ấm áp*.',
        en: 'While love still fights, people argue till dawn begging to be understood.',
      },
      {
        vi: 'Nhưng khi đã mệt đến tận cùng [ngừng 0.6s] người ta chọn *rời đi* trong im lặng.',
        en: 'Yet once exhaustion reaches bone-deep, a heart walks out without a sound.',
      },
      {
        vi: 'Không cần xóa kết bạn, không cần trách móc nặng lời, chỉ là *thôi* không nhắn nữa.',
        en: 'No blocking, no bitter speeches—simply stopping the habit of reaching out.',
      },
      {
        vi: 'Bạn từng cố gắng níu giữ bằng tất cả chân thành, nhưng một bàn tay chẳng thể *vỗ* thành tiếng.',
        en: 'You held on with all your heart, until learning one hand cannot clap alone.',
      },
      {
        vi: 'Khoảnh khắc quyết định buông xuống, không phải hết thương mà là tự *thương* lấy mình.',
        en: 'Quietly letting go means choosing self-kindness over endless waiting.',
      },
      {
        vi: 'Đóng cửa lại nhẹ nhàng để giữ trọn vẹn chút *tôn nghiêm* cuối cùng của đôi bên.',
        en: 'Close the door softly to preserve the last dignity for both hearts.',
      },
      {
        vi: 'Thế giới của người ấy vẫn ồn ào tiếp tục, chỉ là từ nay *vắng* đi một người lo lắng.',
        en: 'Their world keeps spinning loud, only minus one soul worrying quietly.',
      },
      {
        vi: 'Buông bỏ trong lặng lẽ là cách kết thúc *dịu dàng* nhất cho trái tim đã mỏi.',
        en: 'Silent release remains the kindest ending for an exhausted heart.',
      },
    ],
  },
  {
    id: 'free-time-nostalgia',
    topicKey: 'time-nostalgia',
    keywords: ['thời gian', 'hoài niệm', 'tuổi thơ', 'năm tháng', 'trôi nhanh', 'suy'],
    hook: 'THỜI GIAN TRÔI NHANH ĐẾN MỨC CHƯA KỊP GIÀU ĐÃ THẤY TÓC CHA MẸ BẠC',
    author: '— Dòng Chảy Thời Gian',
    lines: [
      {
        vi: 'Ngày bé cứ mong mau lớn thật nhanh để được tự do đi khắp *chân trời*.',
        en: 'As children we begged years to hurry so we could finally roam free.',
      },
      {
        vi: 'Nào ngờ trưởng thành rồi mới nhận ra hai chữ *ngày xưa* đắt giá đến nhường nào.',
        en: 'Growing up reveals how priceless those careless afternoons once were.',
      },
      {
        vi: 'Mới đó mà mùa hè năm nào còn ngồi trước hiên hóng gió [ngừng 0.6s] nay đã *mười năm* trôi qua.',
        en: 'Those slow childhood summers on the front porch suddenly lie ten years behind.',
      },
      {
        vi: 'Quay đầu nhìn lại, dáng cha còng xuống còn nếp nhăn nơi *khóe mắt* mẹ sâu thêm.',
        en: 'Turning back, you notice silver in your father’s hair and lines beside mom’s eyes.',
      },
      {
        vi: 'Chiếc bàn học cũ, tiếng trống trường tan học nay chỉ còn nằm trong *ký ức*.',
        en: 'Wooden desks and afternoon school bells now live only inside quiet memory.',
      },
      {
        vi: 'Thời gian không chờ đợi một ai, nó âm thầm lấy đi sự *vô tư* của cả một thế hệ.',
        en: 'Time waits for nobody, gently carrying away an entire generation’s innocence.',
      },
      {
        vi: 'Thứ duy nhất ta làm được là sống thật *trọn vẹn* từng buổi chiều còn có nhau.',
        en: 'All we can do is hold onto ordinary afternoons while loved ones remain near.',
      },
      {
        vi: 'Hãy ôm lấy hiện tại hôm nay, trước khi nó lại trở thành *hoài niệm* của ngày mai.',
        en: 'Embrace today tenderly before it quietly turns into tomorrow’s nostalgia.',
      },
    ],
  },
  {
    id: 'free-two-person-anh-em-bond',
    topicKey: 'two-person-confession',
    keywords: ['anh và em', 'tâm sự', 'gắn kết', 'lắng nghe', 'bình yên'],
    hook: 'BÌNH YÊN NHẤT LÀ KHI ANH VÀ EM CÙNG CHUNG MỘT NHỊP THỞ',
    author: '— Tâm Sự 2 Người: Anh & Em',
    lines: [
      {
        vi: 'Em à, giữa thế giới ồn ào ngoài kia [ngừng 0.5s] anh chỉ mong cuối ngày vẫn được ngồi nghe em *kể chuyện*.',
        en: 'My love, after loud days outside, I only wish to sit and hear your quiet *stories*.',
      },
      {
        vi: 'Anh à, em chẳng cần lời hứa xa xôi, chỉ cần mỗi lần quay đầu đều thấy ánh mắt anh *chờ đợi*.',
        en: 'I never needed grand promises—only your steady eyes waiting whenever I *turn* around.',
      },
      {
        vi: 'Những lúc em mệt nhoài chẳng muốn nói gì, bờ vai anh vẫn luôn ở đây làm nơi em *tựa vào*.',
        en: 'Whenever exhaustion leaves you silent, my shoulder stays right here for you to *lean* on.',
      },
      {
        vi: 'Những ngày anh chênh vênh trước áp lực cuộc đời, bàn tay em lại khẽ siết chặt giữ anh *vững vàng*.',
        en: 'On heavy days when doubt shakes me, your warm hand quietly keeps me *steady*.',
      },
      {
        vi: 'Có khi anh vụng về chẳng nói hết lòng mình, nhưng từng điều nhỏ nhất vì em anh đều *nhớ* kỹ.',
        en: 'I may stumble with spoken words, yet I remember every small thing that makes you *smile*.',
      },
      {
        vi: 'Có lúc em hơi giận dỗi vu vơ, thật ra chỉ muốn được anh *dỗ dành* và hiểu cho lòng em thôi.',
        en: 'Sometimes my quiet sulking simply hopes you step closer and *understand* my heart.',
      },
      {
        vi: 'Hạnh phúc của anh và em không cần ai chứng minh [ngừng 0.6s] chỉ cần hai trái tim biết *lắng nghe* nhau.',
        en: 'Our happiness needs zero applause outside—only two hearts choosing to *listen* well.',
      },
      {
        vi: 'Đi qua bao mùa nắng mưa đổi thay, điều quý nhất vẫn là anh còn thương em và em vẫn *ở lại*.',
        en: 'Through shifting seasons, what matters most is staying tender and choosing *each other* still.',
      },
    ],
  },
  {
    id: 'free-two-person-anh-di-phia-sau',
    topicKey: 'two-person-confession',
    keywords: ['anh mệt rồi', 'đi phía sau', 'em à', 'tâm sự', 'hai người'],
    hook: 'EM À, ANH MỆT RỒI, VÌ ANH MÃI LÀ NGƯỜI LUÔN ĐI PHÍA SAU EM',
    author: '— Tâm Sự 2 Người: Anh & Em',
    lines: [
      {
        vi: 'Em à, anh *mệt* rồi, vì anh mãi là người luôn đi phía sau em giữa những ngày chẳng nói thành lời.',
        en: 'Honestly, I am *exhausted* from always walking quietly one step behind you.',
      },
      {
        vi: 'Anh à, có những nỗi buồn em giấu sau nụ cười [ngừng 0.5s] chỉ sợ nói ra lại làm anh thêm *lo lắng*.',
        en: 'There were sorrows I hid behind smiles out of fear of adding *weight* to your shoulders.',
      },
      {
        vi: 'Anh từng chạy theo nhịp bước của em rất lâu, đến mức quên mất trái tim mình cũng biết *mỏi*.',
        en: 'I chased your pace for so long that I forgot my own heart could grow *weary*.',
      },
      {
        vi: 'Em từng im lặng đợi anh hỏi một câu thật lòng, còn anh lại tưởng sự *lặng im* của em là bình yên.',
        en: 'I waited quietly for one honest question, while you mistook my silence for *calm*.',
      },
      {
        vi: 'Hóa ra khoảng cách xa nhất không phải địa lý, mà là anh và em đứng cạnh nhau nhưng *ngại* mở lòng.',
        en: 'The widest distance is standing right beside each other yet being afraid to *open* up.',
      },
      {
        vi: 'Nếu còn thương nhau đủ nhiều, xin đừng để anh phải *đoán* tâm tư của em qua màn hình lạnh.',
        en: 'If love still breathes here, stop making me guess your heart through cold *screens*.',
      },
      {
        vi: 'Còn nếu em muốn dựa vào một vòng tay đủ ấm, anh vẫn luôn sẵn sàng *bước lên* đi cùng em.',
        en: 'Whenever you need steady warmth, I am ready to step forward and *walk* beside you.',
      },
      {
        vi: 'Chỉ mong sau tất cả hiểu lầm, anh và em vẫn kịp *nắm tay* nhau đi hết đoạn đường dài.',
        en: 'After every silent storm, may we still hold hands and finish this long *road* together.',
      },
    ],
  },
  {
    id: 'free-stoicism-unshakable',
    topicKey: 'stoicism',
    keywords: ['stoicism', 'khắc kỷ', 'bình tâm', 'kiểm soát', 'nội lực'],
    hook: 'NGƯỜI BÌNH TĨNH NHẤT TRONG PHÒNG LUÔN LÀ NGƯỜI MẠNH MẼ NHẤT',
    author: '— Daily Stoic',
    lines: [
      {
        vi: 'Nỗi khổ phần lớn đến từ việc cố *kiểm soát* những điều vốn nằm ngoài tầm tay.',
        en: 'Most suffering begins the moment you try to *control* what was never yours to hold.',
      },
      {
        vi: 'Người khiến bạn nổi giận [pause 0.5s] thực chất đang nắm giữ *quyền lực* trên tâm trí bạn.',
        en: 'Anyone who can easily *anger* you quietly becomes your temporary master.',
      },
      {
        vi: 'Triết lý khắc kỷ không dạy bạn vô cảm, mà dạy bạn *vững vàng* giữa giông bão.',
        en: 'Stoicism never teaches numbness; it teaches staying *unshaken* inside any storm.',
      },
      {
        vi: 'Hãy phân biệt rõ điều mình có thể *thay đổi* và điều cần bình thản chấp nhận.',
        en: 'Separate cleanly what you can *shape* today from what you must calmly release.',
      },
      {
        vi: 'Phản ứng chậm lại ba giây [pause 0.5s] đủ cứu bạn khỏi hàng chục hối tiếc về sau.',
        en: 'Three quiet seconds before reacting will spare you years of *regret*.',
      },
      {
        vi: 'Đừng phí sinh lực tranh cãi với người chỉ muốn *thắng*, không muốn hiểu.',
        en: 'Never spend your peace debating someone committed to *misunderstanding* you.',
      },
      {
        vi: 'Sự *tĩnh lặng* nội tâm là thứ áo giáp không lời thị phi nào xuyên qua được.',
        en: 'Inner *stillness* is the one armor no outside noise can ever pierce.',
      },
      {
        vi: 'Làm chủ phản ứng của chính mình, và cả thế giới không thể *đánh gục* bạn.',
        en: 'Master your own reaction, and nothing outside can truly *defeat* you.',
      },
    ],
  },
  {
    id: 'free-dark-psychology-patterns',
    topicKey: 'dark-psychology',
    keywords: ['dark psychology', 'tâm lý học', 'đọc vị', 'im lặng', 'hành vi'],
    hook: 'NHÌN CÁCH HỌ HÀNH XỬ KHI NGHĨ KHÔNG AI ĐỂ Ý',
    author: '— Human Nature',
    lines: [
      {
        vi: 'Lời nói dễ dàng được *trau chuốt*, chỉ có thói quen lặp lại mới phơi bày bản chất.',
        en: 'Words are easily *rehearsed*; only repeated patterns reveal someone’s real nature.',
      },
      {
        vi: 'Khi một người luôn khen quá đà ngay lần đầu gặp, hãy *quan sát* mục đích phía sau.',
        en: 'When someone floods you with instant *flattery*, watch calmly what they want next.',
      },
      {
        vi: 'Im lặng trong cuộc trò chuyện [pause 0.5s] là cách nhanh nhất khiến người khác *tự nói thật*.',
        en: 'Holding calm *silence* mid-conversation makes people reveal far more than questions.',
      },
      {
        vi: 'Người hay kể bí mật của người khác cho bạn nghe cũng sẽ *kể chuyện* của bạn cho người khác.',
        en: 'Whoever gossips freely *to* you will eventually gossip freely *about* you.',
      },
      {
        vi: 'Đừng nhìn cách họ đối xử lúc bạn đang *tỏa sáng*, hãy nhìn lúc bạn gặp biến cố.',
        en: 'Watch less how people treat you when winning, and more when you *struggle*.',
      },
      {
        vi: 'Sự vội vàng thúc ép quyết định thường là dấu hiệu của một chiếc *bẫy* tâm lý.',
        en: 'Artificial urgency is almost always pressure disguised as a *favor*.',
      },
      {
        vi: 'Kẻ hiểu tâm lý không dùng nó để thao túng, mà để *bảo vệ* sự bình yên của mình.',
        en: 'Reading human nature cleanly is not manipulation—it is quiet *self-defense*.',
      },
      {
        vi: 'Bớt tin vào nụ cười xã giao, hãy *tin* vào sự nhất quán theo năm tháng.',
        en: 'Trust smooth charm less, and trust quiet *consistency* over time more.',
      },
    ],
  },
  {
    id: 'free-late-night-pov-2am',
    topicKey: 'late-night-pov',
    keywords: ['2 am', 'pov', 'đêm khuya', 'trưởng thành', 'cô đơn'],
    hook: '2 GIỜ SÁNG LÀ LÚC BẠN NHẬN RA MÌNH ĐÃ ĐỔI KHÁC ĐẾN MỨC NÀO',
    author: '— 2 AM POV',
    lines: [
      {
        vi: 'Lúc 2 giờ sáng, tiếng ồn ban ngày tắt hết và bạn đối diện với *phiên bản thật* nhất.',
        en: 'At 2 AM, daytime distractions fade and you finally meet your *honest* self.',
      },
      {
        vi: 'Bạn chợt nhận ra những chuyện từng khiến mình khóc cả tuần nay chẳng còn *chạm* được nữa.',
        en: 'Things that broke you a year ago barely even *register* inside your chest tonight.',
      },
      {
        vi: 'Không phải trái tim bạn chai sạn đi, chỉ là bạn đã học cách *bảo vệ* năng lượng.',
        en: 'Your heart never turned cold—you simply learned to guard your *peace*.',
      },
      {
        vi: 'Danh sách người bạn muốn nhắn tin khi buồn ngày càng *thu hẹp* lại theo năm tháng.',
        en: 'The list of people you call when aching shrinks down to *almost* nobody.',
      },
      {
        vi: 'Nhưng lạ thay, ngồi một mình trong phòng tối lúc này lại thấy *nhẹ lòng* hơn trước.',
        en: 'Yet strangely, sitting quietly alone in the dark feels *lighter* than crowded rooms.',
      },
      {
        vi: 'Bạn thôi giải thích cho những người không hề muốn *hiểu* hành trình của mình.',
        en: 'You stopped explaining your chapters to people committed to *judging* the cover.',
      },
      {
        vi: 'Nửa đêm không chỉ mang theo nỗi buồn, mà còn nhắc bạn đã *kiên cường* bước qua bao nhiêu.',
        en: 'Midnight reminds you gently how many heavy storms you already *survived*.',
      },
      {
        vi: 'Hãy nhắm mắt nghỉ ngơi đi, ngày mai sẽ nhẹ nhàng hơn vì bạn đã *trưởng thành* rồi.',
        en: 'Close your eyes gently tonight; you have quietly *outgrown* everything that hurt.',
      },
    ],
  },
  {
    id: 'free-quiet-wealth-habits',
    topicKey: 'quiet-wealth',
    keywords: ['quiet wealth', 'giàu ngầm', 'tự do', 'kỷ luật', 'tài chính'],
    hook: 'GIÀU THẬT SỰ LUÔN LẶNG LẼ, CHỈ SỰ TỰ TI MỚI CẦN PHÔ TRƯƠNG',
    author: '— Quiet Wealth',
    lines: [
      {
        vi: 'Sự giàu có bền vững hiếm khi đi kèm tiếng ồn, nó nằm ở *tự do* lựa chọn thời gian.',
        en: 'Real wealth rarely makes loud *noise*; it lives inside owning your own morning.',
      },
      {
        vi: 'Người bất an mua đồ đắt để gây ấn tượng, người vững vàng mua *tài sản* để an tâm.',
        en: 'Insecurity buys logos to impress strangers; quiet wealth buys *freedom* and calm.',
      },
      {
        vi: 'Sáng dậy sớm hơn một giờ [pause 0.5s] rèn kỹ năng cao giá khi đám đông còn ngủ.',
        en: 'Waking one hour earlier builds rare *skills* while everyone else sleeps in.',
      },
      {
        vi: 'Thu nhập tăng mà lối sống vẫn *khiêm tốn*, khoảng cách tự do của bạn mở rộng từng ngày.',
        en: 'When your income rises while ego stays *simple*, freedom compounds fast.',
      },
      {
        vi: 'Đừng đánh đổi sức khỏe và giấc ngủ chỉ để chạy theo cuộc đua *hào nhoáng* ngắn hạn.',
        en: 'Never trade your health and quiet sleep for someone else’s *flashy* timeline.',
      },
      {
        vi: 'Một dòng tiền phụ ổn định giá trị hơn trăm lời khoe mẽ trên *mạng xã hội*.',
        en: 'One quiet income stream beats a hundred curated posts begging for *applause*.',
      },
      {
        vi: 'Hãy sống kín tiếng, giữ đầu lạnh và để *kết quả* sau ba năm tự lên tiếng.',
        en: 'Work in silence, stay patient, and let three years of *results* speak.',
      },
      {
        vi: 'Sang trọng nhất không phải món đồ hiệu, mà là giấc ngủ *bình yên* không nợ nần.',
        en: 'The rarest luxury on earth is sleeping deeply with zero financial *anxiety*.',
      },
    ],
  },
  {
    id: 'free-unspoken-life-rules',
    topicKey: 'unspoken-rules',
    keywords: ['unspoken rules', 'quy tắc ngầm', 'trưởng thành', 'thực tế'],
    hook: 'NHỮNG QUY TẮC NGẦM CỦA CUỘC ĐỜI KHÔNG TRƯỜNG HỌC NÀO DẠY BẠN',
    author: '— Unspoken Rules',
    lines: [
      {
        vi: 'Không ai đến giải cứu cuộc đời bạn cả, mọi thay đổi lớn đều bắt đầu từ *chính bạn*.',
        en: 'Nobody is coming to rescue your timeline—every real shift starts with *you*.',
      },
      {
        vi: 'Sự tôn trọng không tự nhiên có, nó được đo bằng *ranh giới* bạn dám giữ.',
        en: 'Respect is never handed out for free; it follows the *boundaries* you enforce.',
      },
      {
        vi: 'Đừng bao giờ kể hết kế hoạch lớn trước khi *thành hình*, năng lượng rất dễ bị phân tán.',
        en: 'Keep major plans completely *private* until the results are already undeniable.',
      },
      {
        vi: 'Cách bạn đối xử với người phục vụ nói lên *nhân cách* thật nhiều hơn bộ đồ bạn mặc.',
        en: 'How you treat people who owe you nothing reveals your real *character*.',
      },
      {
        vi: 'Nếu một cánh cửa đóng lại nhiều lần, đừng cố *đập phá*—hãy bước sang hướng mới.',
        en: 'If a door refuses to open twice, protect your *dignity* and walk away.',
      },
      {
        vi: 'Hầu hết mọi người mải nghĩ về chính họ, nên đừng quá *sợ* ánh nhìn phán xét.',
        en: 'Most people are busy worrying about themselves—stop living trapped by *opinions*.',
      },
      {
        vi: 'Cơ hội lớn nhất thường xuất hiện dưới lớp vỏ bọc của một giai đoạn *khó khăn*.',
        en: 'Your biggest breakthrough almost always arrives disguised as an *exhausting* season.',
      },
      {
        vi: 'Học sớm những quy tắc lặng lẽ này, bạn sẽ đi qua đời với tâm thế *tỉnh táo* hơn nhiều.',
        en: 'Learn these unspoken rules early, and nothing in life can rattle your *peace*.',
      },
    ],
  },
];

export const EXTRA_THEME_COMPOSER_POOLS: ThemeComposerPool[] = [
  {
    topicKey: 'overthinking',
    keywords: ['overthinking', '2 giờ sáng', 'mất ngủ', 'suy nghĩ', 'đêm khuya', 'lo âu'],
    author: '— Trạm Đêm Khuya',
    hooks: [
      '2 GIỜ SÁNG LÀ LÚC ĐẦU ÓC TỰ LÀM KHỔ CHÍNH MÌNH',
      'NGƯỜI OVERTHINKING THƯỜNG CƯỜI RẤT NHIỀU VÀO BAN NGÀY',
      'ĐỪNG ĐỂ MỘT CÂU NÓI VÔ TÌNH PHÁ HỎNG CẢ GIẤC NGỦ CỦA BẠN',
      'KHI MÀN ĐÊM BUÔNG XUỐNG, NỖI BUỒN MỚI CHỊU LÊN TIẾNG',
      'SUY NGHĨ QUÁ NHIỀU KHÔNG GIẢI QUYẾT ĐƯỢC NGÀY MAI',
      'NGỦ ĐI THÔI, ĐỪNG TỰ DẰN VẶT MÌNH NỮA',
    ],
    slots: [
      [
        { vi: 'Hai giờ sáng, cả thế giới đã ngủ say chỉ còn đầu óc bạn *thức trắng*.', en: 'At two in the morning, the whole world sleeps while your mind stays awake.' },
        { vi: 'Người hay nghĩ nhiều luôn nhớ từng *chi tiết* nhỏ mà người khác đã quên từ lâu.', en: 'Overthinkers replay tiny details everyone else forgot hours ago.' },
        { vi: 'Có những đêm không buồn chuyện gì rõ ràng, chỉ thấy lòng *nặng trĩu* lạ thường.', en: 'Some nights hold no clear tragedy, only a sudden quiet weight inside.' },
      ],
      [
        { vi: 'Chỉ một dấu chấm hết câu trong tin nhắn cũng khiến bạn *suy diễn* cả tiếng đồng hồ.', en: 'A single cold punctuation mark can spin your thoughts for an entire hour.' },
        { vi: 'Bạn luôn lo sợ làm người khác phật lòng nên *nhịn* tất cả vào trong.', en: 'Afraid of upsetting anyone, you swallow every ache without speaking.' },
        { vi: 'Đầu óc cứ dựng lên hàng chục kịch bản *tồi tệ* nhất chưa từng xảy ra.', en: 'Your mind keeps rehearsing ten worst-case storms that never arrive.' },
      ],
      [
        { vi: 'Nhưng sự thật là [ngừng 0.6s] không ai để ý lỗi lầm của bạn nhiều như bạn *tưởng*.', en: 'Yet in truth, nobody scrutinizes your missteps half as harshly as you do.' },
        { vi: 'Phần lớn nỗi sợ lúc nửa đêm [ngừng 0.5s] đều tự tan biến dưới ánh *nắng* ban mai.', en: 'Most midnight fears quietly dissolve once morning light enters the room.' },
        { vi: 'Bạn càng cố nghĩ cho thấu đáo [ngừng 0.5s] trái tim lại càng thêm *mệt nhoài*.', en: 'The harder you try to solve everything tonight, the heavier your chest feels.' },
      ],
      [
        { vi: 'Người nhạy cảm luôn cho đi thật lòng nhưng lại hay *tự trách* mỗi khi có biến.', en: 'Sensitive souls love deeply yet blame themselves first when things shake.' },
        { vi: 'Đừng bắt bản thân phải trả lời mọi câu hỏi của cuộc đời ngay trong *đêm nay*.', en: 'Stop demanding that your tired mind solve your whole life before sunrise.' },
        { vi: 'Có những chuyện càng buông lỏng tay một chút lại càng tự tìm thấy *lối ra*.', en: 'Some knots only untangle once you stop pulling them tighter.' },
      ],
      [
        { vi: 'Việc đã xảy ra hôm qua chẳng thể thay đổi bằng những tiếng *thở dài* lúc khuya.', en: 'Yesterday cannot be rewritten through midnight sighs alone.' },
        { vi: 'Hãy phân biệt rõ điều mình *kiểm soát* được và điều nằm ngoài tầm tay.', en: 'Separate what belongs in your hands from what never did.' },
        { vi: 'Đầu óc mệt rồi thì cần được tắt đèn đi ngủ, chứ không phải *tra tấn* thêm.', en: 'An exhausted mind deserves rest and darkness, not another trial.' },
      ],
      [
        { vi: 'Đặt điện thoại úp xuống bàn, hít sâu bốn giây rồi *thở ra* thật chậm.', en: 'Turn your screen face down, inhale slowly, and let your shoulders drop.' },
        { vi: 'Tắt bớt suy nghĩ đi, để cơ thể được *chữa lành* trong giấc ngủ sâu.', en: 'Quiet the noise so your body can mend gently in deep sleep.' },
        { vi: 'Hãy đối xử dịu dàng với *tâm trí* của mình như cách bạn an ủi người thân.', en: 'Speak as softly to your own mind as you would to a dear friend.' },
      ],
      [
        { vi: 'Ngày mai vẫn còn đó, bạn không cần phải *lo hộ* cho tương lai ngay lúc này.', en: 'Tomorrow will keep its pace; you do not have to carry it tonight.' },
        { vi: 'Mọi nút thắt trong lòng rồi sẽ tìm được cách *gỡ* vào lúc bình tâm nhất.', en: 'Every tangled worry softens once you meet it with rested eyes.' },
        { vi: 'Cho phép bản thân được *ngừng nghĩ* một đêm nhé.', en: 'Give yourself permission to stop overthinking for just one night.' },
      ],
      [
        { vi: 'Chúc bạn đêm nay có một giấc ngủ *trọn vẹn* không mộng mị.', en: 'May tonight bring you steady, dreamless, gentle rest.' },
        { vi: 'Sáng mai thức dậy với một *nụ cười* nhẹ nhõm hơn hôm qua nhé.', en: 'Wake up tomorrow morning feeling lighter than yesterday.' },
        { vi: 'Bình yên bắt đầu ngay từ khoảnh khắc bạn chịu *buông* dòng suy nghĩ xuống.', en: 'Peace begins the moment you finally set those racing thoughts down.' },
      ],
    ],
  },
  {
    topicKey: 'introvert',
    keywords: ['hướng nội', 'introvert', 'một mình', 'ít nói', 'nội tâm', 'năng lượng'],
    author: '— Góc Hướng Nội',
    hooks: [
      '6 CẢM GIÁC CHỈ NGƯỜI HƯỚNG NỘI MỚI THẤU HIỂU',
      'NGƯỜI HƯỚNG NỘI KHÔNG GHÉT BẠN, HỌ CHỈ CẦN KHÔNG GIAN RIÊNG',
      'BÊN NGOÀI TRẦM LẶNG, BÊN TRONG CẢ MỘT BẦU TRỜI CẢM XÚC',
      'ĐỪNG ÉP NGƯỜI HƯỚNG NỘI PHẢI ỒN ÀO ĐỂ HÒA NHẬP',
      'NGƯỜI HƯỚNG NỘI KHI ĐÃ THƯƠNG AI THÌ THƯƠNG RẤT LÂU',
      'VẺ ĐẸP SÂU LẮNG CỦA NHỮNG TÂM HỒN ÍT NÓI',
    ],
    slots: [
      [
        { vi: 'Người *hướng nội* bước vào tiệc đông thường đứng góc yên tĩnh quan sát mọi người.', en: 'Introverts walk into loud rooms and naturally gravitate toward quiet corners.' },
        { vi: 'Một cuộc gọi bất ngờ đôi khi khiến tim người hướng nội *giật mình* nhẹ.', en: 'An unexpected phone call can still startle an introvert’s calm.' },
        { vi: 'Ở một mình cuối tuần không phải cô đơn, mà là phần *thưởng* quý giá nhất.', en: 'A quiet weekend alone feels less like loneliness and more like paradise.' },
      ],
      [
        { vi: 'Họ ngại những câu chuyện *xã giao* sáo rỗng, chỉ thích trò chuyện thật sâu sắc.', en: 'Small talk drains them quickly, yet deep conversation lights them right up.' },
        { vi: 'Trong đầu người hướng nội lúc nào cũng có sẵn trăm câu trả lời nhưng ngại *nói ra*.', en: 'Their mind holds rich thoughts they rarely rush to speak aloud.' },
        { vi: 'Họ hay từ chối đi chơi vào phút chót chỉ vì nguồn *năng lượng* đã cạn sạch.', en: 'Declining plans is rarely personal—their social battery simply ran empty.' },
      ],
      [
        { vi: 'Nhưng đừng vội kết luận họ *lạnh lùng* [ngừng 0.5s] thực ra họ sống tình cảm nhất.', en: 'Yet never label them cold; beneath that stillness beats a tender heart.' },
        { vi: 'Chỉ cần ngồi cạnh *đúng người* [ngừng 0.5s] im lặng cùng nhau cũng thấy đủ ấm áp.', en: 'Beside the right person, even shared silence feels warm and complete.' },
        { vi: 'Càng ít bạn bè [ngừng 0.5s] tình cảm họ dành cho người ở lại càng *chân thành*.', en: 'With a smaller circle, every ounce of loyalty runs twice as deep.' },
      ],
      [
        { vi: 'Họ để ý từng thay đổi nhỏ trong giọng nói và *ánh mắt* của bạn.', en: 'They catch subtle shifts in your tone long before you explain.' },
        { vi: 'Người hướng nội không giỏi nói lời hoa mỹ, họ thể hiện bằng *hành động* thầm lặng.', en: 'Short on flashy compliments, they show love through steady quiet care.' },
        { vi: 'Thế giới bên trong của họ là nơi cất giữ những *ước mơ* bền bỉ nhất.', en: 'Their quiet interior guards some of the fiercest dreams around.' },
      ],
      [
        { vi: 'Bạn không cần phải gồng mình trở nên *hướng ngoại* mới được xem là thành công.', en: 'You never need to force extroversion just to belong or succeed.' },
        { vi: 'Sự *tinh tế* và khả năng lắng nghe chính là siêu năng lực riêng của bạn.', en: 'Calm observation and deep listening are your finest natural strengths.' },
        { vi: 'Làm việc độc lập trong yên tĩnh giúp người hướng nội tạo ra *chất lượng* vượt trội.', en: 'Uninterrupted quiet hours unlock your sharpest, deepest work.' },
      ],
      [
        { vi: 'Hãy trân trọng khoảng thời gian sạc lại pin cho *tâm hồn* mỗi tối.', en: 'Protect your evening recharge hours without apologizing to anyone.' },
        { vi: 'Chọn công việc và môi trường tôn trọng *nhịp điệu* bình tĩnh của riêng bạn.', en: 'Choose spaces and work that honor your calm, steady rhythm.' },
        { vi: 'Chỉ cần giữ bên mình một hai người *tri kỷ* là đã quá đủ đầy.', en: 'Keeping one or two true kindred spirits beside you is plenty.' },
      ],
      [
        { vi: 'Hôm nay hãy tự hào vì sự *điềm đạm* và sâu sắc vốn có của mình nhé.', en: 'Stand proud today in your natural composure and quiet depth.' },
        { vi: 'Không cần ồn ào giữa đám đông, ánh sáng thật sự tự khắc *tỏa hương*.', en: 'You need zero applause to shine quietly in your own lane.' },
        { vi: 'Bước đi nhẹ nhàng theo cách khiến trái tim bạn *thoải mái* nhất.', en: 'Move gently at the pace where your spirit breathes easiest.' },
      ],
      [
        { vi: 'Người hướng nội xứng đáng được yêu thương bằng tất cả sự *dịu dàng*.', en: 'Quiet hearts deserve to be loved with matching gentleness.' },
        { vi: 'Chúc bạn luôn giữ được khu vườn *yên ả* đẹp đẽ trong tâm hồn mình.', en: 'May you always protect that peaceful garden inside your soul.' },
        { vi: 'Sống *đúng chất* của mình chính là phiên bản thu hút nhất.', en: 'Being unapologetically yourself remains your truest quiet charm.' },
      ],
    ],
  },
  {
    topicKey: 'workplace',
    keywords: ['công sở', 'đi làm', 'burnout', 'sếp', 'đồng nghiệp', 'lương'],
    author: '— Nhật Ký Công Sở',
    hooks: [
      'SỰ THẬT CHỐN CÔNG SỞ MÀ NGƯỜI MỚI ĐI LÀM HAY NGỘ NHẬN',
      'KHI ĐI LÀM KHÔNG CÒN NIỀM VUI, ĐÃ ĐẾN LÚC NGHỈ NGƠI',
      'ĐỪNG BÁN RẺ SỨC KHỎE CHO NHỮNG CUỘC HỌP VÔ TẬN',
      'RANH GIỚI RÕ RÀNG GIÚP BẠN SỐNG KHỎE CHỐN VĂN PHÒNG',
      'CÔNG TY CHỈ TRẢ LƯƠNG CHO THỜI GIAN, ĐỪNG BÁN CẢ TÂM HỒN',
      'ĐI LÀM ĐỦ LÂU BẠN SẼ TỰ HIỂU ĐIỀU NÀY',
    ],
    slots: [
      [
        { vi: 'Sáng thứ hai đặt chân vào văn phòng mà lòng chỉ mong mau tới *cuối tuần*.', en: 'Monday morning barely begins before your heart starts counting down to Friday.' },
        { vi: 'Những tin nhắn giao việc lúc chín giờ tối khiến ranh giới nghỉ ngơi *biến mất*.', en: 'Late-night work messages quietly erase the border between job and home.' },
        { vi: 'Nhiều người kiệt sức không phải vì việc khó, mà vì môi trường *độc hại*.', en: 'Burnout rarely grows from hard tasks alone—it grows from toxic noise.' },
      ],
      [
        { vi: 'Ở công ty, người cười với bạn hôm nay có thể *đổi thái độ* ngay khi đụng quyền lợi.', en: 'At work, friendly smiles can cool fast the moment interests collide.' },
        { vi: 'Bạn tăng ca âm thầm cả tháng ít ai nhớ, nhưng sai một lỗi nhỏ cả phòng *biết ngay*.', en: 'Quiet overtime fades fast, yet one small mistake echoes down the hall.' },
        { vi: 'Đừng bao giờ kể hết *chuyện riêng tư* của gia đình cho đồng nghiệp nghe.', en: 'Never hand over private family stories casually around office tables.' },
      ],
      [
        { vi: 'Nhưng đi làm nhiều năm mới ngộ ra [ngừng 0.5s] công việc chỉ là một *hợp đồng* sòng phẳng.', en: 'Years at a desk teach one clarity: a job is simply a fair exchange.' },
        { vi: 'Thay vì oán trách mỗi ngày [ngừng 0.5s] hãy dùng thời gian đó rèn *giá trị* mang đi được.', en: 'Instead of venting daily, build portable skills you own forever.' },
        { vi: 'Không có công việc hoàn hảo [ngừng 0.5s] chỉ có *ranh giới* lành mạnh do bạn tự lập.', en: 'No workplace is flawless—healthy boundaries are what protect you.' },
      ],
      [
        { vi: 'Làm hết trách nhiệm trong giờ, tan làm rồi hãy tắt *thông báo* để sống đời mình.', en: 'Deliver solid work on the clock, then log off to live your real life.' },
        { vi: 'Kỹ năng thật sự trong đầu mới là *bảo hiểm* vững chắc nhất chứ không phải tên công ty.', en: 'Real craft in your hands outlasts any prestigious company badge.' },
        { vi: 'Đừng sợ nói không với những yêu cầu *vô lý* lặp đi lặp lại mỗi tuần.', en: 'Do not fear saying no calmly when unfair tasks pile up weekly.' },
      ],
      [
        { vi: 'Luôn giữ một quỹ tiền *dự phòng* đủ sáu tháng để không phải cúi đầu chịu đựng.', en: 'Keep a six-month savings cushion so you never feel forced to endure disrespect.' },
        { vi: 'Sức khỏe tinh thần sụp đổ rồi thì tiền *thưởng* cuối năm cũng chẳng bù lại nổi.', en: 'No year-end bonus can buy back a burned-out mind and body.' },
        { vi: 'Tập trung vào *kết quả* đo được thay vì cố lấy lòng những người hay soi mói.', en: 'Let measurable output speak louder than pleasing office critics.' },
      ],
      [
        { vi: 'Nếu nơi hiện tại chỉ mang lại lo âu, hãy âm thầm chuẩn bị *lối đi* mới tốt hơn.', en: 'If a workplace brings only dread, quietly prepare your next clean step.' },
        { vi: 'Chăm chút lại CV và kết nối thêm nhiều người *giỏi* trong ngành mỗi tháng.', en: 'Keep your skills sharp and stay connected beyond one single office.' },
        { vi: 'Tan làm hãy đi ăn một món ngon hoặc đi dạo để *gột rửa* mệt nhọc.', en: 'Take an evening walk or warm meal after work to wash off the stress.' },
      ],
      [
        { vi: 'Bạn đi làm để cuộc sống *tốt đẹp* hơn, chứ không phải để đánh mất nụ cười.', en: 'You work to build a fuller life, never to lose your light inside a cubicle.' },
        { vi: 'Giữ thái độ *chuyên nghiệp* nhưng trái tim luôn dành cho gia đình và bản thân.', en: 'Stay professional at your desk while saving your warmest heart for home.' },
        { vi: 'Mỗi ngày tiến bộ một chút, rồi bạn sẽ đứng ở nơi *xứng đáng* với công sức bỏ ra.', en: 'Grow steadily each month until you stand where your effort is valued.' },
      ],
      [
        { vi: 'Chúc bạn tuần mới làm việc *nhẹ nhàng*, vững vàng và luôn bình an nhé.', en: 'Wishing you a steady, balanced week with clear boundaries and calm.' },
        { vi: 'Hết giờ rồi, gập máy tính lại và *tận hưởng* buổi tối của riêng bạn thôi.', en: 'Clock out cleanly tonight and reclaim the rest of your evening.' },
        { vi: 'Bình an sau giờ tan tầm mới là *lương thưởng* quý giá nhất đời đi làm.', en: 'Peace after clocking out remains the finest reward of honest work.' },
      ],
    ],
  },
  {
    topicKey: 'psychology',
    keywords: ['tâm lý', 'đọc vị', 'hành vi', 'giao tiếp', 'cảm xúc', 'tinh tế'],
    author: '— Tâm Lý Ứng Dụng',
    hooks: [
      'ĐỌC VỊ TÂM LÝ CON NGƯỜI CHỈ QUA VÀI CHI TIẾT NHỎ',
      'HIỂU TÂM LÝ HỌC ĐỂ GIAO TIẾP KHÉO LÉO VÀ ÍT BỊ TỔN THƯƠNG',
      'CÁCH NHÌN THẤU MỘT NGƯỜI TRONG LẦN GẶP ĐẦU TIÊN',
      'HÀNH VI KHÔNG BIẾT NÓI DỐI NHƯ LỜI NÓI ĐẦU MÔI',
      'BÍ QUYẾT TÂM LÝ GIÚP BẠN LÀM CHỦ MỌI CUỘC TRÒ CHUYỆN',
      'NGƯỜI TINH TẾ LUÔN ĐỌC ĐƯỢC ĐIỀU CHƯA NÓI RA',
    ],
    slots: [
      [
        { vi: 'Con người có thể trau chuốt *lời nói*, nhưng phản xạ vô thức rất khó che giấu.', en: 'People polish their sentences easily, yet small unconscious habits speak the truth.' },
        { vi: 'Nhìn cách một người đối xử với *nhân viên phục vụ* sẽ thấy rõ nhân cách thật.', en: 'Watch how someone treats servers to glimpse their true character fast.' },
        { vi: 'Ai lúc nào cũng nói mình *thẳng tính* thực ra đôi khi chỉ đang thiếu tinh tế.', en: 'People bragging about brutal honesty often simply lack gentle empathy.' },
      ],
      [
        { vi: 'Trong đám đông cười lớn, người ta hay vô thức *liếc nhìn* người mình quý nhất.', en: 'When a group laughs together, eyes naturally drift toward whoever they care for most.' },
        { vi: 'Người hay ngắt lời người khác thường chỉ đang chờ đến *lượt* mình khoe mẽ.', en: 'Chronic interrupters rarely listen; they simply wait for their turn to talk.' },
        { vi: 'Khi ai đó đột ngột quá *nhiệt tình* bất thường, hãy bình tĩnh quan sát động cơ.', en: 'When someone turns unusually flattering overnight, pause and watch carefully.' },
      ],
      [
        { vi: 'Tâm lý học chỉ ra rằng [ngừng 0.5s] giữ *im lặng* ba giây khiến người đối diện tự nói thật.', en: 'Holding three seconds of calm silence invites others to reveal what they truly mean.' },
        { vi: 'Thay vì hỏi tại sao [ngừng 0.5s] hãy hỏi *như thế nào* để đối phương bớt phòng thủ.', en: 'Ask how instead of why, and watch defensive walls gently lower.' },
        { vi: 'Gọi đúng *tên riêng* của người nghe trong câu chuyện tạo cảm giác kết nối tức thì.', en: 'Speaking someone’s name warmly builds instant quiet rapport.' },
      ],
      [
        { vi: 'Người thực sự tự tin không cần *hạ thấp* người khác để nâng vị thế của mình.', en: 'Genuinely secure people never shrink others just to stand taller.' },
        { vi: 'Nỗi tức giận kéo dài thường che giấu một nỗi *sợ hãi* hoặc tổn thương bên dưới.', en: 'Sharp anger almost always guards an unspoken fear or bruise underneath.' },
        { vi: 'Những gì làm bạn *khó chịu* nhất ở người khác đôi khi phản chiếu nỗi lo trong chính mình.', en: 'What irritates us sharply in others often mirrors unresolved corners within.' },
      ],
      [
        { vi: 'Muốn ai đó quý mình nhanh hơn, hãy chân thành *lắng nghe* câu chuyện của họ.', en: 'People warm fastest to anyone who listens without rushing to judge.' },
        { vi: 'Không cần phải thắng mọi cuộc tranh luận [ngừng 0.5s] giữ *thể diện* cho họ là cách khôn ngoan.', en: 'Leave others an easy exit with dignity rather than cornering them.' },
        { vi: 'Đặt *ranh giới* nhẹ nhàng bằng giọng trầm ổn hiệu quả hơn quát tháo rất nhiều.', en: 'Calm, steady boundaries command far more respect than raised voices.' },
      ],
      [
        { vi: 'Khi hiểu tâm lý con người, bạn sẽ bớt *kỳ vọng* sai chỗ và bớt thất vọng.', en: 'Understanding human nature saves you from expecting water from dry wells.' },
        { vi: 'Biết đọc vị không phải để đa nghi, mà để chọn *đúng người* trao gửi niềm tin.', en: 'Clear perception is not cynicism—it helps you place trust wisely.' },
        { vi: 'Hãy rèn luyện đôi mắt *sáng suốt* cùng một thái độ sống khoan dung mỗi ngày.', en: 'Train clear eyes alongside a generous, unhurried heart.' },
      ],
      [
        { vi: 'Hiểu người là trí tuệ, hiểu mình mới là *bản lĩnh* lớn nhất đời người.', en: 'Reading others is cleverness; understanding yourself is lasting wisdom.' },
        { vi: 'Giữ tâm thế *điềm tĩnh*, mọi biến động cảm xúc đều nằm trong tầm kiểm soát.', en: 'Stay centered within, and passing storms lose their grip on you.' },
        { vi: 'Mỗi ngày quan sát tinh tế hơn một chút, cuộc sống tự khắc *bớt sóng gió*.', en: 'Notice gently a little deeper today, and social friction fades away.' },
      ],
      [
        { vi: 'Mong bạn luôn đủ *tỉnh táo* để nhìn thấu và đủ dịu dàng để bình yên.', en: 'Stay sharp enough to see clearly, and gentle enough to stay at peace.' },
        { vi: 'Trí tuệ cảm xúc chính là tấm *hộ chiếu* đẹp nhất đi vào lòng người.', en: 'Emotional wisdom remains the finest passport into lasting trust.' },
        { vi: 'Thấu hiểu sâu sắc giúp bạn sống *thanh thản* giữa muôn vàn tính cách quanh mình.', en: 'Deep understanding lets you walk calmly among every kind of soul.' },
      ],
    ],
  },
  {
    topicKey: 'friendship',
    keywords: ['tình bạn', 'bạn bè', 'tri kỷ', 'xa cách', 'trưởng thành', 'lọc bạn'],
    author: '— Góc Tình Bạn',
    hooks: [
      'CÀNG LỚN CÀNG THẤY: TÌNH BẠN CẦN CHẤT LƯỢNG CHỨ KHÔNG CẦN SỐ LƯỢNG',
      'NHỮNG NGƯỜI BẠN TỪNG THÂN SAO BỖNG DƯNG XA CÁCH ĐẾN VẬY',
      'DẤU HIỆU CHO THẤY BẠN ĐANG Ở TRONG MỘT TÌNH BẠN ĐỘC HẠI',
      'CHỌN BẠN MÀ CHƠI, CHỌN NƠI MÀ ĐẾN',
      'CÓ MỘT NGƯỜI BẠN THẬT LÒNG CÒN QUÝ HƠN TRĂM MỐI QUAN HỆ XÃ GIAO',
      'TÌNH BẠN ĐẸP NHẤT LÀ CÙNG NHAU TỐT LÊN MỖI NGÀY',
    ],
    slots: [
      [
        { vi: 'Lật lại ảnh chụp chung năm năm trước, chợt nhận ra *vòng bạn bè* đã rơi rụng một nửa.', en: 'Scrolling through photos from five years ago shows half the circle has quietly drifted.' },
        { vi: 'Có những nhóm chat từng nổ tin nhắn mỗi tối nay *im lìm* cả năm trời.', en: 'Group chats that once buzzed every midnight now sleep for months untouched.' },
        { vi: 'Ngày bé tưởng có chục người bạn thân là giàu, lớn mới biết chỉ cần *hai người* thật lòng.', en: 'Youth counted friends by dozens; maturity counts them by loyalty.' },
      ],
      [
        { vi: 'Một số người chỉ xuất hiện rôm rả lúc bạn *vui vẻ*, còn lúc bạn khóc lại biến mất.', en: 'Some friends show up brightly for your parties yet vanish during your storms.' },
        { vi: 'Kiểu bạn hay lấy khuyết điểm của bạn ra *đùa cợt* trước đám đông thực ra không tôn trọng bạn.', en: 'Friends who mock your flaws for crowd laughs rarely hold real respect.' },
        { vi: 'Khi bạn có tin vui, ánh mắt gượng gạo của họ nói lên *nhiều hơn* lời chúc mừng.', en: 'When good news arrives, forced smiles speak louder than polite claps.' },
      ],
      [
        { vi: 'Nhưng không sao cả [ngừng 0.5s] mỗi giai đoạn cuộc đời chỉ đi cùng được *vài người*.', en: 'Still, it is okay—every season of growth naturally keeps only certain companions.' },
        { vi: 'Đừng ép những cuộc hẹn gượng gạo [ngừng 0.5s] khi cả hai không còn chung *tần số*.', en: 'Stop forcing awkward catch-ups once your paths genuinely point different ways.' },
        { vi: 'Người bạn xứng đáng [ngừng 0.5s] là người mừng thật tâm khi thấy bạn *tỏa sáng*.', en: 'True friends celebrate your light as warmly as their own.' },
      ],
      [
        { vi: 'Họ dám góp ý *thẳng thắn* lúc bạn sai, nhưng luôn bảo vệ bạn trước người ngoài.', en: 'They correct you honestly in private while standing behind you in public.' },
        { vi: 'Không cần phải ngày nào cũng nhắn tin, chỉ cần khi gọi là *có mặt* lắng nghe.', en: 'True friends need not text daily; one call in trouble brings them near.' },
        { vi: 'Ở cạnh bạn tốt, bạn thấy mình *tích cực*, vui vẻ và muốn cố gắng hơn mỗi ngày.', en: 'Healthy friendships lift your spirit and inspire your better self.' },
      ],
      [
        { vi: 'Hãy giữ khoảng cách nhẹ nhàng với những người chỉ biết *than vãn* và kéo bạn xuống.', en: 'Step gently back from people who only drain your hope and gossip.' },
        { vi: 'Chủ động nhắn một tin hỏi thăm đứa bạn *chân thành* mà lâu rồi bạn chưa gặp.', en: 'Send a warm message today to the genuine friend you have missed.' },
        { vi: 'Tình bạn trưởng thành không đòi hỏi bám dính, mà là *tôn trọng* cuộc sống riêng của nhau.', en: 'Mature friendship asks for loyalty, never constant possession.' },
      ],
      [
        { vi: 'Thà uống cà phê một mình còn hơn ngồi nghe những lời *giả tạo* quanh bàn.', en: 'Coffee alone brings more peace than sitting around hollow smiles.' },
        { vi: 'Tự làm một người bạn *tử tế* trước, bạn sẽ tự khắc hút những tâm hồn đẹp.', en: 'Be a steady, sincere friend yourself and kindred souls will recognize you.' },
        { vi: 'Cảm ơn những người bạn đã không bỏ rơi ta trong những năm tháng *chênh vênh*.', en: 'Thankful for the rare friends who stayed steady through clumsy years.' },
      ],
      [
        { vi: 'Đừng buồn khi ai đó rời đi, chỗ trống ấy để dành cho người *cùng chí hướng*.', en: 'Never grieve drifting acquaintances; space opens for truer allies.' },
        { vi: 'Hôm nay hãy trân trọng thật nhiều người bạn vẫn còn *bên cạnh* bạn nhé.', en: 'Hold close the few genuine friends who still walk beside you today.' },
        { vi: 'Ít nhưng *chất* chính là công thức hạnh phúc của tình bạn tuổi trưởng thành.', en: 'Small circles built on real trust remain adult life’s quiet luxury.' },
      ],
      [
        { vi: 'Chúc bạn luôn có những người *tri kỷ* đi cùng qua nhiều mùa nắng mưa.', en: 'May you always have faithful friends through sunny and rainy years alike.' },
        { vi: 'Một tình bạn *trong sáng* có thể sưởi ấm cả một quãng đời dài.', en: 'One pure friendship can warm an entire lifetime.' },
        { vi: 'Người ở lại sau cùng chính là *món quà* thời gian dành tặng cho bạn.', en: 'Whoever stays through the years is time’s finest gift to you.' },
      ],
    ],
  },
  {
    topicKey: 'peer-pressure',
    keywords: ['đồng trang lứa', 'peer pressure', 'tuổi 25', 'gen z', 'so sánh', 'mạng xã hội'],
    author: '— Tuổi 20+ Suy Ngẫm',
    hooks: [
      'ĐỪNG ĐỂ ÁP LỰC ĐỒNG TRANG LỨA BÓP NGHẸT TUỔI TRẺ CỦA BẠN',
      '25 TUỔI CHƯA CÓ GÌ TRONG TAY CÓ PHẢI LÀ THẤT BẠI KHÔNG',
      'MẠNG XÃ HỘI CHỈ CHIẾU PHẦN ĐẸP NHẤT CỦA CUỘC ĐỜI NGƯỜI KHÁC',
      'MỖI ĐÓA HOA ĐỀU CÓ MÙA NỞ RIÊNG, XIN ĐỪNG VỘI VÃ',
      'SO SÁNH MÌNH VỚI NGƯỜI KHÁC LÀ CON ĐƯỜNG NHANH NHẤT ĐỂ KHỔ ĐAU',
      'HÃY CHẠY THEO NHỊP TIM MÌNH, KHÔNG PHẢI TỐC ĐỘ ĐÁM ĐÔNG',
    ],
    slots: [
      [
        { vi: 'Tuổi hai mươi lăm, lướt mạng thấy bạn bè *thành công* rực rỡ mà mình vẫn loay hoay.', en: 'At twenty-five, scrolling past friends’ milestones makes your own path feel small.' },
        { vi: 'Áp lực đồng trang lứa khiến mỗi buổi họp lớp trở thành cuộc *chạy đua* ngầm.', en: 'Peer pressure quietly turns friendly reunions into silent scoreboards.' },
        { vi: 'Nhìn người khác mua nhà, đi du lịch, bạn tự hỏi mình đã *lãng phí* những gì.', en: 'Seeing peers buy homes and travel leaves you questioning every choice.' },
      ],
      [
        { vi: 'Nhưng đằng sau bức ảnh hào nhoáng ấy [ngừng 0.5s] ai cũng có nỗi *chông chênh* riêng.', en: 'Yet behind polished photos, everybody still carries unseen doubts and debt.' },
        { vi: 'Bạn đem *hậu trường* vất vả của mình so với sân khấu rực rỡ của người ta.', en: 'You keep comparing your messy behind-the-scenes to their spotlight.' },
        { vi: 'Có người chạy nhanh vì gia đình *hậu thuẫn*, có người phải tự tay xây từng viên gạch.', en: 'Some sprint on inherited roads while you pave every stone yourself.' },
      ],
      [
        { vi: 'Thức tỉnh đi bạn ơi [ngừng 0.6s] cuộc đời không phải cuộc thi *chạy nước rút*.', en: 'Wake up gently—life was never meant to be a hundred-meter sprint.' },
        { vi: 'Có người nở hoa ở tuổi hai mươi, cũng có người tỏa sáng rực rỡ ở tuổi *ba mươi*.', en: 'Some bloom at twenty while others flourish brightest at thirty-five.' },
        { vi: 'Đi đường vòng một chút [ngừng 0.5s] giúp bạn nhìn thấy nhiều *bài học* quý giá hơn.', en: 'Detours often hand you wisdom that straight highways never teach.' },
      ],
      [
        { vi: 'Người hơn bạn chưa chắc *hạnh phúc* hơn bạn khi đêm về đặt lưng xuống gối.', en: 'Someone earning more is not always sleeping more peacefully tonight.' },
        { vi: 'Hãy ngừng lướt mạng so sánh, quay về đo *tiến bộ* của chính mình tuần trước.', en: 'Close comparison feeds and measure against who you were last month.' },
        { vi: 'Thất bại ở tuổi trẻ không đáng sợ, đáng sợ là *ngừng cố gắng* vì tự ti.', en: 'Stumbling young is fine; quitting out of shame is the real loss.' },
      ],
      [
        { vi: 'Mỗi ngày học thêm một kỹ năng, tiết kiệm một khoản nhỏ là bạn đã *tiến lên*.', en: 'One skill practiced and one small coin saved already moves you forward.' },
        { vi: 'Tìm lấy *nhịp độ* bền bỉ mà bạn có thể đi suốt năm năm mà không gục ngã.', en: 'Find a steady pace you can keep for five years without breaking.' },
        { vi: 'Đừng vay mượn hay sống ảo chỉ để *bằng bạn bằng bè* trên mạng.', en: 'Never borrow money or fake status just to look equal online.' },
      ],
      [
        { vi: 'Giữ sức khỏe tốt, giữ cha mẹ bình an đã là một loại *giàu có* lớn lao rồi.', en: 'Steady health and healthy parents are already quiet wealth.' },
        { vi: 'Không cần phải giải thích cho ai hiểu *lộ trình* trưởng thành của bạn cả.', en: 'You owe nobody an explanation for your personal timeline.' },
        { vi: 'Cứ âm thầm tích lũy gốc rễ thật sâu, ngày vươn cao chỉ còn là vấn đề *thời gian*.', en: 'Water your roots quietly; rising tall will simply follow in time.' },
      ],
      [
        { vi: 'Hôm nay hãy tự vỗ vai mình vì đã *không bỏ cuộc* suốt chặng đường qua nhé.', en: 'Pat your own shoulder today for refusing to quit this far.' },
        { vi: 'Bớt nhìn ngang ngó dọc lại, nhìn thẳng về *phía trước* bạn sẽ thấy nhẹ nhàng hơn.', en: 'Stop glancing sideways and look straight ahead—the road grows clearer.' },
        { vi: 'Mọi nỗ lực âm thầm đều đang *xếp hàng* chờ ngày trả thưởng cho bạn.', en: 'Every quiet ounce of effort is already lining up for its reward.' },
      ],
      [
        { vi: 'Chậm một nhịp nhưng *chắc chắn*, rồi bạn sẽ chạm tới ước mơ theo cách riêng.', en: 'Slower yet steady—you will reach your dream on your own terms.' },
        { vi: 'Tin vào *múi giờ* của chính mình, ngày đẹp trời nhất định đang đợi phía trước.', en: 'Trust your own clock; brighter mornings are waiting right ahead.' },
        { vi: 'Bạn làm tốt hơn bạn nghĩ rất nhiều đấy, *kiên trì* thêm chút nữa nhé.', en: 'You are doing far better than you fear—keep going gently.' },
      ],
    ],
  },
  {
    topicKey: 'breakup',
    keywords: ['chia tay', 'hết thương', 'người cũ', 'tổn thương', 'buông tay', 'quên'],
    author: '— Góc Hậu Chia Tay',
    hooks: [
      'KHOẢNH KHẮC NHẬN RA MÌNH ĐÃ THỰC SỰ HẾT THƯƠNG MỘT NGƯỜI',
      'SAU CHIA TAY, ĐỪNG TỰ HỎI TẠI SAO MÌNH KHÔNG ĐỦ TỐT',
      'NGƯỜI YÊU CŨ NHẮN TIN LẠI, NÊN TRẢ LỜI HAY IM LẶNG',
      'HẾT THƯƠNG RỒI THÌ NHÌN THẤY NHAU CŨNG CHẲNG CÒN ĐAU',
      'ĐỪNG ĐEM CHÂN THÀNH ĐI CỨU VÃN MỘT NGƯỜI MUỐN RỜI ĐI',
      'BUÔNG TAY ĐÚNG LÚC ĐỂ GIỮ LẠI CHÚT KIÊU HÃNH CUỐI CÙNG',
    ],
    slots: [
      [
        { vi: 'Khoảnh khắc chia tay đau nhất không phải lúc cãi vã, mà là lúc *im lặng* thu dọn đồ.', en: 'The sharpest ache of a breakup is not shouting—it is packing quietly in silence.' },
        { vi: 'Ngày mới rời đi, nhìn món ăn hay góc quán quen đều thấy *cay mắt* đến lạ.', en: 'Early days apart turn every street corner and café into an ache.' },
        { vi: 'Bạn từng nghĩ thiếu người đó sẽ chẳng thể sống nổi qua *mùa đông* này.', en: 'You once swore your heart could never survive without them.' },
      ],
      [
        { vi: 'Đã có bao nhiêu đêm cầm điện thoại lên muốn nhắn tin rồi lại *xóa đi* từng chữ.', en: 'So many nights you typed long messages only to erase every single word.' },
        { vi: 'Thức trắng đọc lại tin nhắn cũ để tự hỏi rốt cuộc cả hai đã *sai* từ đâu.', en: 'Re-reading old threads at midnight, wondering where warmth slowly vanished.' },
        { vi: 'Nhìn người ấy vẫn vui vẻ sống tốt như chưa từng có bạn, lòng bỗng *thắt lại*.', en: 'Watching them move on effortlessly while you ache feels deeply unfair.' },
      ],
      [
        { vi: 'Nhưng rồi thời gian trôi qua [ngừng 0.6s] một sáng thức dậy bạn không còn *nhớ* họ nữa.', en: 'Yet months pass, and one morning you wake up without checking for their name.' },
        { vi: 'Hết thương thực sự là khi nghe tên người cũ mà *nhịp tim* chẳng còn xao động.', en: 'True closure arrives when hearing their name no longer shakes your pulse.' },
        { vi: 'Hóa ra mất một người không làm bạn gục ngã [ngừng 0.5s] mà giúp bạn *tỉnh ra*.', en: 'Losing them did not break you—it finally woke you up.' },
      ],
      [
        { vi: 'Đừng giữ thói quen vào trang cá nhân người cũ xem họ hôm nay *vui buồn* thế nào.', en: 'Stop checking their profile daily to see if they miss you back.' },
        { vi: 'Khi một người đã chọn quay lưng, mọi níu kéo chỉ khiến bạn thêm *nhỏ bé*.', en: 'When someone chooses to walk away, begging only shrinks your dignity.' },
        { vi: 'Hãy cảm ơn vì họ rời đi sớm để bạn không lãng phí thêm *thanh xuân* sai chỗ.', en: 'Thank their early exit for sparing you more wasted years.' },
      ],
      [
        { vi: 'Sau chia tay, việc đẹp nhất cần làm là *chăm sóc* lại chính mình thật tử tế.', en: 'After heartbreak, the finest revenge is caring tenderly for yourself again.' },
        { vi: 'Cắt một kiểu tóc mới, dọn lại căn phòng, vứt bỏ những kỷ vật gây *nặng lòng*.', en: 'Refresh your room, clear out heavy souvenirs, and let fresh air inside.' },
        { vi: 'Bạn từng rất rực rỡ trước khi gặp họ, nay càng phải *tỏa sáng* hơn nữa.', en: 'You shone brightly long before they arrived, and you will shine brighter again.' },
      ],
      [
        { vi: 'Đừng vội bước vào mối quan hệ mới chỉ để *lấp đầy* khoảng trống cô đơn.', en: 'Never rush into new arms merely to silence empty evenings.' },
        { vi: 'Chữa lành cho trọn vẹn vết thương cũ trước khi trao trái tim cho *người mới*.', en: 'Heal your old scars cleanly before handing your heart to someone new.' },
        { vi: 'Bài học từ người cũ sẽ giúp bạn nhận ra ai mới thật sự *xứng đáng* ở lại.', en: 'Every scar from yesterday sharpens your eyes for tomorrow’s love.' },
      ],
      [
        { vi: 'Hôm nay hãy mỉm cười vì bạn đã đi qua những ngày *khó khăn* nhất rồi.', en: 'Smile gently today—you have already survived the hardest nights.' },
        { vi: 'Một cánh cửa khép lại là để một bầu trời *bình yên* hơn mở ra trước mắt.', en: 'One heavy door closes only so a kinder horizon can open.' },
        { vi: 'Quá khứ đẹp hay buồn cũng đã qua, hiện tại của bạn mới là điều *quan trọng*.', en: 'Whether sweet or painful, yesterday is done; your present is yours again.' },
      ],
      [
        { vi: 'Rồi bạn sẽ gặp người khiến mọi vết thương xưa đều hóa *vô nghĩa*.', en: 'One day you will meet someone who makes old heartbreaks feel tiny.' },
        { vi: 'Chúc bạn sau giông bão sẽ yêu lấy *bản thân* nhiều gấp mười lần trước kia.', en: 'After the storm, love yourself ten times deeper than before.' },
        { vi: 'Hết duyên nhẹ nhàng buông tay, để cả hai được sống cuộc đời *tốt đẹp* hơn.', en: 'Release faded ties gracefully so both hearts can finally breathe free.' },
      ],
    ],
  },
  {
    topicKey: 'study',
    keywords: ['học tập', 'trì hoãn', 'tập trung', 'thi cử', 'tự học', 'kỷ luật'],
    author: '— Góc Tự Học',
    hooks: [
      'BỎ ĐIỆN THOẠI XUỐNG 60 PHÚT, ĐIỂM SỐ VÀ TƯƠNG LAI SẼ KHÁC HẲN',
      'CÁCH VƯỢT QUA BỆNH TRÌ HOÃN KHI NGỒI VÀO BÀN HỌC',
      'LƯỜI BIẾNG MỘT CHÚT THÌ THOẢI MÁI, NHƯNG HỐI HẬN LÂU LẮM',
      'ĐỪNG ĐỢI NƯỚC ĐẾN CHÂN MỚI NHẢY KHI KỲ THI ĐANG TỚI GẦN',
      'MỘT GIỜ TẬP TRUNG SÂU BẰNG NĂM GIỜ NGỒI VỪA HỌC VỪA LƯỚT MẠNG',
      'CỐ GẮNG HÔM NAY ĐỂ SAU NÀY KHÔNG PHẢI NÓI HAI CHỮ GIÁ NHƯ',
    ],
    slots: [
      [
        { vi: 'Ngồi vào bàn học lúc tám giờ, nhưng tám giờ rưỡi vẫn còn đang *lướt điện thoại*.', en: 'You sit at your desk at eight, yet by eight-thirty you are still scrolling.' },
        { vi: 'Cứ tự nhủ xem nốt video này rồi học, thoắt cái đồng hồ đã sang *nửa đêm*.', en: 'You promise just one more short video, and suddenly midnight arrives.' },
        { vi: 'Trì hoãn cho bạn cảm giác dễ chịu trong năm phút, nhưng để lại *lo âu* cả tuần.', en: 'Procrastination buys five easy minutes at the price of week-long dread.' },
      ],
      [
        { vi: 'Lượng kiến thức càng chất đống, bạn càng sợ mở vở ra đối mặt với *thực tại*.', en: 'The higher unread notes pile up, the harder it feels to open page one.' },
        { vi: 'Học ba tiếng mà mắt liếc thông báo liên tục thì đầu óc chẳng nhớ được *bao nhiêu*.', en: 'Three hours beside buzzing alerts teach less than thirty quiet minutes.' },
        { vi: 'Nhiều người không hề kém thông minh, chỉ thua chính thói quen *mất tập trung*.', en: 'Most learners lack neither talent nor brains—only uninterrupted focus.' },
      ],
      [
        { vi: 'Bí quyết đơn giản nhất là [ngừng 0.5s] đừng chờ có hứng, hãy làm đúng *năm phút* đầu.', en: 'Forget waiting for a spark—simply commit to five honest minutes right now.' },
        { vi: 'Khi đã qua được năm phút mở đầu [ngừng 0.5s] não bộ tự nhiên đi vào *guồng quay*.', en: 'Once you cross those first five minutes, momentum carries you gently.' },
        { vi: 'Bỏ điện thoại ra khỏi tầm mắt [ngừng 0.5s] thế giới học tập tự nhiên *yên tĩnh* lạ thường.', en: 'Move your phone out of sight, and focus returns far faster than expected.' },
      ],
      [
        { vi: 'Chia bài lớn thành từng phần *nhỏ xíu* kéo dài hai mươi lăm phút rồi nghỉ ngắn.', en: 'Slice heavy chapters into clean twenty-five-minute blocks with brief breaks.' },
        { vi: 'Ghi chép lại bằng *ngôn ngữ* của chính mình thay vì chỉ chép máy móc từng dòng.', en: 'Rewrite key ideas in your own words instead of copying blindly.' },
        { vi: 'Mỗi lần tự giải xong một bài khó, cảm giác tự tin trong bạn *tăng lên* rõ rệt.', en: 'Every tough problem solved builds quiet, lasting confidence.' },
      ],
      [
        { vi: 'Đừng học vì sợ bị mắng, hãy học để mở rộng *lựa chọn* cho tương lai của bạn.', en: 'Study not out of fear, but to buy wider freedom for your future self.' },
        { vi: 'Mồ hôi trên trang sách hôm nay rẻ hơn rất nhiều so với *nước mắt* tiếc nuối mai sau.', en: 'Sweat poured over books today costs far less than regret tomorrow.' },
        { vi: 'Ngủ đủ giấc để não bộ ghi nhớ sâu hơn thay vì *thức trắng* cày vội trước giờ thi.', en: 'Sleep deeply so memory sticks rather than cramming exhausted all night.' },
      ],
      [
        { vi: 'Không cần học mười tiếng một ngày, chỉ cần *đều đặn* hai tiếng tập trung tuyệt đối.', en: 'Consistency beats burnout—two focused hours daily transform everything.' },
        { vi: 'Đóng hết tab giải trí lại, bật một bản nhạc không lời dịu nhẹ và *bắt đầu* ngay.', en: 'Close distracting tabs, turn on soft focus audio, and begin now.' },
        { vi: 'Kẻ thù lớn nhất trên bàn học là sự *nuông chiều* bản thân quá dễ dãi.', en: 'Your toughest rival at the desk is negotiating too softly with distraction.' },
      ],
      [
        { vi: 'Hôm nay hoàn thành xong mục tiêu nhỏ, tối đi ngủ bạn sẽ thấy cực kỳ *tự hào*.', en: 'Finish one clear target today and fall asleep proud tonight.' },
        { vi: 'Cố lên thêm một chút nữa, phiên bản *giỏi giang* ngày mai đang chờ bạn tạo nên.', en: 'Keep pushing gently—your sharper future self depends on tonight.' },
        { vi: 'Kiến thức là tài sản duy nhất không ai có thể *lấy mất* khỏi đầu bạn được.', en: 'Knowledge remains the one treasure nobody can ever take away from you.' },
      ],
      [
        { vi: 'Chúc bạn buổi học hôm nay tràn đầy *tập trung* và đạt kết quả như ý nhé.', en: 'Wishing you deep focus today and results that reward every hour.' },
        { vi: 'Đặt tay lên trang sách và viết tiếp *ước mơ* của riêng bạn ngay bây giờ.', en: 'Rest your hand on the page and write your next chapter right now.' },
        { vi: 'Thành công luôn mỉm cười với người *kiên trì* ở lại bàn học lâu hơn một chút.', en: 'Success quietly greets those who stay steady just a little longer.' },
      ],
    ],
  },
  {
    topicKey: 'silent-pain',
    keywords: ['suy', 'cố tỏ ra ổn', 'mạnh mẽ', 'tổn thương', 'nước mắt', 'mệt nhoài'],
    author: '— Góc Tâm Trạng Suy',
    hooks: [
      'NGOÀI MẶT CƯỜI NÓI BÌNH THƯỜNG, NHƯNG BÊN TRONG ĐÃ MỆT NHOÀI',
      '6 CẢM GIÁC CỦA NGƯỜI LUÔN PHẢI CỐ TỎ RA MẠNH MẼ',
      'ĐÁNG SỢ NHẤT KHÔNG PHẢI KHÓC LỚN, MÀ LÀ IM LẶNG CHỊU ĐỰNG',
      'GỒNG MÌNH CỐ ỔN QUÁ LÂU, ĐẾN LÚC MUỐN YẾU ĐUỐI CŨNG KHÔNG BIẾT TỰA VÀO AI',
      'CÓ NHỮNG NỖI BUỒN CHẲNG THỂ KỂ CÙNG AI NGOÀI BÓNG TỐI',
      'MỆT RỒI THÌ CỨ KHÓC ĐI, ĐỪNG CỐ GỒNG NỮA',
    ],
    slots: [
      [
        { vi: 'Có những ngày người ngoài nhìn vào tưởng bạn vô tư lắm, đâu ai biết bạn *mệt* đến nhường nào.', en: 'From outside you look carefree, while inside you barely hold everything together.' },
        { vi: 'Bạn luôn đóng vai người *lắng nghe* chữa lành cho bao người, còn nỗi đau mình thì giấu kín.', en: 'You listen warmly to everyone’s pain while hiding your own cracks quietly.' },
        { vi: 'Tin nhắn hỏi thăm tới, bạn vẫn gõ hai chữ "mình *ổn*" dù mắt đang cay xè.', en: 'When someone asks how you are, you type "I’m fine" through stinging eyes.' },
      ],
      [
        { vi: 'Chẳng phải bạn thích giấu giếm [ngừng 0.5s] chỉ là nói ra sợ thành *gánh nặng* cho ai.', en: 'You do not hide out of pride—you simply hate burdening anyone else.' },
        { vi: 'Càng lớn càng thấy chuyện buồn khó mà *kể lể*, vì ai cũng bận lo phần đời họ.', en: 'Growing up teaches you to swallow sorrow because everyone carries their own.' },
        { vi: 'Lâu dần bạn quên mất cảm giác được *dựa dẫm* vào một ai đó thật sự an toàn.', en: 'Slowly you forget what it feels like to lean safely on another soul.' },
      ],
      [
        { vi: 'Tổn thương nhất không phải lúc người ta mắng nhiếc [ngừng 0.6s] mà là lúc chẳng ai *nhận ra* bạn đang vỡ.', en: 'Deepest hurt comes not from shouting, but when nobody notices you breaking quietly.' },
        { vi: 'Cả ngày bận rộn chạy theo công việc [ngừng 0.5s] chỉ đợi về phòng đóng cửa mới dám *thở dài*.', en: 'Busy all day smiling on cue, waiting for a locked door just to exhale.' },
        { vi: 'Đêm mưa nghe một bài nhạc buồn [ngừng 0.6s] bao nhiêu kiên cường cả tuần bỗng *sụp đổ*.', en: 'One rainy midnight song can undo an entire week of careful armor.' },
      ],
      [
        { vi: 'Bạn mạnh mẽ quá lâu rồi, mạnh đến mức ai cũng nghĩ bạn *chẳng biết đau* là gì.', en: 'You wore armor for so long that people forgot your heart bruises too.' },
        { vi: 'Sự ấm ức tích tụ từng chút một giống như ly nước đầy chỉ chờ *một giọt* tràn ly.', en: 'Swallowed aches fill quietly like a glass waiting for one final drop.' },
        { vi: 'Đôi lúc chỉ mong có một người không cần hỏi han nhiều, chỉ lặng lẽ *ôm* mình thật chặt.', en: 'Sometimes all you crave is one quiet hug with zero questions asked.' },
      ],
      [
        { vi: 'Nhưng bạn à, yếu đuối một chút không hề làm mất đi *giá trị* kiên cường của bạn.', en: 'Yet breaking down briefly never erases all the strength inside you.' },
        { vi: 'Cơ thể và trái tim đều cần có lúc được *nghỉ ngơi*, tháo bỏ lớp giáp nặng nề xuống.', en: 'Your tired heart deserves nights off from guarding the whole world.' },
        { vi: 'Đừng tự trách mình vì hôm nay không thể *cười tươi* như mọi khi nữa.', en: 'Stop blaming yourself for running out of forced smiles today.' },
      ],
      [
        { vi: 'Nếu muốn khóc, hãy cứ khóc thật to dưới tiếng *mưa* hoặc trong căn phòng tối.', en: 'If tears press behind your eyes, let them fall cleanly without shame.' },
        { vi: 'Nước mắt rơi xuống không phải thua cuộc, mà là cách trái tim *rửa trôi* bớt bụi mờ.', en: 'Tears are not defeat; they are how a heavy heart washes clean.' },
        { vi: 'Hãy viết những điều không thể nói thành lời ra trang giấy rồi *gấp* thật gọn lại.', en: 'Pour unspoken heaviness onto paper so your chest can breathe lighter.' },
      ],
      [
        { vi: 'Ngoài kia có lạnh nhạt đến đâu, bạn vẫn phải tự *thương lấy* chính mình trước tiên.', en: 'No matter how cold the crowd feels, stay gentle toward yourself first.' },
        { vi: 'Đêm nay cứ thả lỏng hết đi, để ngày mai trái tim được *hồi sinh* nhẹ nhõm.', en: 'Release every heavy weight tonight so tomorrow feels softer inside.' },
        { vi: 'Rồi sẽ có một bàn tay đủ ấm nhận ra những *vết xước* sau nụ cười của bạn.', en: 'One day warm eyes will see past your smile and care gently.' },
      ],
      [
        { vi: 'Thương bạn nhiều lắm, người luôn *cố tỏ ra ổn* giữa những ngày giông tố.', en: 'Sending warmth to you, who kept smiling steadily through quiet storms.' },
        { vi: 'Ngủ một giấc thật ngon nhé, mọi ấm ức rồi sẽ theo *đêm dài* trôi qua.', en: 'Rest deeply tonight; even this ache will soften with time.' },
        { vi: 'Chỉ cần còn thở nhẹ nhàng, mọi vết thương rồi sẽ hóa thành *bản lĩnh*.', en: 'Keep breathing softly—every scar is slowly turning into quiet grace.' },
      ],
    ],
  },
  {
    topicKey: 'unrequited',
    keywords: ['suy', 'đơn phương', 'thương thầm', 'người đến sau', 'tin nhắn', 'lỡ nhịp'],
    author: '— Trạm Suy Đơn Phương',
    hooks: [
      'CẢM GIÁC ĐAU NHẤT LÀ THƯƠNG MỘT NGƯỜI CHỈ COI MÌNH LÀ BẠN',
      '6 KHOẢNH KHẮC TỦI THÂN CỦA NGƯỜI YÊU ĐƠN PHƯƠNG',
      'ĐỨNG NGAY BÊN CẠNH MÀ CHẲNG ĐỦ TƯ CÁCH ĐỂ NẮM TAY',
      'CHỜ MỘT TIN NHẮN ĐẾN MỨC NGỦ QUÊN LÚC NÀO KHÔNG HAY',
      'THƯƠNG THẦM MỘT NGƯỜI ĐỂ RỒI TỰ LÀM ĐAU CHÍNH MÌNH',
      'HỌ KHÔNG SAI, CHỈ LÀ TRÁI TIM MÌNH LỠ NHỊP MỘT MÌNH',
    ],
    slots: [
      [
        { vi: 'Yêu đơn phương là khi điện thoại rung lên, tim đập nhanh chỉ mong *tên người ấy* hiện ra.', en: 'Unrequited love means your pulse jumps at every buzz hoping it is their name.' },
        { vi: 'Mỗi bài nhạc buồn trên mạng nghe qua đều vô thức *ghép hình* bóng dáng của họ vào.', en: 'Every quiet love song somehow writes their face between its lines.' },
        { vi: 'Bạn cố tình đi ngang qua lớp hay ghé quán quen chỉ để nhìn thấy *nụ cười* ba giây.', en: 'You walk past familiar corners just to catch three seconds of their smile.' },
      ],
      [
        { vi: 'Trong danh bạ có hàng trăm số, nhưng buồn nhất là không dám *gọi* cho một người.', en: 'Hundreds of contacts sit in your phone, yet one name remains untouchable.' },
        { vi: 'Nhắn cho họ lúc mười giờ tối, nửa đêm vẫn mở màn hình xem đã *đọc* hay chưa.', en: 'Messaging at ten, checking past midnight whether they have seen it yet.' },
        { vi: 'Họ chỉ nhắn vài chữ xã giao thôi mà đủ khiến bạn *vui* cả tuần chẳng ngủ.', en: 'Two polite lines from them keep your foolish hope warm all week.' },
      ],
      [
        { vi: 'Tủi thân nhất là [ngừng 0.6s] khi họ buồn tìm bạn tâm sự, còn lúc vui họ chạy về *bên ai*.', en: 'Hardest of all: they lean on you when sad, then run back to someone else.' },
        { vi: 'Bạn ngồi nghe họ kể về người họ thích [ngừng 0.6s] tim nhói lên mà miệng vẫn *cười* góp ý.', en: 'Listening as they gush over another person, hiding a quiet knife in your chest.' },
        { vi: 'Khoảng cách xa nhất không phải nghìn cây số, mà là đứng ngay cạnh vẫn chỉ là *bạn thân*.', en: 'Furthest miles are standing shoulder to shoulder while stuck as only friends.' },
      ],
      [
        { vi: 'Đôi khi bạn tự hỏi mình kém cỏi ở điểm nào mà trái tim họ *chưa từng* hướng về.', en: 'Sometimes you quietly wonder what is missing in you for them never to look.' },
        { vi: 'Thực ra bạn không hề thiếu sót, chỉ là trái tim người ta vốn *khóa cửa* với bạn rồi.', en: 'Nothing is wrong with you; some doors simply stay locked from inside.' },
        { vi: 'Không thể bắt một người ép mình *rung động* bằng sự chân thành đơn độc của bạn.', en: 'Sincerity alone can never force another heart to beat in return.' },
      ],
      [
        { vi: 'Thương một người không thuộc về mình mệt mỏi như giữ *hạt cát* trong lòng bàn tay.', en: 'Holding onto someone unreturned aches like clenching dry sand tight.' },
        { vi: 'Càng giữ chặt càng chảy đi mất, càng *hy vọng* nhiều càng dễ vỡ tan.', en: 'The tighter you cling, the deeper hope cuts when reality answers.' },
        { vi: 'Sự nhiệt tình không được hồi đáp lâu ngày sẽ tự biến thành *tự ti*.', en: 'Unanswered devotion slowly wears down your own gentle confidence.' },
      ],
      [
        { vi: 'Đến một lúc nào đó, bạn sẽ mệt đến mức muốn *cất gọn* tình cảm ấy lại.', en: 'Eventually exhaustion wins, and you fold that unspoken love away cleanly.' },
        { vi: 'Hãy dừng việc kiểm tra trạng thái hoạt động của người không còn *nhắn* cho mình.', en: 'Stop watching green online dots for someone who rarely reaches out.' },
        { vi: 'Trả lại cho họ sự tự do, cũng là trả lại cho chính bạn *giấc ngủ* yên bình.', en: 'Grant them quiet freedom, and reclaim your own peaceful nights.' },
      ],
      [
        { vi: 'Một ngày nào đó bạn sẽ quay đầu lại và thấy thật *dũng cảm* vì từng yêu hết lòng.', en: 'One day you will look back with grace on how earnestly you cared.' },
        { vi: 'Tình yêu đúng nghĩa không bắt bạn phải *đứng chờ* ngoài cửa mãi như thế đâu.', en: 'Real love never leaves you standing cold outside closed doors forever.' },
        { vi: 'Hãy yêu lấy bản thân đủ đầy để chờ người *trân trọng* trái tim này.', en: 'Guard this faithful heart for someone who chooses you without hesitation.' },
      ],
      [
        { vi: 'Cảm ơn đã đi qua thanh xuân của nhau, dù chỉ là một *chuyến tàu* lỡ nhịp.', en: 'Thankful our paths crossed softly, even as trains heading different ways.' },
        { vi: 'Đóng lại đoạn đơn phương này thôi, ngoài kia còn người *đợi* thương bạn thật lòng.', en: 'Close this one-sided chapter gently; someone real is waiting to love you back.' },
        { vi: 'Bạn xứng đáng được là *ưu tiên* duy nhất, không phải phương án dự phòng.', en: 'You deserve to be someone’s first choice, never a quiet backup.' },
      ],
    ],
  },
  {
    topicKey: 'nostalgia',
    keywords: ['suy', 'hoài niệm', 'ngày xưa', 'người dưng', 'kỷ niệm', 'mùa mưa'],
    author: '— Mùa Ký Ức',
    hooks: [
      'BUỒN NHẤT LÀ NHỮNG NGƯỜI TỪNG RẤT THÂN NAY HÓA NGƯỜI DƯNG',
      'CHỢT NHỚ VỀ MỘT PHIÊN BẢN NGÀY XƯA TỪNG RẤT VÔ TƯ',
      'KỶ NIỆM ĐẸP NHẤT CŨNG LÀ THỨ LÀM TIM NHÓI NHẤT KHI MƯA VỀ',
      'THỨ ĐÃ QUA KHÔNG THỂ QUAY LẠI, CHỈ CÒN NẰM TRONG ẢNH CŨ',
      'CÓ NHỮNG CUỘC HẸN HỨA ĐI CÙNG NHAU CẢ ĐỜI NHƯNG LẠI DỪNG GIỮA CHỪNG',
      'THỜI GIAN LẤY ĐI NHIỀU THỨ QUÁ PHẢI KHÔNG',
    ],
    slots: [
      [
        { vi: 'Chiều nay trời đổ mưa rào, tự nhiên lại *nhớ* mùi hương của một mùa hè nhiều năm trước.', en: 'Sudden afternoon rain brings back the scent of a summer years ago.' },
        { vi: 'Có những bài hát bật lên một giây đã kéo cả *mảng ký ức* cũ ùa về trước mắt.', en: 'One second of an old song pulls an entire forgotten year back alive.' },
        { vi: 'Lướt thư viện ảnh cũ thấy nụ cười thuở ấy *rạng rỡ* và vô tư đến lạ.', en: 'Old camera rolls show a younger smile brighter and lighter than today.' },
      ],
      [
        { vi: 'Ngày xưa từng hứa đi qua bao mùa nắng gió vẫn *kể cho nhau* nghe mọi chuyện.', en: 'We once promised through every season we would still tell each other everything.' },
        { vi: 'Vậy mà chẳng cần một trận cãi vã lớn nào [ngừng 0.5s] cả hai cứ *nhạt* dần rồi im bặt.', en: 'Yet without one grand fight, we simply faded until silence replaced us.' },
        { vi: 'Giờ trên mạng vẫn kết bạn với nhau, nhưng có chuyện gì cũng không dám *gõ tên* nữa.', en: 'Still connected online, yet strangers to each other’s real daily life.' },
      ],
      [
        { vi: 'Đau lòng nhất khi hoài niệm [ngừng 0.6s] là bạn biết *cảnh cũ* còn đó nhưng người xưa đã khác.', en: 'The quiet sting of nostalgia is seeing old places stay while old hearts changed.' },
        { vi: 'Món ăn năm xưa từng cùng nhau đứng chờ cả tiếng [ngừng 0.5s] nay đi ăn một mình chẳng thấy *ngon*.', en: 'Street food we once queued happily for tastes strangely hollow alone.' },
        { vi: 'Hóa ra thời gian đổi thay nhanh hơn mọi lời *hứa hẹn* tuổi trẻ.', en: 'Time shifts faster than any earnest promise made in youth.' },
      ],
      [
        { vi: 'Chúng ta đều lớn lên, bận rộn hơn, điềm tĩnh hơn nhưng cũng *khép lòng* hơn trước.', en: 'We grew older, busier, calmer—yet somehow more guarded than before.' },
        { vi: 'Những người từng nắm tay đi qua dông bão thanh xuân lại hóa *người qua đường* tuổi trưởng thành.', en: 'Companions from stormy youth slowly turn into passing acquaintances.' },
        { vi: 'Không ai sai cả, chỉ là mỗi người đều phải chọn *con đường* phù hợp cho riêng mình.', en: 'Nobody was the villain; life simply handed each heart different roads.' },
      ],
      [
        { vi: 'Nếu cho quay lại một buổi chiều năm ấy, có lẽ ta sẽ *trân trọng* từng phút giây hơn.', en: 'If given one afternoon back then, we would hold every ordinary minute closer.' },
        { vi: 'Nhưng cuộc đời chỉ có vé *một chiều*, không có chuyến tàu nào quay ngược ga cũ.', en: 'Yet life issues only one-way tickets, never returning to old stations.' },
        { vi: 'Tiếc nuối quá lâu sẽ khiến ta bỏ lỡ vẻ đẹp của *hiện tại* đang nắm trong tay.', en: 'Dwelling too long in yesterday blinds you to today’s quiet gifts.' },
      ],
      [
        { vi: 'Hãy giữ những kỷ niệm đẹp như một *bức ảnh* quý trong ngăn kéo tâm hồn.', en: 'Keep golden memories like framed photographs inside a quiet drawer.' },
        { vi: 'Thỉnh thoảng lấy ra ngắm nhìn với nụ cười *dịu dàng* thay vì nước mắt hối tiếc.', en: 'Look back occasionally with a gentle smile instead of bitter tears.' },
        { vi: 'Dù giờ không còn chung lối, trong lòng vẫn chúc người ấy một đời *bình an*.', en: 'Even on separate roads now, quietly wish them a peaceful life.' },
      ],
      [
        { vi: 'Cảm ơn phiên bản *ngày xưa* đã sống hết mình, chân thành và không toan tính.', en: 'Thankful for that younger self who loved honestly without fear.' },
        { vi: 'Bây giờ hãy lau nhẹ hoài niệm đi, bước tiếp về phía *ánh sáng* đang chờ bạn.', en: 'Dust off yesterday gently now and keep walking toward warmer light.' },
        { vi: 'Những người mới xứng đáng vẫn đang ở đoạn đường *phía trước* đợi bạn gặp mặt.', en: 'New kindred hearts are already waiting ahead on the road.' },
      ],
      [
        { vi: 'Thanh xuân có thể đi qua, nhưng sự *ấm áp* từng trao nhau sẽ mãi ở lại.', en: 'Seasons fade quickly, yet genuine warmth shared once lasts forever.' },
        { vi: 'Chúc bạn giữa cuộc đời nhiều đổi thay vẫn giữ được một góc *ký ức* thật đẹp.', en: 'Amidst shifting years, keep one tender corner of memory unspoiled.' },
        { vi: 'Cảm ơn tất cả những cuộc gặp gỡ đã tô màu cho *cuộc đời* này.', en: 'Grateful for every passing encounter that painted life richer.' },
      ],
    ],
  },
  {
    topicKey: 'mood-storytelling',
    keywords: ['kể chuyện', 'tâm trạng', 'mood', 'storytelling', 'đêm mưa', 'chuyến xe'],
    author: '— Radio Tâm Trạng',
    hooks: [
      'CHUYỆN ĐÊM MUỘN: NGỒI TRÊN CHUYẾN XE BUÝT CUỐI CÙNG VỀ NHÀ',
      'QUÁN CÀ PHÊ GÓC PHỐ VÀ NHỮNG NGƯỜI NGỒI MỘT MÌNH NGÀY MƯA',
      'NẾU BẠN ĐANG NGHE ĐOẠN NÀY LÚC NỬA ĐÊM, XIN DỪNG LẠI MỘT NHỊP',
      'THÀNH PHỐ ĐÔNG ĐẾN THẾ, SAO VẪN CÓ NHỮNG CHIỀU LẠC LÕNG',
      'NHẬT KÝ NGÀY MƯA: KỂ CHO NHAU NGHE MỘT CHUYỆN BUỒN ĐẸP',
      'CÂU CHUYỆN NHỎ DÀNH CHO AI VỪA TRẢI QUA MỘT NGÀY DÀI MỆT MỎI',
    ],
    slots: [
      [
        { vi: 'Chín giờ tối, cơn mưa phùn nhẹ rơi ngoài cửa sổ quán nhỏ làm phố *vắng* hẳn đi.', en: 'At nine tonight, thin rain clears the avenue outside a warm corner café.' },
        { vi: 'Trên chuyến xe về muộn, ánh đèn vàng lướt qua khung kính như thước *phim cũ*.', en: 'Through the late train window, amber streetlamps slide past like old cinema.' },
        { vi: 'Có những buổi chiều tan làm chẳng muốn về vội, chỉ muốn ngồi *ngắm* trời chuyển tối.', en: 'Some evenings you linger outside after work just watching dusk settle slowly.' },
      ],
      [
        { vi: 'Bàn bên cạnh là một người trẻ ngồi nhìn cốc trà đã nguội suốt *nửa tiếng*.', en: 'Two tables away, someone stares into cooled tea for half an unhurried hour.' },
        { vi: 'Ngoài kia dòng người vẫn hối hả bấm còi, ai cũng vội vã trở về một *mái nhà*.', en: 'Outside, horns and footsteps hurry toward dozens of lighted windows.' },
        { vi: 'Tai nghe phát lại bản nhạc quen, từng giai điệu chậm rãi chạm vào *góc lòng*.', en: 'Earbuds replay an old familiar track that softens every tight thought.' },
      ],
      [
        { vi: 'Kể bạn nghe [ngừng 0.6s] ai giữa thành phố này cũng đang giấu một *nỗi niềm* chưa nói.', en: 'Truth is, nearly every passerby carries an unspoken chapter inside.' },
        { vi: 'Nhìn dáng vẻ điềm tĩnh kia [ngừng 0.5s] ít ai biết họ vừa bước qua một *biến cố* lớn.', en: 'Behind calm faces sit people who quietly survived storms last week.' },
        { vi: 'Một câu chuyện nhỏ trong đêm [ngừng 0.5s] đôi khi lại an ủi được rất nhiều *tâm hồn*.', en: 'Sometimes one quiet midnight story comforts hundreds of tired hearts.' },
      ],
      [
        { vi: 'Cô bán hàng đầu ngõ vẫn mỉm cười gói thêm chút hành dù trời đã *lạnh* buốt.', en: 'The street vendor still smiles packing warm soup despite the midnight chill.' },
        { vi: 'Chiếc điện thoại sáng lên tin nhắn của mẹ hỏi "con đã *ăn tối* chưa".', en: 'Your screen glows softly with one simple message from mom asking if you ate.' },
        { vi: 'Khoảnh khắc bình dị ấy chợt nhắc ta rằng mình chưa từng hoàn toàn *cô độc*.', en: 'Small ordinary warmth quietly reminds you that you are not alone.' },
      ],
      [
        { vi: 'Cuộc đời chẳng phải lúc nào cũng rực rỡ, có những đoạn chỉ toàn *màu xám* dịu.', en: 'Life is not always sunny highlights; some chapters arrive painted soft gray.' },
        { vi: 'Nhưng chính những ngày mưa rả rích lại giúp lòng người biết *trân quý* nắng mai.', en: 'Yet slow rainy seasons teach your heart how sweet sunlight feels afterward.' },
        { vi: 'Không cần phải gồng mình chạy nhanh nữa, cứ cho phép bản thân *chậm* lại một nhịp.', en: 'Stop forcing a sprint tonight—let your footsteps slow down naturally.' },
      ],
      [
        { vi: 'Gấp chiếc ô ướt lại bên cửa, pha một tách nước ấm cho đôi tay bớt *lạnh*.', en: 'Fold the wet umbrella by the door and warm your hands around tea.' },
        { vi: 'Viết vài dòng nhật ký cất hết mệt nhọc của ngày hôm nay vào *quá khứ*.', en: 'Leave today’s heavy errands on paper so your pillow stays light.' },
        { vi: 'Thả lỏng đôi vai, lắng nghe tiếng *mưa rơi* đều đặn ngoài mái hiên.', en: 'Drop your shoulders and listen to steady rain tapping the roof.' },
      ],
      [
        { vi: 'Ngày mai trời rồi sẽ hửng sáng, mọi chuyện rồi cũng tìm được *câu trả lời*.', en: 'Morning will clear the mist and bring calm answers in its own time.' },
        { vi: 'Cảm ơn bạn đã ở đây, cùng lắng nghe những mảnh *tâm sự* rất khẽ này.', en: 'Thank you for pausing here with me through these quiet thoughts.' },
        { vi: 'Mỗi câu chuyện đều có đoạn kết nhẹ nhàng nếu ta biết *dịu dàng* với mình.', en: 'Every heavy chapter softens once you show yourself some kindness.' },
      ],
      [
        { vi: 'Chúc bạn một đêm thật *êm*, tắt đèn đi ngủ và mơ một giấc mơ bình yên.', en: 'Sleep deeply tonight, turn down the lamp, and drift into gentle rest.' },
        { vi: 'Hẹn gặp lại bạn ở câu chuyện tiếp theo của những *đêm đầy tâm trạng*.', en: 'Until the next quiet story on a soft, reflective night.' },
        { vi: 'Bình yên ở ngay đây, ngay trong *khoảnh khắc* bạn chịu lắng nghe chính mình.', en: 'Peace lives right here, the moment you finally listen to your own breath.' },
      ],
    ],
  },
  {
    topicKey: 'unfinished-love',
    keywords: ['dang dở', 'tình cảm', 'lỡ hẹn', 'sai thời điểm', 'tương lai', 'suy'],
    author: '— Góc Dang Dở',
    hooks: [
      'CHÚNG TA ĐÃ TỪNG HỨA RẤT NHIỀU, CHỈ TIẾC LÀ DỪNG LẠI QUÁ SỚM',
      'ĐAU NHẤT KHÔNG PHẢI CHƯA TỪNG YÊU, MÀ LÀ TÌNH CẢM CÒN DANG DỞ',
      'ĐÚNG NGƯỜI NHƯNG SAI THỜI ĐIỂM: LỜI HẸN CHƯA KỊP THÀNH HÌNH',
      'CÓ NHỮNG ĐOẠN TÌNH CẢM CHẲNG THỂ GỌI TÊN, CHỈ BIẾT CẤT VÀO KÝ ỨC',
      'NHỮNG CHUYẾN ĐI HỨA CÙNG NHAU NAY CHỈ CÒN MỘT NGƯỜI TỰ ĐI',
      'TÌNH CẢM DANG DỞ MỚI LÀ THỨ LÀM NGƯỜI TA NHỚ SUỐT CẢ THANH XUÂN',
    ],
    slots: [
      [
        { vi: 'Đau lòng nhất trong tình cảm không phải lúc cãi vã, mà là những điều còn *dang dở*.', en: 'What lingers sharpest in love is rarely anger—it is everything left unfinished.' },
        { vi: 'Hai đứa từng lưu sẵn danh sách hàng chục quán ngon hẹn cuối tuần *cùng đi*.', en: 'You saved lists of cozy places to try together that neither ever visited.' },
        { vi: 'Cả hai đều thương nhau thật lòng, nhưng cuộc sống lại đẩy hai người *rẽ hướng*.', en: 'Both hearts cared earnestly, yet timing gently pulled the roads apart.' },
      ],
      [
        { vi: 'Cuốn sách mua chung mới đọc được nửa quyển đã không còn ai *đọc tiếp*.', en: 'A shared book stops midway on shelf, its second half never read aloud.' },
        { vi: 'Chuyến du lịch lên lịch từ mùa thu năm ngoái mãi mãi chỉ nằm trên *bản nháp*.', en: 'Trips planned back in autumn stay frozen forever inside draft notes.' },
        { vi: 'Thương một người vào đúng lúc bản thân còn quá *non nớt* chẳng biết cách giữ.', en: 'Loving deeply before either heart learned patience leaves gentle scars.' },
      ],
      [
        { vi: 'Người ta bảo [ngừng 0.6s] thứ không trọn vẹn mới là thứ khiến ta *nhớ* cả đời.', en: 'Unfinished melodies echo longest precisely because their last note never fell.' },
        { vi: 'Chính vì chưa kịp ghét nhau [ngừng 0.5s] nên mỗi lần nhớ lại càng thấy *tiếc nuối*.', en: 'Leaving without bitterness makes every memory twice as bittersweet.' },
        { vi: 'Lời hẹn "đợi anh vững vàng hơn" cuối cùng chẳng thắng nổi *thời gian* đổi thay.', en: 'Promises to wait for steadier years sometimes lose to shifting seasons.' },
      ],
      [
        { vi: 'Thỉnh thoảng đi qua ngã tư cũ, vẫn thấy bóng dáng hai đứa đứng *chờ đèn đỏ* năm nào.', en: 'Familiar corners still hold ghosts of two kids waiting calmly for green lights.' },
        { vi: 'Trong ngăn tủ vẫn còn chiếc vé xem phim bạc màu của một *buổi tối* thật đẹp.', en: 'A faded movie ticket still remembers one evening when everything felt possible.' },
        { vi: 'Hóa ra cái kết buồn nhất không phải chia tay vì hết yêu, mà là *bất lực* buông tay.', en: 'Saddest endings arrive not from empty hearts, but from helpless timing.' },
      ],
      [
        { vi: 'Nhưng rồi thời gian dạy ta rằng không phải mọi cuộc gặp đều có *đích đến* chung.', en: 'Yet years teach that not every loving meeting shares one final destination.' },
        { vi: 'Có những người xuất hiện chỉ để dạy ta biết thế nào là *rung động* đầu đời.', en: 'Some people arrive merely to teach your heart how to feel alive.' },
        { vi: 'Đừng trách mình ngày xưa ngây ngô, lúc ấy cả hai đều đã cố *hết sức* rồi.', en: 'Never blame your younger self—back then you loved as wisely as you knew.' },
      ],
      [
        { vi: 'Gấp lại những lời hứa chưa kịp thực hiện vào một góc thật *dịu dàng*.', en: 'Fold unspoken promises gently away without letting them poison today.' },
        { vi: 'Đừng để một chuyện tình dang dở đóng cửa trái tim bạn với *hạnh phúc* mới.', en: 'Do not let one half-told chapter lock the door against warmer tomorrows.' },
        { vi: 'Giữ lại phần ký ức đẹp nhất, còn nỗi buồn xin trả lại cho *năm tháng* cũ.', en: 'Keep only the tenderness; hand the heaviness back to yesterday.' },
      ],
      [
        { vi: 'Nếu có gặp lại nhau giữa dòng đời tấp nập, hãy mỉm cười thay cho lời *chào*.', en: 'If paths ever cross again in a busy street, offer one kind smile.' },
        { vi: 'Rồi ai cũng sẽ tìm thấy một người viết tiếp những chương *trọn vẹn* hơn.', en: 'Both hearts deserve someone ready to write full, steady chapters ahead.' },
        { vi: 'Đoạn đường dang dở ấy đã hoàn thành sứ mệnh làm bạn *trưởng thành*.', en: 'Even unfinished roads quietly finished shaping who you became.' },
      ],
      [
        { vi: 'Cảm ơn vì đã từng là *thanh xuân* đẹp đẽ dù chẳng thể đi đến cuối con đường.', en: 'Thankful you were once my brightest season, even without forever.' },
        { vi: 'Tạm biệt những lời hẹn cũ, mình bước tiếp về phía *bình yên* mới thôi.', en: 'Goodbye to old promises—step softly forward into fresher light.' },
        { vi: 'Chúc cả hai sau này đều tìm được người *nắm tay* chẳng bao giờ buông.', en: 'May both of us find hands someday that never let go midway.' },
      ],
    ],
  },
  {
    topicKey: 'quiet-letting-go',
    keywords: ['buông bỏ', 'lặng lẽ', 'im lặng', 'rời đi', 'tự trọng', 'suy'],
    author: '— Lặng Lẽ Buông Tay',
    hooks: [
      'BUÔNG BỎ ĐAU NHẤT LÀ KHÔNG CHẶN SỐ, KHÔNG CÃI VÃ, CHỈ LẶNG LẼ RỜI ĐI',
      'KHI MỘT NGƯỜI THẬT SỰ MUỐN BUÔNG, HỌ SẼ KHÔNG NÓI MỘT LỜI NÀO NỮA',
      'IM LẶNG RỜI ĐI LÀ SỰ PHẢN KHÁNG DỊU DÀNG NHẤT CỦA NGƯỜI TỪNG THƯƠNG',
      'ĐỪNG ĐỢI ĐẾN LÚC BỊ ĐẨY RA MỚI BIẾT ĐƯỜNG TỰ BƯỚC LUI',
      'CÁCH KẾT THÚC ĐẸP NHẤT LÀ LẶNG LẼ TRẢ LẠI BÌNH YÊN CHO NHAU',
      'BUÔNG TAY TRONG TĨNH LẶNG ĐỂ GIỮ LẠI LÒNG TỰ TRỌNG CUỐI CÙNG',
    ],
    slots: [
      [
        { vi: 'Có một kiểu buông bỏ chẳng hề ồn ào, chẳng nước mắt, chỉ là *lặng lẽ* rút lui.', en: 'There is a quiet kind of letting go—no shouting, no drama, just stepping back.' },
        { vi: 'Khi còn hy vọng bạn còn giải thích, khi hết hy vọng rồi bạn chọn *im lặng*.', en: 'While hope still breathes you argue; once hope fades, you simply grow quiet.' },
        { vi: 'Không cần xóa ảnh hay chặn tin nhắn, chỉ là không còn muốn *làm phiền* nhau nữa.', en: 'No blocking needed—simply losing the urge to knock on closed doors.' },
      ],
      [
        { vi: 'Bạn từng thức đợi câu trả lời suốt nhiều giờ, nay thấy tin nhắn trễ cũng chẳng *buồn*.', en: 'Hours once spent waiting for replies now pass without a single sting.' },
        { vi: 'Đã từng bao lần tự hạ cái tôi xuống chỉ để giữ một mối quan hệ *lỏng lẻo*.', en: 'You lowered your pride countless times to hold onto fraying threads.' },
        { vi: 'Đến lúc nhận ra mọi nhiệt tình chỉ đi từ *một phía*, lòng tự khắc nguội lạnh.', en: 'Once you see every effort runs one-way, warmth naturally cools down.' },
      ],
      [
        { vi: 'Thật ra [ngừng 0.6s] người buông tay trong lặng lẽ là người đã *thương* nhiều nhất.', en: 'Usually whoever leaves silently was the one who fought longest before walking.' },
        { vi: 'Họ rời đi không phải vì hết tình [ngừng 0.5s] mà vì thấy mình *dư thừa* trong đời ai.', en: 'They step away not from lack of care, but from feeling unchosen.' },
        { vi: 'Không oán không hận [ngừng 0.5s] chỉ là không muốn tự làm *đau* trái tim này thêm nữa.', en: 'Zero hatred remains—only quiet refusal to keep bruising yourself.' },
      ],
      [
        { vi: 'Bớt đi một cuộc gọi, bớt đi một lần chờ đợi, thế giới tự nhiên *yên ả* lạ thường.', en: 'One less call, one less midnight wait, and the room turns peaceful again.' },
        { vi: 'Không cần phải thông báo với ai rằng hôm nay mình quyết định *dừng lại*.', en: 'You owe nobody an announcement when you quietly decide you are done.' },
        { vi: 'Lặng lẽ thu hồi lại toàn bộ sự quan tâm từng trao đi không chút *tính toán*.', en: 'Gently gather back all the tenderness you poured out unreturned.' },
      ],
      [
        { vi: 'Người trân trọng bạn sẽ nhận ra ngay khoảng trống khi bạn *ngừng* chủ động.', en: 'Someone who values you notices immediately the moment you pull back.' },
        { vi: 'Còn người vô tâm sẽ thậm chí chẳng hề hay biết bạn đã *rời đi* từ lúc nào.', en: 'Someone indifferent barely realizes when you quietly slipped away.' },
        { vi: 'Dù thế nào đi nữa, sự im lặng của bạn cũng đã trả lời hết *mọi thứ* rồi.', en: 'Either way, your calm silence already delivers every answer needed.' },
      ],
      [
        { vi: 'Giữ lại chút kiêu hãnh cho chính mình chính là món quà *tử tế* nhất lúc này.', en: 'Keeping your quiet dignity intact is the kindest gift right now.' },
        { vi: 'Bắt đầu lại thói quen ngủ sớm, đọc sách và chăm sóc lại *nụ cười* của mình.', en: 'Return to early sleep, quiet mornings, and tending your own smile.' },
        { vi: 'Khoảng trống sau khi buông tay sẽ nhanh chóng được lấp đầy bằng *bình yên*.', en: 'Empty spaces left after letting go soon fill softly with relief.' },
      ],
      [
        { vi: 'Rồi bạn sẽ thấy nhẹ nhõm biết bao khi không còn phải *chờ đợi* một người.', en: 'Soon you will marvel at how light days feel without endless waiting.' },
        { vi: 'Buông bỏ trong lặng lẽ không phải là thua cuộc, mà là bạn đã *tốt nghiệp* bài học.', en: 'Walking away quietly is not defeat—it is graduating from an old lesson.' },
        { vi: 'Cảm ơn bản thân vì cuối cùng cũng chịu *cứu lấy* trái tim mình.', en: 'Thank yourself for finally choosing to rescue your own gentle heart.' },
      ],
      [
        { vi: 'Đi nhẹ nhàng nhé, để quá khứ ngủ yên và tương lai được *tươi sáng* hơn.', en: 'Step away softly so yesterday rests and tomorrow shines cleaner.' },
        { vi: 'Từ nay về sau, hãy chỉ ở lại nơi mà sự có mặt của bạn được *nâng niu*.', en: 'From today onward, stay only where your presence is warmly cherished.' },
        { vi: 'Bình an thật sự đến ngay khoảnh khắc bạn *lặng lẽ* thả tay ra.', en: 'True peace arrives the very second your fingers gently let go.' },
      ],
    ],
  },
  {
    topicKey: 'time-nostalgia',
    keywords: ['thời gian', 'hoài niệm', 'tuổi thơ', 'năm tháng', 'trôi nhanh', 'suy'],
    author: '— Dòng Chảy Thời Gian',
    hooks: [
      'THỜI GIAN TRÔI NHANH ĐẾN MỨC CHƯA KỊP GIÀU ĐÃ THẤY TÓC CHA MẸ BẠC',
      'NHỮNG MÙA HÈ TUỔI THƠ KHÔNG BAO GIỜ QUAY TRỞ LẠI NỮA',
      'NGOẢNH ĐI NGOẢNH LẠI ĐÃ HẾT MỘT THẬP KỶ RỒI SAO',
      'THỜI GIAN LẤY ĐI NHIỀU THỨ, CHỈ ĐỂ LẠI NỖI NHỚ KHÔN NGUÔI',
      'CÓ NHỮNG BUỔI CHIỀU HOÀNG HÔN LÀM NGƯỜI TA NHỚ VỀ NGÀY XƯA ĐẾN LẠ',
      'SỐNG CHẬM LẠI MỘT CHÚT KẺO LỠ MẤT NHỮNG NGƯỜI THƯƠNG QUANH MÌNH',
    ],
    slots: [
      [
        { vi: 'Mới chớp mắt một cái mà tờ lịch trên tường đã sang năm *mới* từ bao giờ.', en: 'In a single blink, the wall calendar turned over into another year.' },
        { vi: 'Hồi nhỏ thấy một mùa hè dài vô tận, lớn lên một năm trôi qua chỉ như *một tuần*.', en: 'Childhood summers felt endless; adult years vanish like single weeks.' },
        { vi: 'Chiều muộn nghe tiếng ve hay ngửi mùi khói bếp bỗng nhớ *tuổi thơ* quay quắt.', en: 'Late cicadas or evening kitchen smoke pull childhood straight back to chest.' },
      ],
      [
        { vi: 'Chiếc xe đạp cũ dựng góc sân, con diều giấy năm nào nay đã *phủ bụi* thời gian.', en: 'Old bicycles by the porch and paper kites now rest beneath years of dust.' },
        { vi: 'Bạn bè thời đi học mỗi đứa một phương trời, Tết về chưa chắc *gặp mặt* đủ.', en: 'School friends scattered far; even holidays rarely gather everybody back.' },
        { vi: 'Cơn mưa rào tháng năm vẫn vậy, chỉ có những đứa trẻ tắm mưa năm ấy đã *lớn khôn*.', en: 'Summer downpours sound identical, yet those laughing kids grew tall.' },
      ],
      [
        { vi: 'Khoảnh khắc giật mình nhất [ngừng 0.6s] là thấy nếp nhăn trên *bàn tay* gầy của mẹ.', en: 'Sharpest jolt of time arrives noticing new lines across your mother’s hands.' },
        { vi: 'Ngày ta đủ khả năng mua món quà đắt [ngừng 0.5s] cha mẹ lại chẳng còn *ăn uống* được nhiều.', en: 'By the time you afford finer things, aging parents eat only little.' },
        { vi: 'Thời gian trôi nhanh quá [ngừng 0.5s] nhanh đến mức chẳng kịp nói hết lời *cảm ơn*.', en: 'Years slip past faster than half the gratitude we meant to speak.' },
      ],
      [
        { vi: 'Những tấm ảnh gia đình ngày xưa ngả vàng trở thành *báu vật* chẳng tiền nào mua nổi.', en: 'Faded family albums become treasures no fortune could ever buy back.' },
        { vi: 'Ai cũng từng có một phiên bản ngây ngô, tin rằng mình còn cả *trăm năm* phía trước.', en: 'Everyone once lived fearless, certain a hundred wide years waited ahead.' },
        { vi: 'Nhưng cuộc đời là những lần đếm ngược âm thầm sau mỗi mùa *hoa phượng* nở.', en: 'Yet every blooming summer quietly counts down chapters we cannot replay.' },
      ],
      [
        { vi: 'Ta không thể ngăn kim đồng hồ quay, nhưng ta có thể chọn cách *sống* từng giờ.', en: 'Nobody can pause the clock, yet we still choose how tenderly to spend today.' },
        { vi: 'Bớt ôm điện thoại lại một chút, dành một buổi tối ngồi ăn cơm *nói chuyện* với người nhà.', en: 'Set screens aside tonight and linger over dinner talking with family.' },
        { vi: 'Chụp thêm nhiều ảnh cùng người thân khi mọi người vẫn còn *khỏe mạnh* cười tươi.', en: 'Take ordinary photos together while everyone still smiles beside the table.' },
      ],
      [
        { vi: 'Hoài niệm thời gian không phải để buồn bã mãi, mà để biết *quý* giây phút hiện tại.', en: 'Remembering yesterday is meant less to grieve than to cherish right now.' },
        { vi: 'Đừng chờ đến khi rảnh rỗi hay giàu có mới gọi về hỏi thăm *cha mẹ* già.', en: 'Stop waiting for spare time or riches before phoning home.' },
        { vi: 'Mỗi buổi hoàng hôn đẹp hôm nay sẽ không bao giờ *lặp lại* y hệt ngày mai.', en: 'No evening sunset today ever repeats quite the same tomorrow.' },
      ],
      [
        { vi: 'Hãy sống sao cho sau này nhìn lại quá khứ vẫn mỉm cười thật *ấm áp*.', en: 'Live cleanly today so looking backward later always brings quiet warmth.' },
        { vi: 'Giữ lại trong tim một góc nhỏ cho những kỷ niệm *ngây thơ* nhất đời người.', en: 'Keep one sunlit corner inside for your simplest childhood memories.' },
        { vi: 'Trân trọng từng cái nắm tay, từng bữa cơm nóng khi vẫn còn *đủ mặt* người thương.', en: 'Hold every warm meal and embrace tightly while loved ones sit near.' },
      ],
      [
        { vi: 'Thời gian có thể làm phai màu mái tóc, nhưng không bao giờ xóa được *tình thương*.', en: 'Years may silver our hair, yet genuine love stays bright forever.' },
        { vi: 'Chậm lại một nhịp hôm nay nhé, để không bỏ lỡ những điều *quý giá* nhất.', en: 'Slow your pace slightly today so nothing priceless slips unnoticed.' },
        { vi: 'Hiện tại này chính là *thanh xuân* đẹp nhất mà tương lai sẽ nhớ về.', en: 'Right now is the golden youth your future self will one day miss.' },
      ],
    ],
  },
  {
    topicKey: 'two-person-confession',
    keywords: ['anh và em', 'tâm sự 2 người', 'gắn kết', 'lắng nghe', 'thương nhau'],
    author: '— Tâm Sự 2 Người: Anh & Em',
    hooks: [
      'BÌNH YÊN NHẤT LÀ KHI ANH VÀ EM CÙNG CHUNG MỘT NHỊP THỞ',
      'EM À, ANH MỆT RỒI, VÌ ANH MÃI LÀ NGƯỜI LUÔN ĐI PHÍA SAU EM',
      'CÓ NHỮNG LỜI TÂM SỰ CHỈ ANH VÀ EM MỚI HIỂU HẾT ĐƯỢC',
      'ĐI QUA GIÔNG BÃO VẪN CÒN ANH ĐỢI EM VÀ EM THƯƠNG ANH',
      'KHI HAI TRÁI TIM BIẾT LẮNG NGHE NHAU TRONG LẶNG LẼ',
      'HẠNH PHÚC LÀ CUỐI NGÀY VẪN CÓ ANH VÀ EM CẠNH BÊN',
    ],
    slots: [
      [
        { vi: 'Em à, giữa phố xá vội vàng hôm nay, điều anh mong nhất chỉ là được nghe giọng em *bình yên*.', en: 'Through hurried city streets today, all I crave is hearing your calm *voice*.' },
        { vi: 'Anh à, có những ngày mệt nhoài đến mức em chỉ muốn tựa vào vai anh mà *im lặng* một chút.', en: 'Some evenings feel so heavy I only want to rest against your shoulder in *silence*.' },
        { vi: 'Có những đoạn tâm sự chẳng biết kể cùng ai, chỉ muốn giữ riêng cho *anh và em* nghe thấy.', en: 'Some quiet thoughts belong nowhere outside the space shared between *us*.' },
      ],
      [
        { vi: 'Anh biết ngoài kia cuộc sống nhiều áp lực lắm, nên anh luôn muốn mình là chốn *an toàn* của em.', en: 'Outside life carries heavy pressure, so I want my presence to feel *safe* for you.' },
        { vi: 'Em chưa bao giờ cần anh phải hoàn hảo, em chỉ cần anh luôn *thật lòng* với cảm xúc của hai đứa.', en: 'I never needed you to be flawless—only honest with what we both *feel*.' },
        { vi: 'Những lúc anh bận rộn quên cả bữa tối, tin nhắn nhắc nhở nhỏ của em luôn làm lòng anh *ấm* lại.', en: 'Whenever busy hours wear me thin, one small check-in from you *warms* my chest.' },
      ],
      [
        { vi: 'Nhiều khi anh và em cãi nhau vài câu vụn vặt [ngừng 0.5s] thật ra chỉ vì quá *quan tâm* đến nhau.', en: 'Even small arguments rise simply because both of us care *deeply*.' },
        { vi: 'Lúc em giận dỗi quay mặt đi [ngừng 0.5s] thật lòng em vẫn mong anh nhẹ nhàng *giữ* tay lại.', en: 'When I turn away upset, half my heart still hopes you *reach* for my hand.' },
        { vi: 'Khi anh chọn im lặng giữa cơn nóng giận [ngừng 0.6s] là vì anh sợ lời vô tình làm *tổn thương* em.', en: 'When I pause quietly during anger, it is only to protect you from *sharp* words.' },
      ],
      [
        { vi: 'Em thích cảm giác tan làm buổi tối, ngồi phía sau xe anh nhìn *ánh đèn* thành phố lướt qua.', en: 'My favorite hour is riding home behind you while evening streetlamps drift *past*.' },
        { vi: 'Còn anh chỉ thích nghe em líu lo kể chuyện cả ngày, dù đôi lúc anh chỉ *mỉm cười* gật đầu.', en: 'And I love listening to your whole day unfold, smiling quietly at every *detail*.' },
        { vi: 'Chẳng cần nhà cao cửa rộng xa hoa, chỉ cần mâm cơm nóng còn có *anh và em* ngồi chung.', en: 'No grand mansion is required—just warm dinner shared across one small *table*.' },
      ],
      [
        { vi: 'Có những đêm anh đi phía sau em thật lặng lẽ, chỉ để chắc rằng em vẫn *an ổn* giữa dòng người.', en: 'Some nights I walk one quiet step behind just to make sure you walk *safe*.' },
        { vi: 'Có những lần em thức muộn chờ anh về, nghe tiếng khóa cửa mới dám *thở phào* nhẹ nhõm.', en: 'Some late nights I stay awake until your key turns softly in the *lock*.' },
        { vi: 'Sự gắn kết bền nhất không nằm ở lời hứa hoa mỹ, mà ở từng *thói quen* nhỏ anh dành cho em.', en: 'Lasting attachment lives less in dramatic vows than in small *habits* of care.' },
      ],
      [
        { vi: 'Nếu một ngày em thấy lòng chênh vênh quá, hãy nhớ phía sau luôn có anh *kiên nhẫn* đứng đợi.', en: 'Whenever days feel unsteady, remember I am waiting patiently right *behind* you.' },
        { vi: 'Nếu có hôm anh thấy vai mình nặng trĩu, hãy để em được san sẻ một *nửa* mệt mỏi cùng anh.', en: 'Whenever your shoulders grow heavy, let me carry *half* that quiet weight.' },
        { vi: 'Học cách hạ bớt cái tôi xuống một chút, anh và em sẽ thấy tình cảm này *dịu dàng* hơn nhiều.', en: 'Lower pride by just one inch, and our bond turns infinitely *gentler*.' },
      ],
      [
        { vi: 'Đừng để những hiểu lầm nhỏ nhặt khiến anh và em trở thành *người lạ* giữa phố quen.', en: 'Never let minor misunderstandings turn two close hearts into *strangers*.' },
        { vi: 'Dù ngày mai bận rộn đến đâu, anh vẫn hứa giữ nguyên sự *trân trọng* dành cho em như ngày đầu.', en: 'No matter how busy tomorrow gets, my *respect* for you stays untouched.' },
        { vi: 'Cảm ơn em đã bước vào cuộc đời anh, làm những ngày bình thường cũng hóa *đáng nhớ*.', en: 'Thank you for walking into my days and making ordinary hours *bright*.' },
      ],
      [
        { vi: 'Sau tất cả nắng mưa, bình yên lớn nhất của anh vẫn mang *tên* của em.', en: 'After every rainstorm, my truest sense of peace still carries *your* name.' },
        { vi: 'Còn với em, nhà không chỉ là một địa chỉ, nhà là nơi có *anh* đang đứng đợi.', en: 'And for me, home was never just an address—home is wherever *you* wait.' },
        { vi: 'Mong anh và em mãi giữ được cái nắm tay *chân thành* này qua thật nhiều năm tháng nữa.', en: 'May we hold onto this honest embrace across many quiet *years* ahead.' },
      ],
    ],
  },
  {
    topicKey: 'stoicism',
    keywords: ['stoicism', 'khắc kỷ', 'bình tâm', 'kiểm soát', 'nội lực'],
    author: '— Daily Stoic',
    hooks: [
      'CONTROL YOUR REACTION AND NOBODY CAN CONTROL YOU',
      'NGƯỜI BÌNH TĨNH NHẤT LUÔN NẮM GIỮ SỨC MẠNH LỚN NHẤT',
      'SUFFER LESS BY LETTING GO OF WHAT YOU CANNOT CONTROL',
      'ĐỪNG ĐỂ LỜI NÓI BÊN NGOÀI PHÁ VỠ SỰ TĨNH LẶNG BÊN TRONG',
    ],
    slots: [
      [
        { vi: 'Thước đo bản lĩnh không nằm ở lúc thuận lợi, mà ở cách bạn *giữ nhịp* lúc biến cố.', en: 'Strength is measured less in easy seasons than in how *steady* you stay under pressure.' },
        { vi: 'Phần lớn nỗi đau đến từ câu chuyện bi quan mà đầu óc tự *vẽ* thêm ra.', en: 'Most pain lives inside the worst-case stories our own minds quietly *invent*.' },
        { vi: 'Người khắc kỷ không trốn tránh khó khăn, họ biến thử thách thành *bàn đạp* rèn tâm.', en: 'A Stoic mind never begs for easy paths; it turns obstacles into quiet *training*.' },
      ],
      [
        { vi: 'Điều nằm ngoài tầm kiểm soát của bạn không đáng để bạn *đánh mất* giấc ngủ đêm nay.', en: 'Anything outside your control never deserves tonight’s quiet *sleep*.' },
        { vi: 'Khi ai đó cố tình khiêu khích, sự *điềm tĩnh* của bạn chính là đòn đáp trả sắc bén nhất.', en: 'When someone baits your anger, staying *composed* is your sharpest reply.' },
        { vi: 'Đừng giao chìa khóa cảm xúc của mình vào tay những người *thiếu* sự tử tế.', en: 'Never hand the keys to your mood over to careless *people*.' },
      ],
      [
        { vi: 'Mỗi sáng thức dậy, hãy nhắc mình tập trung duy nhất vào *hành động* thuộc về bạn.', en: 'Every morning, anchor your energy purely in the *choices* you actually own.' },
        { vi: 'Chậm lại một nhịp thở trước khi trả lời sẽ giúp bạn giữ trọn *phẩm giá*.', en: 'Pausing for one quiet breath before speaking protects your lifelong *dignity*.' },
        { vi: 'Nói ít lại, làm sâu hơn, và để thời gian chứng minh *giá trị* thật.', en: 'Speak less, build deeper, and allow time to prove your quiet *worth*.' },
      ],
      [
        { vi: 'Phê bình đúng thì sửa mình, phê bình ác ý thì *mỉm cười* bước qua nhẹ nhàng.', en: 'Take honest feedback humbly, and let bitter noise slide off *effortlessly*.' },
        { vi: 'Không phải sự kiện làm bạn tổn thương, mà là *góc nhìn* bạn gán cho sự kiện đó.', en: 'Events rarely break you; it is the *meaning* you attach to them that hurts.' },
        { vi: 'Thay đổi câu hỏi từ "tại sao lại là tôi" sang "tôi học được *bài học* gì".', en: 'Shift from asking why this happened to what quiet *strength* it builds.' },
      ],
      [
        { vi: 'Một ngày sống tốt đẹp không cần ồn ào, chỉ cần tâm không *hổ thẹn* khi đêm xuống.', en: 'A good day needs zero applause—just an honest *conscience* when night arrives.' },
        { vi: 'Hãy yêu lấy sự đơn giản, vì càng ít phụ thuộc bên ngoài, bạn càng *tự do* bên trong.', en: 'Love simplicity; the less you crave outside validation, the *freer* you stand.' },
        { vi: 'Tập trung rèn thân thể khỏe và đầu óc *tỉnh táo* mỗi ngày.', en: 'Train a steady body and an *unclouded* mind one quiet day at a time.' },
      ],
      [
        { vi: 'Thời gian không chờ ai cả, đừng lãng phí nó vào những *oán giận* nhỏ nhặt.', en: 'Time waits for nobody; refuse to spend precious hours on petty *resentment*.' },
        { vi: 'Kẻ mạnh thực sự là người biết *kiểm soát* cơn nóng giận của chính mình.', en: 'True power belongs to the one who can govern their own *temper*.' },
        { vi: 'Hãy chọn sự bình yên lâu dài thay vì cảm giác *hơn thua* nhất thời.', en: 'Choose lasting inner peace over winning a five-minute *argument*.' },
      ],
      [
        { vi: 'Dù hôm nay trời có mưa bão đến đâu, bên trong bạn vẫn có một góc *tĩnh lặng*.', en: 'No matter how loud the weather outside gets, guard one *calm* corner inside.' },
        { vi: 'Càng trưởng thành, bạn càng ít muốn chứng minh và càng muốn *sống thật*.', en: 'Maturity trades proving yourself to strangers for quiet, honest *peace*.' },
        { vi: 'Sự kiên nhẫn âm thầm luôn mạnh hơn mọi cơn *bốc đồng* ồn ã.', en: 'Patient discipline always outlasts loud bursts of fleeting *emotion*.' },
      ],
      [
        { vi: 'Đêm nay đặt hết lo âu xuống, ngày mai lại bước tiếp với tâm thế *vững vàng*.', en: 'Set down yesterday’s weight tonight, and wake tomorrow completely *grounded*.' },
        { vi: 'Giữ đầu lạnh, tim ấm và bước chân *kiên định* trên hành trình riêng.', en: 'Keep a cool head, a warm heart, and *unshakable* footing on your path.' },
        { vi: 'Khi tâm bạn không dao động, chẳng cơn gió ngược nào làm bạn *lệch hướng*.', en: 'When your mind stays anchored, no headwind can knock you off *course*.' },
      ],
    ],
  },
  {
    topicKey: 'dark-psychology',
    keywords: ['dark psychology', 'tâm lý', 'đọc vị', 'quan sát', 'hành vi'],
    author: '— Human Nature',
    hooks: [
      'WATCH WHAT PEOPLE DO WHEN THEY THINK NOBODY IS LOOKING',
      'ĐỌC VỊ LÒNG NGƯỜI QUA NHỮNG CHI TIẾT NHỎ NHẤT',
      'SILENCE IS THE FASTEST WAY TO READ SOMEONE',
      'ĐỪNG NGHE LỜI HỌ NÓI, HÃY NHÌN CÁCH HỌ ĐỐI XỬ',
    ],
    slots: [
      [
        { vi: 'Muốn hiểu một người nhanh nhất, đừng nhìn lúc họ vui, hãy nhìn lúc họ *nổi giận*.', en: 'To read someone fast, watch less how they smile and more how they handle *frustration*.' },
        { vi: 'Những lời khen bất ngờ quá ngọt ngào thường đi kèm một *kỳ vọng* ẩn phía sau.', en: 'Overly sweet praise from strangers often hides a quiet *agenda* behind it.' },
        { vi: 'Sự tôn trọng thật sự thể hiện qua cách họ nói về bạn khi bạn *vắng mặt*.', en: 'Real loyalty shows in how people speak your name when you are *not* in the room.' },
      ],
      [
        { vi: 'Khi có người đột nhiên im lặng giữa câu chuyện, người chột dạ thường tự *nói thêm*.', en: 'Leave three seconds of calm silence, and nervous people rush to *fill* it with truth.' },
        { vi: 'Người hay biến mình thành nạn nhân trong mọi câu chuyện hiếm khi chịu *nhận lỗi*.', en: 'Anyone who plays the victim in every story rarely owns their *mistakes*.' },
        { vi: 'Nếu ai đó liên tục vượt ranh giới nhỏ, họ đang thử xem bạn *dễ dãi* tới đâu.', en: 'Someone testing your small boundaries is measuring how far they can *push*.' },
      ],
      [
        { vi: 'Đôi mắt và hướng bàn chân thường phản bội *cảm xúc thật* nhanh hơn nụ cười.', en: 'Eye contact and subtle posture reveal true *intent* faster than polite smiles.' },
        { vi: 'Kẻ muốn thao túng thường khiến bạn nghi ngờ chính *trực giác* của bản thân.', en: 'Manipulative minds slowly train you to doubt your own *intuition*.' },
        { vi: 'Khi trực giác lên tiếng rằng có gì đó sai sai, đừng vội *phớt lờ* nó.', en: 'When your quiet gut whispers something feels off, stop ignoring that *signal*.' },
      ],
      [
        { vi: 'Người thực sự mạnh mẽ không cần hạ thấp ai để nâng *giá trị* mình lên.', en: 'Genuinely confident people never shrink someone else just to feel *bigger*.' },
        { vi: 'Chú ý những người chỉ xuất hiện khi bạn có *giá trị lợi dụng*.', en: 'Notice who suddenly turns warm only whenever they need a *favor*.' },
        { vi: 'Càng ít phản ứng thái quá, bạn càng khó bị người khác *dắt mũi*.', en: 'The calmer your emotional baseline, the harder it becomes to *trigger* you.' },
      ],
      [
        { vi: 'Học cách nói "không" dứt khoát mà không cần *giải thích* dài dòng.', en: 'Learn to say no cleanly without handing out long *apologies*.' },
        { vi: 'Sự bí ẩn có chừng mực bảo vệ bạn khỏi những ánh nhìn *soi mói*.', en: 'Healthy privacy shields your energy from unnecessary outside *noise*.' },
        { vi: 'Không phải ai vỗ vai cổ vũ cũng thật lòng muốn bạn *vượt qua* họ.', en: 'Not everyone clapping beside you wants to see you rise *higher* than them.' },
      ],
      [
        { vi: 'Tình cảm chân thành mang lại cảm giác *rõ ràng*, không bắt bạn đoán già đoán non.', en: 'Honest affection brings clarity, never endless mental *mind games*.' },
        { vi: 'Ai khiến bạn luôn phải đi trên vỏ trứng để giữ hòa khí không phải *bến đỗ* lành.', en: 'Anyone keeping you walking on eggshells is quietly draining your *spirit*.' },
        { vi: 'Quan sát nhiều hơn và tin vào *thời gian* trước khi trao hết lòng tin.', en: 'Observe twice as much as you speak before handing out full *trust*.' },
      ],
      [
        { vi: 'Hiểu tâm lý học không khiến bạn đa nghi, mà giúp bạn *tỉnh táo* chọn bạn.', en: 'Understanding psychology builds discernment, never cynical *bitterness*.' },
        { vi: 'Giữ trái tim tử tế nhưng đôi mắt phải đủ *sáng* trước lòng người phức tạp.', en: 'Keep a gentle heart paired with sharp, unclouded *eyes*.' },
        { vi: 'Người tử tế thực sự chẳng bao giờ ngại sự *minh bạch* rõ ràng.', en: 'Sincere people never fear open questions or clear *accountability*.' },
      ],
      [
        { vi: 'Bảo vệ tâm trí của bạn như bảo vệ *kho báu* quý giá nhất.', en: 'Guard your peace of mind like the most valuable *asset* you own.' },
        { vi: 'Khi đọc được ý định phía sau lời nói, bạn sẽ bước đi cực kỳ *an toàn*.', en: 'Once you read patterns instead of words, you walk forward *unharmed*.' },
        { vi: 'Tỉnh táo, điềm đạm và *chọn lọc*—đó là đỉnh cao của trí tuệ cảm xúc.', en: 'Observant, calm, and selective—that is real emotional *intelligence*.' },
      ],
    ],
  },
  {
    topicKey: 'late-night-pov',
    keywords: ['2 am', 'pov', 'đêm khuya', 'tâm sự', 'trưởng thành'],
    author: '— 2 AM POV',
    hooks: [
      'POV: IT IS 2 AM AND EVERYTHING FINALLY MAKES SENSE',
      '2 GIỜ SÁNG VÀ NHỮNG SUY NGHĨ CHỈ RIÊNG BẠN BIẾT',
      'MIDNIGHT SILENCE BRINGS OUT THE HONEST YOU',
      'ĐÊM KHUYA MỚI THẤY MÌNH ĐÃ ĐI XA ĐẾN NHƯỜNG NÀO',
    ],
    slots: [
      [
        { vi: 'Hai giờ sáng, đèn phòng đã tắt nhưng đầu óc vẫn *chạy* qua từng kỷ niệm cũ.', en: 'Two in the morning, lights off, yet your mind keeps replaying old *chapters*.' },
        { vi: 'Bạn mở điện thoại lên rồi lại đặt xuống vì không biết nên *nhắn* cho ai.', en: 'You unlock your screen twice, realizing nobody is left you want to *bother*.' },
        { vi: 'Đêm khuya luôn khiến mọi cảm xúc nhỏ bé bỗng trở nên *rõ nét* lạ thường.', en: 'Late-night quiet magnifies every unspoken feeling sitting in your *chest*.' },
      ],
      [
        { vi: 'Có những người bạn từng nghĩ sẽ đi cùng cả đời, nay chỉ còn là *ký ức* lặng im.', en: 'People you swore were forever are now just quiet names in *memory*.' },
        { vi: 'Càng lớn bạn càng ít khóc thành tiếng, chỉ lặng lẽ *nhìn* trần nhà thật lâu.', en: 'Growing older turns loud tears into quiet staring at the *ceiling*.' },
        { vi: 'Nhưng chính những đêm cô đơn nhất lại rèn cho bạn trái tim *vững vàng* hôm nay.', en: 'Yet those lonely nights quietly forged the steady strength inside you *today*.' },
      ],
      [
        { vi: 'Ban ngày cố tỏ ra ổn với cả thế giới, đêm về mới cho phép mình *thở* một hơi thật sâu.', en: 'Strong for everyone all day; midnight is the only hour you exhale *freely*.' },
        { vi: 'Bạn không còn trách ai đã rời đi, chỉ thấy *biết ơn* vì mình vẫn đứng vững.', en: 'You no longer resent who left—you are simply proud you stayed *standing*.' },
        { vi: 'Thì ra trưởng thành là tự lau nước mắt rồi sáng mai vẫn *bước tiếp* nhẹ nhàng.', en: 'Maturity means drying your own eyes and still showing up *kindly* tomorrow.' },
      ],
      [
        { vi: 'Đừng dằn vặt mình vì những lỗi lầm của phiên bản *non nớt* ngày xưa.', en: 'Stop punishing yourself for choices made by a younger *version* of you.' },
        { vi: 'Lúc đó bạn đã làm tốt nhất với những gì bạn *biết* rồi.', en: 'Back then, you did the very best you could with what you *knew*.' },
        { vi: 'Cho phép bản thân được *tha thứ* cho chính mình ngay trong đêm nay.', en: 'Give yourself permission to finally *forgive* your own past tonight.' },
      ],
      [
        { vi: 'Ngoài kia cả thành phố đang ngủ, chỉ còn ánh đèn đường và *nhịp tim* bình yên.', en: 'Half the city sleeps softly while quiet streetlights keep you *company*.' },
        { vi: 'Bớt kỳ vọng vào những người không hiểu mình, đêm của bạn tự khắc *dịu* lại.', en: 'Lower expectations of people who never listened, and nights grow *softer*.' },
        { vi: 'Ai rồi cũng phải học cách làm *chỗ dựa* an toàn cho chính bản thân mình.', en: 'Eventually everyone learns to become their own safe *anchor*.' },
      ],
      [
        { vi: 'Nghe một bản nhạc lo-fi dịu nhẹ và để mọi áp lực hôm nay *tan* ra.', en: 'Let soft rain outside wash away every heavy expectation from *today*.' },
        { vi: 'Không phải ngày nào cũng rực rỡ, nhưng ngày nào bạn còn cố gắng đều *đáng quý*.', en: 'Not every day feels brilliant, yet every honest step forward still *counts*.' },
        { vi: 'Cảm ơn bản thân vì đã không *bỏ cuộc* ở những đoạn tối nhất.', en: 'Thank yourself quietly for refusing to quit during the darkest *miles*.' },
      ],
      [
        { vi: 'Mọi nỗi buồn rồi cũng có hạn sử dụng, chỉ cần bạn đừng *nuôi* nó mãi.', en: 'Every heartache carries an expiration date when you stop *replaying* it.' },
        { vi: 'Sáng mai nắng lên, một trang mới sạch sẽ lại *mở ra* trước mắt bạn.', en: 'Morning sunlight brings a clean, unwritten *page* waiting for you.' },
        { vi: 'Bạn đang đi đúng hướng rồi, chỉ là đôi khi cần *chậm* lại một chút để thở.', en: 'You are not behind—you simply needed one quiet night to *breathe*.' },
      ],
      [
        { vi: 'Chúc bạn một giấc ngủ thật *sâu*, rời xa hết những nghĩ suy mệt mỏi.', en: 'Rest gently tonight and leave every heavy overthought *behind*.' },
        { vi: 'Ngày mai thức dậy với trái tim *nhẹ bẫng* và nụ cười an nhiên nhé.', en: 'Wake tomorrow feeling lighter, calmer, and quietly *hopeful* again.' },
        { vi: 'Giữ lại chút dịu dàng này cho chính bạn vào mọi *đêm khuya* về sau.', en: 'Keep this same gentle grace for yourself on every late night *ahead*.' },
      ],
    ],
  },
  {
    topicKey: 'quiet-wealth',
    keywords: ['quiet wealth', 'giàu ngầm', 'tài chính', 'thói quen', 'tự do'],
    author: '— Quiet Wealth',
    hooks: [
      'REAL WEALTH IS QUIET; INSECURITY ALWAYS NEEDS AN AUDIENCE',
      'THÓI QUEN CỦA NGƯỜI GIÀU NGẦM KHÔNG BAO GIỜ KHOE KHOANG',
      'SILENT HABITS BUILD FREEDOM WHILE LOUD EGOS STAY BROKE',
      'XÂY DỰNG TỰ DO TÀI CHÍNH TRONG ÂM THẦM',
    ],
    slots: [
      [
        { vi: 'Người giàu ngầm không mua đồ để chứng minh đẳng cấp, họ mua *thời gian* cho mình.', en: 'Quiet wealth never buys status symbols—it buys back your own *time*.' },
        { vi: 'Càng khoe mẽ trên mạng, ví tiền thường càng *mỏng* đi vì cái tôi.', en: 'The louder someone flexes online, the heavier ego taxes their *future*.' },
        { vi: 'Tiết kiệm không phải keo kiệt, mà là cách xây tấm *lá chắn* cho gia đình.', en: 'Living below your means is not cheapness—it is quiet *protection*.' },
      ],
      [
        { vi: 'Mỗi giờ rảnh rỗi buổi tối quyết định *vị thế* của bạn trong năm năm tới.', en: 'How you spend quiet evening hours shapes where you stand in five *years*.' },
        { vi: 'Đầu tư vào một kỹ năng sinh lời luôn mang lại lãi suất *cao* nhất.', en: 'Investing deeply in one high-value skill pays the highest lifelong *return*.' },
        { vi: 'Đừng chạy theo những cơn sốt làm giàu nhanh đầy *rủi ro* ngoài kia.', en: 'Ignore overnight hype and build real *craft* brick by brick.' },
      ],
      [
        { vi: 'Khi bạn làm chủ chi tiêu, áp lực công việc bỗng trở nên *nhẹ* đi một nửa.', en: 'Once you master spending, financial stress drops to *half* its weight.' },
        { vi: 'Tự do thật sự là đủ khả năng nói *không* với những công việc bào mòn tâm hồn.', en: 'Real wealth means having enough savings to say *no* with dignity.' },
        { vi: 'Đọc sách mỗi ngày mười lăm phút giúp bạn tránh được hàng chục *sai lầm* đắt giá.', en: 'Fifteen quiet minutes of reading daily prevents years of expensive *mistakes*.' },
      ],
      [
        { vi: 'Chọn kết giao với những người nói về *ý tưởng* và giải pháp thay vì ngồi lê đôi mách.', en: 'Surround yourself with builders talking *ideas* instead of empty gossip.' },
        { vi: 'Kỷ luật tài chính lúc trẻ mang lại sự *ung dung* tuyệt đối khi về già.', en: 'Quiet discipline in your twenties buys deep *serenity* later in life.' },
        { vi: 'Không cần đi nhanh hơn ai, chỉ cần đừng *dừng lại* giữa chừng.', en: 'Consistency outperforms sudden bursts of motivation every single *season*.' },
      ],
      [
        { vi: 'Giữ lối sống tối giản giúp đầu óc thông thoáng và *tập trung* kiếm tiền sạch.', en: 'Keeping life uncluttered sharpens focus on building clean, lasting *value*.' },
        { vi: 'Một quỹ dự phòng sáu tháng khiến giấc ngủ ban đêm *sâu* hơn bất kỳ món đồ xa xỉ nào.', en: 'Six months of calm reserves brings deeper sleep than any luxury *watch*.' },
        { vi: 'Hãy biết ơn đồng tiền kiếm được bằng *mồ hôi* và trí tuệ của chính mình.', en: 'Respect every dollar earned honestly through steady *effort* and skill.' },
      ],
      [
        { vi: 'Lặng lẽ làm việc, lặng lẽ tích lũy, và giữ *đời tư* thật bình yên.', en: 'Build quietly, invest patiently, and keep your private life *peaceful*.' },
        { vi: 'Thành công bền vững giống như rễ cây, càng ăn sâu càng *vững* trước gió lớn.', en: 'Lasting wealth grows like deep roots—invisible yet *unmovable* in storms.' },
        { vi: 'Đừng vay mượn tương lai chỉ để trang trải cho sự *phô trương* hôm nay.', en: 'Never borrow from tomorrow just to impress people watching *today*.' },
      ],
      [
        { vi: 'Chăm sóc sức khỏe thật tốt, vì bệnh tật là khoản *nợ* đắt đỏ nhất.', en: 'Guard your health daily; energy is the real foundation of every *fortune*.' },
        { vi: 'Khi túi tiền vững và tâm hồn *an*, bạn tự nhiên toát lên khí chất sang trọng.', en: 'Calm confidence naturally shines when both finances and mind stay *steady*.' },
        { vi: 'Bắt đầu từ những thay đổi nhỏ ngay hôm nay, năm sau bạn sẽ *cảm ơn* mình.', en: 'Start one disciplined money habit today, and thank yourself next *year*.' },
      ],
      [
        { vi: 'Giàu có nhất là có tiền lo cho người thương mà vẫn còn *thời gian* bên họ.', en: 'Truest wealth means providing well while still having *time* for family.' },
        { vi: 'Bớt ồn ào đi một chút, tập trung xây nền móng *vững chắc* cho chính bạn.', en: 'Turn down outside noise and lay solid *stones* beneath your feet.' },
        { vi: 'Tự do tài chính bắt đầu từ ngày bạn ngừng sống để *làm vừa lòng* ánh nhìn người khác.', en: 'Freedom starts the day you stop funding other people’s *approval*.' },
      ],
    ],
  },
  {
    topicKey: 'unspoken-rules',
    keywords: ['unspoken rules', 'quy tắc ngầm', 'sự thật', 'trưởng thành'],
    author: '— Unspoken Rules',
    hooks: [
      'UNSPOKEN RULES ABOUT LIFE NOBODY TELLS YOU SOON ENOUGH',
      'NHỮNG QUY TẮC NGẦM CỦA CUỘC SỐNG BẠN CẦN BIẾT SỚM',
      'LIFE GETS EASIER WHEN YOU STOP EXPECTING YOURSELF IN OTHERS',
      'SỰ THẬT THẲNG THẮN GIÚP BẠN BỚT TỔN THƯƠNG',
    ],
    slots: [
      [
        { vi: 'Quy tắc đầu tiên: không ai *quan tâm* đến thất bại của bạn nhiều như bạn nghĩ đâu.', en: 'Rule one: nobody remembers your awkward stumbles half as long as you *fear*.' },
        { vi: 'Hãy cứ thử sức khi còn có thể, đừng để nỗi sợ bị cười chê *giữ chân* bạn lại.', en: 'Take honest risks before fear of judgment cages your entire *potential*.' },
        { vi: 'Người luôn muốn làm hài lòng tất cả cuối cùng lại là người *cô đơn* nhất.', en: 'Trying to please everyone eventually leaves you completely *drained* inside.' },
      ],
      [
        { vi: 'Đừng bao giờ chia sẻ điểm yếu nhất của mình cho người mới quen biết *vài ngày*.', en: 'Never hand your deepest vulnerabilities to people you barely *know*.' },
        { vi: 'Im lặng trước khi hành động giúp bạn giữ nguyên *động lực* đến lúc về đích.', en: 'Protecting your plans in silence keeps your focus crisp until the *finish*.' },
        { vi: 'Không khí xung quanh bạn thay đổi ngay lập tức khi bạn biết *nói không* đúng lúc.', en: 'Your life upgrades the moment you enforce clear, unapologetic *boundaries*.' },
      ],
      [
        { vi: 'Tình bạn chân thành không cần nhắn tin mỗi ngày, nhưng lúc *hoạn nạn* luôn có mặt.', en: 'True friends need zero daily chatter, yet show up instantly when storms *hit*.' },
        { vi: 'Đừng đánh giá một con người chỉ qua lời kể của người đang *ghét* họ.', en: 'Never judge someone’s character through the mouth of their bitter *enemy*.' },
        { vi: 'Lời xin lỗi không đi kèm thay đổi hành vi chỉ là một màn *diễn* lặp lại.', en: 'An apology without changed behavior is merely quiet *manipulation*.' },
      ],
      [
        { vi: 'Nếu bạn không tự đặt *giá trị* cho thời gian của mình, người khác sẽ dùng nó miễn phí.', en: 'If you fail to value your own hours, others will waste them *freely*.' },
        { vi: 'Sức khỏe tinh thần quan trọng hơn bất kỳ cuộc tranh luận *đúng sai* nào trên mạng.', en: 'Your mental calm matters far more than winning pointless online *debates*.' },
        { vi: 'Sự tử tế không ranh giới sẽ nhanh chóng biến bạn thành *điểm tựa* bị lợi dụng.', en: 'Kindness lacking firm limits quietly invites people to take you for *granted*.' },
      ],
      [
        { vi: 'Càng ít nói về chuyện nhà người khác, cuộc sống của bạn càng *nhẹ nhàng* bấy nhiêu.', en: 'Speaking less about other people’s lives brings immediate *peace* to yours.' },
        { vi: 'Mỗi giai đoạn trưởng thành sẽ có những người bạn cũ tự nhiên *tách* khỏi quỹ đạo.', en: 'Outgrowing certain circles is a natural price of honest *growth*.' },
        { vi: 'Đừng níu giữ một mối quan hệ mà chỉ mình bạn cố gắng *giữ lửa* mỗi ngày.', en: 'Stop carrying a connection single-handedly while the other person watches *coldly*.' },
      ],
      [
        { vi: 'Khen người khác công khai, góp ý *riêng tư*—đó là đỉnh cao của sự khéo léo.', en: 'Praise people openly and offer honest critique in *private*—that builds respect.' },
        { vi: 'Nếu không chắc chắn, hãy chọn phương án giúp bạn *ngủ ngon* nhất vào ban đêm.', en: 'Whenever torn between choices, pick the one letting you sleep *cleanly*.' },
        { vi: 'Thái độ điềm tĩnh trong lúc hỗn loạn mở ra nhiều *cơ hội* hơn tài năng ồn ào.', en: 'Composure under pressure opens more doors than loud talent *ever* will.' },
      ],
      [
        { vi: 'Đừng chờ có đủ tự tin mới bắt đầu; chính việc *bắt đầu* mới sinh ra tự tin.', en: 'Never wait for perfect confidence; taking action is what *creates* it.' },
        { vi: 'Học cách tận hưởng bữa ăn một mình mà không thấy *tủi thân* chút nào.', en: 'Learn to enjoy a quiet table alone without needing constant *company*.' },
        { vi: 'Mọi lời khuyên đều chỉ là tham khảo, người *chịu trách nhiệm* cuối cùng vẫn là bạn.', en: 'Everyone hands out advice, yet you alone carry the *outcome*.' },
      ],
      [
        { vi: 'Ghi nhớ những quy tắc nhỏ này để đi giữa dòng đời *vững vàng* hơn mỗi ngày.', en: 'Carry these quiet rules forward and walk through life far more *grounded*.' },
        { vi: 'Thế giới không thay đổi để chiều lòng bạn, nhưng bạn hoàn toàn làm chủ *bước đi* mình.', en: 'Life rarely bends easily, yet you always command your next *step*.' },
        { vi: 'Giữ tâm sáng, ranh giới rõ và lòng *kiên định*—thế là đủ cho một đời bình an.', en: 'Stay honest, guard your limits, and keep *moving* forward calmly.' },
      ],
    ],
  },
];

export const EXTRA_TOP_LIST_SCRIPT_POOL: TopListScriptTemplate[] = [
  {
    id: 'top-overthinking-2am',
    topicKey: 'overthinking',
    keywords: ['overthinking', '2 giờ sáng', 'mất ngủ', 'suy nghĩ', 'đêm khuya'],
    hookTemplate: '{N} SUY NGHĨ LÚC 2 GIỜ SÁNG AI HAY OVERTHINKING CŨNG TỪNG TRẢI QUA',
    author: '— Trạm Đêm Khuya',
    items: [
      { vi: 'Nhớ lại một câu nói *vô tình* từ tuần trước rồi tự hỏi mình có làm sai gì không.', en: 'Replaying a casual remark from last week, wondering if you did something wrong.' },
      { vi: 'Thấy người ta trả lời tin nhắn ngắn hơn bình thường liền nghĩ họ đang *giận* mình.', en: 'Assuming someone is upset merely because their reply looked shorter tonight.' },
      { vi: 'Đọc đi đọc lại tin nhắn ba lần trước khi bấm *gửi* chỉ vì sợ làm phiền.', en: 'Reading your own message three times before hitting send out of fear.' },
      { vi: 'Ban ngày cười đùa rất thoải mái, đêm về nằm một mình bỗng thấy *lạc lõng*.', en: 'Laughing effortlessly all day before feeling suddenly hollow alone at night.' },
      { vi: 'Tưởng tượng sẵn mười tình huống *xấu nhất* cho một chuyện sáng mai mới diễn ra.', en: 'Rehearsing ten worst-case endings for something not happening till morning.' },
      { vi: 'Muốn chia sẻ nỗi buồn với ai đó nhưng sợ mình trở thành *gánh nặng* nên lại thôi.', en: 'Wanting to speak up, then staying silent to avoid weighing anyone down.' },
      { vi: 'Mắt díu lại buồn ngủ lắm rồi nhưng não vẫn chạy *hết công suất* không chịu tắt.', en: 'Exhausted eyelids begging for sleep while your mind keeps running nonstop.' },
      { vi: 'Tự trách bản thân vì những chuyện từ nhiều *năm trước* vốn không thể quay lại sửa.', en: 'Scolding yourself over moments years old that can never be rewritten.' },
      { vi: 'Quá quan tâm đến *ánh nhìn* của người xung quanh nên lúc nào cũng gồng mình.', en: 'Carrying everyone else’s opinion so heavily you forget to relax.' },
      { vi: 'Nghe một câu hát buồn giữa khuya bỗng thấy giống *hoàn cảnh* của mình đến lạ.', en: 'Hearing one midnight lyric that feels strangely written about your life.' },
      { vi: 'Ước gì có nút tắt hết dòng suy nghĩ trong đầu chỉ để ngủ *một giấc* thật sâu.', en: 'Wishing your head had an off-switch just for one quiet night.' },
      { vi: 'Sáng mai thức dậy mới nhận ra phần lớn nỗi lo đêm qua đều *không có thật*.', en: 'Morning arrives and proves almost every midnight panic never existed.' },
    ],
  },
  {
    id: 'top-introvert-feelings',
    topicKey: 'introvert',
    keywords: ['hướng nội', 'introvert', 'một mình', 'im lặng', 'cảm giác'],
    hookTemplate: '{N} CẢM GIÁC CHỈ NGƯỜI HƯỚNG NỘI MỚI HIỂU',
    author: '— Góc Hướng Nội',
    items: [
      { vi: 'Cuộc hẹn bị hủy vào phút chót lại khiến bạn *thở phào* nhẹ nhõm đến lạ.', en: 'A last-minute canceled plan secretly feels like winning a small prize.' },
      { vi: 'Cực kỳ ngại nghe điện thoại, chuyện gì nhắn tin được thì cứ *nhắn* cho yên bình.', en: 'Preferring calm text messages ten times over sudden ringing phone calls.' },
      { vi: 'Đi chơi với nhóm đông hai tiếng xong phải nằm *im lặng* cả ngày hôm sau mới hồi pin.', en: 'Needing a full quiet Sunday to recover from two loud hours out.' },
      { vi: 'Ở bên người lạ thì kiệm lời, nhưng gặp đúng *tri kỷ* lại nói không ngừng nghỉ.', en: 'Quiet around crowds, yet talking endlessly with one trusted soul.' },
      { vi: 'Thích đeo tai nghe khi đi đường chỉ để không phải *bắt chuyện* xã giao với ai.', en: 'Wearing headphones on walks mostly as a gentle shield against small talk.' },
      { vi: 'Thường nghĩ ra câu trả lời *cực hay* sau khi cuộc tranh luận đã kết thúc mười phút.', en: 'Remembering your sharpest comeback ten minutes after the conversation ended.' },
      { vi: 'Rất sợ làm trung tâm của sự *chú ý*, kể cả trong ngày sinh nhật của chính mình.', en: 'Dreading being the center of attention even on your own birthday.' },
      { vi: 'Ở một mình trong phòng đọc sách, nghe nhạc lại thấy *đủ đầy* và tự do nhất.', en: 'Feeling richest and freest alone in a quiet room with music.' },
      { vi: 'Quan sát cực kỳ tinh tế nên dễ nhận ra ai đang *gượng cười* trong đám đông.', en: 'Noticing forced smiles across the room that nobody else catches.' },
      { vi: 'Chuyện gì cũng giữ trong lòng tự giải quyết trước khi nghĩ đến việc *nhờ vả*.', en: 'Solving problems quietly alone long before asking anyone for help.' },
      { vi: 'Không hề lạnh lùng hay kiêu căng, chỉ là trái tim mở cửa với *đúng người*.', en: 'Never arrogant—simply saving warmth for people who feel safe.' },
      { vi: 'Một vòng bạn bè nhỏ nhưng *chân thành* là điều quý giá nhất suốt đời.', en: 'A tiny circle built on real trust means everything to you.' },
    ],
  },
  {
    id: 'top-workplace-truths',
    topicKey: 'workplace',
    keywords: ['công sở', 'đi làm', 'burnout', 'đồng nghiệp', 'sếp', 'văn phòng'],
    hookTemplate: '{N} SỰ THẬT CHỐN CÔNG SỞ CÀNG BIẾT SỚM CÀNG ĐỠ MỆT',
    author: '— Nhật Ký Công Sở',
    items: [
      { vi: 'Công ty có thể tìm người thay thế bạn trong một tuần, nhưng *gia đình* thì không.', en: 'Your company can replace your desk in a week, yet home never can.' },
      { vi: 'Đồng nghiệp hay cười nói cùng bạn chưa chắc là người *bảo vệ* bạn khi có biến.', en: 'Friendly office banter rarely guarantees loyalty when pressure hits.' },
      { vi: 'Làm tốt chín phần ít ai khen, nhưng sai một phần nhỏ rất dễ bị *nhớ mãi*.', en: 'Nine quiet wins go unnoticed while one small slip echoes all week.' },
      { vi: 'Không cần phải kể hết chuyện lương bổng hay *đời tư* quanh bàn ăn trưa.', en: 'Keep your salary, plans, and private life safely off lunch tables.' },
      { vi: 'Sức khỏe đánh mất vì thức khuya tăng ca không bao giờ được *bù đắp* bằng lời cảm ơn.', en: 'Sleep lost to endless overtime is never repaid by polite applause.' },
      { vi: 'Mọi trao đổi quan trọng nên lưu lại bằng *văn bản* hoặc email rõ ràng.', en: 'Put important agreements in writing instead of trusting hallway promises.' },
      { vi: 'Học cách nói *không* lịch sự với những việc ngoài trách nhiệm bị đẩy sang.', en: 'Learn polite firmness when extra tasks get dumped onto your desk.' },
      { vi: 'Đi làm là để kiếm tiền và tích lũy *năng lực*, đừng đặt hết cảm xúc vào đó.', en: 'Work for income and lasting craft without handing over your whole peace.' },
      { vi: 'Giờ nghỉ trưa và ngày cuối tuần là quyền lợi *thiêng liêng* để tái tạo sức lực.', en: 'Guard your lunch hour and weekends to restore real energy.' },
      { vi: 'Quỹ dự phòng cá nhân giúp bạn giữ được *lòng tự trọng* trước môi trường độc hại.', en: 'Personal savings buy you the dignity to leave unhealthy workplaces.' },
      { vi: 'Không ngừng nâng cấp *kỹ năng* để luôn có quyền lựa chọn chứ không bị phụ thuộc.', en: 'Keep sharpening portable skills so one boss never owns your future.' },
      { vi: 'Tan làm đúng giờ và về với những người *yêu thương* bạn mới là thành công thật.', en: 'Clocking out peacefully toward people who love you is true success.' },
    ],
  },
  {
    id: 'top-psychology-tricks',
    topicKey: 'psychology',
    keywords: ['tâm lý', 'đọc vị', 'hành vi', 'giao tiếp', 'lòng người'],
    hookTemplate: '{N} DẤU HIỆU TÂM LÝ GIÚP BẠN ĐỌC VỊ NGƯỜI ĐỐI DIỆN TRONG TÍCH TẮC',
    author: '— Tâm Lý Ứng Dụng',
    items: [
      { vi: 'Người hay khoe khoang thứ gì nhất thường là người *thiếu tự tin* về thứ đó nhất.', en: 'People boast loudest about whatever makes them feel smallest inside.' },
      { vi: 'Khi một nhóm bật cười, mỗi người có xu hướng nhìn về phía người họ *thân quý* nhất.', en: 'During group laughter, people glance instinctively toward whoever they trust most.' },
      { vi: 'Người hay nói dối thường trả lời quá *chi tiết* hoặc né tránh giao tiếp bằng mắt.', en: 'Dishonesty either piles up extra details or avoids steady eye contact.' },
      { vi: 'Giữ *im lặng* thêm ba giây sau câu trả lời khiến đối phương tự động nói tiếp sự thật.', en: 'Three extra seconds of silence nudges others to share what they hid.' },
      { vi: 'Cách ai đó đối xử với người phục vụ cho thấy *bản chất* thật hơn lời họ tự giới thiệu.', en: 'Treatment of waiters reveals character faster than any polished resume.' },
      { vi: 'Người lặp lại lời đùa mang tính *công kích* thực ra đang gửi thông điệp thật lòng.', en: 'Repeated teasing jokes usually carry half a real message underneath.' },
      { vi: 'Khi ai đó đột ngột bắt chước *tư thế* của bạn, họ đang cảm thấy đồng điệu và tin cậy.', en: 'Subtle mirroring of posture signals quiet comfort and rapport.' },
      { vi: 'Người thường xuyên *đổ lỗi* cho hoàn cảnh hiếm khi chịu trách nhiệm trong quan hệ.', en: 'Anyone blaming circumstances endlessly rarely owns mistakes in love.' },
      { vi: 'Giọng nói đột ngột hạ thấp hoặc *nói nhanh* bất thường báo hiệu sự căng thẳng bên trong.', en: 'Sudden rushed speech or lowered tone signals hidden tension.' },
      { vi: 'Đặt câu hỏi bắt đầu bằng "như thế nào" giúp người nghe mở lòng mà không *phòng thủ*.', en: 'Asking how instead of why lowers defenses immediately.' },
      { vi: 'Người thực sự bình an nội tâm không bao giờ cần *cãi thắng* trong chuyện nhỏ nhặt.', en: 'Grounded minds never need to win every petty argument.' },
      { vi: 'Nhìn thấu lòng người để sống *tỉnh táo*, không phải để đánh mất sự tử tế.', en: 'Read behavior to stay wise, never to grow cold and bitter.' },
    ],
  },
  {
    id: 'top-friendship-signs',
    topicKey: 'friendship',
    keywords: ['tình bạn', 'bạn bè', 'tri kỷ', 'trưởng thành', 'chọn bạn'],
    hookTemplate: '{N} SỰ THẬT VỀ TÌNH BẠN KHI CHÚNG TA BƯỚC VÀO TUỔI TRƯỞNG THÀNH',
    author: '— Góc Tình Bạn',
    items: [
      { vi: 'Không cần gặp nhau mỗi ngày, nhưng lúc *hoạn nạn* chỉ một cuộc gọi là có mặt.', en: 'No daily texting needed—one call in hard times brings them fast.' },
      { vi: 'Người bạn thật sự luôn thấy *vui lây* khi nghe tin bạn thăng tiến hay hạnh phúc.', en: 'True friends smile genuinely whenever good news reaches your door.' },
      { vi: 'Bạn xã giao chỉ nhớ tên bạn khi có tiệc vui hoặc lúc cần *nhờ vả* gấp gáp.', en: 'Fair-weather friends remember your name mostly for parties or favors.' },
      { vi: 'Càng trưởng thành, vòng bạn bè càng thu nhỏ lại còn những người *cùng giá trị*.', en: 'Adulthood shrinks crowds down to people sharing real values.' },
      { vi: 'Tình bạn bền lâu không nằm ở lời hứa mà ở sự *tôn trọng* ranh giới riêng tư.', en: 'Lasting friendship thrives on respecting each other’s space and pace.' },
      { vi: 'Ai hay đem chuyện *bí mật* của người khác kể cho bạn, họ cũng kể chuyện của bạn đi.', en: 'Anyone trading others’ secrets with you will trade yours next.' },
      { vi: 'Có những người bạn không hẳn xấu, chỉ là cả hai đã hết *điểm chung* để đồng hành.', en: 'Drifting apart rarely requires a villain—sometimes seasons simply change.' },
      { vi: 'Ở cạnh người bạn tốt, năng lượng của bạn luôn thấy *nhẹ nhàng* và tích cực hơn.', en: 'Right friends leave your spirit lighter rather than drained.' },
      { vi: 'Dám nói thẳng lúc bạn *đi sai đường* nhưng chưa từng quay lưng lúc bạn ngã.', en: 'Honest enough to warn you, loyal enough never to abandon you.' },
      { vi: 'Đừng cố hạ thấp mình chỉ để giữ lấy một nhóm bạn *lệch tần số*.', en: 'Never shrink your dreams just to stay comfortable inside the wrong crowd.' },
      { vi: 'Một buổi cà phê yên tĩnh cùng *tri kỷ* quý hơn trăm cuộc nhậu ồn ào.', en: 'One quiet coffee with a real friend beats a hundred noisy nights.' },
      { vi: 'Thời gian luôn giữ lại bên bạn đúng những người *xứng đáng* nhất.', en: 'Time gently filters out noise until true friends remain.' },
    ],
  },
  {
    id: 'top-peer-pressure-wake',
    topicKey: 'peer-pressure',
    keywords: ['đồng trang lứa', 'peer pressure', 'tuổi 25', 'so sánh', 'gen z'],
    hookTemplate: '{N} SỰ THẬT GIÚP BẠN THOÁT KHỎI ÁP LỰC ĐỒNG TRANG LỨA',
    author: '— Tuổi 20+ Suy Ngẫm',
    items: [
      { vi: 'Bạn bè trên mạng chỉ đăng lúc *rực rỡ* nhất, chẳng ai đăng đêm khóc vì áp lực.', en: 'Feeds show everyone’s polished highlight, never their quiet tears.' },
      { vi: 'Mỗi người xuất phát từ *vạch xuất phát* khác nhau nên không thể bắt về đích cùng lúc.', en: 'Different starting lines mean nobody should expect identical clocks.' },
      { vi: 'Có người thành công ở tuổi hai mươi hai, có người bốn mươi mới *bứt phá* ngoạn mục.', en: 'Early bloomers and late bloomers both paint full lives in their season.' },
      { vi: 'Tiền bạc không phải thước đo duy nhất của một tuổi trẻ *đáng sống*.', en: 'Bank balances are never the sole measure of a meaningful youth.' },
      { vi: 'Đừng vì thấy người ta vội vàng mà tự *chệch hướng* khỏi mục tiêu của chính mình.', en: 'Do not abandon your own road just because someone else sprints.' },
      { vi: 'Lạm dụng mạng xã hội mỗi tối là nguyên nhân lớn nhất gây *tự ti* vô hình.', en: 'Late-night scrolling silently fuels half of modern self-doubt.' },
      { vi: 'Hôm nay bạn khỏe mạnh, có việc làm và cha mẹ bình an đã là *phúc phần* lớn.', en: 'Steady health and safe parents are already deeper wealth than flash.' },
      { vi: 'Tập trung nâng cấp *bản thân* một phần trăm mỗi ngày thay vì nhìn ngang ngó dọc.', en: 'Grow one quiet percent stronger daily instead of glancing sideways.' },
      { vi: 'Sai lầm ở tuổi hai mươi là học phí rẻ nhất giúp bạn *vững vàng* ở tuổi ba mươi.', en: 'Early mistakes are cheap tuition toward a steadier thirties.' },
      { vi: 'Đừng vay nợ chạy theo *vật chất* hào nhoáng chỉ để chứng minh với đám đông.', en: 'Never trade real peace for debt just to impress onlookers.' },
      { vi: 'Cuộc đời là đường chạy marathon, người giữ được *nhịp thở* lâu nhất mới về đích đẹp.', en: 'Life rewards endurance far more than breathless early sprints.' },
      { vi: 'Tin vào *múi giờ* của riêng bạn, mùa hoa của bạn rồi sẽ nở rộ đúng lúc.', en: 'Trust your own timing; your season will bloom cleanly on schedule.' },
    ],
  },
  {
    id: 'top-breakup-signs',
    topicKey: 'breakup',
    keywords: ['chia tay', 'hết thương', 'người cũ', 'tổn thương', 'buông tay'],
    hookTemplate: '{N} KHOẢNH KHẮC NHẬN RA MÌNH ĐÃ THỰC SỰ HẾT THƯƠNG MỘT NGƯỜI',
    author: '— Góc Hậu Chia Tay',
    items: [
      { vi: 'Nhìn thấy họ đăng ảnh bên người mới nhưng tim chẳng còn *nhói* lên một nhịp nào.', en: 'Seeing them beside someone new no longer stings your chest at all.' },
      { vi: 'Nghe lại bài hát kỷ niệm của hai đứa mà không còn thấy *cay mắt* như trước.', en: 'Hearing your old shared song brings stillness instead of sudden tears.' },
      { vi: 'Không còn thói quen thức khuya vào trang cá nhân của họ để *ngóng tin*.', en: 'Stopping those midnight visits to check how their day went.' },
      { vi: 'Bớt giận dữ, bớt trách móc, chỉ thấy *nhẹ lòng* vì mọi chuyện cuối cùng đã xong.', en: 'Anger and blame fade into simple relief that the storm finally ended.' },
      { vi: 'Khi có chuyện vui hay buồn, người đầu tiên bạn muốn kể không còn là *họ* nữa.', en: 'In highs or lows, their name is no longer the first one you reach for.' },
      { vi: 'Xóa sạch ảnh và tin nhắn cũ không phải vì hận, mà vì thấy không còn *cần giữ*.', en: 'Deleting old messages not out of spite, simply because the drawer is full.' },
      { vi: 'Đi ngang con đường từng hẹn hò nhiều lần mà lòng vẫn *bình thản* lạ thường.', en: 'Walking past old corners feels peaceful instead of heavy.' },
      { vi: 'Không còn tò mò hỏi bạn bè chung xem dạo này người ấy *sống ra sao*.', en: 'No longer asking mutual friends quietly how they have been.' },
      { vi: 'Nhắc về quá khứ với giọng nhẹ tênh như kể lại một bộ *phim cũ* đã xem xong.', en: 'Speaking of yesterday lightly like a movie you finished long ago.' },
      { vi: 'Biết từ chối khéo nếu một ngày người cũ bỗng dưng nhắn tin *quay lại*.', en: 'Knowing calmly how to decline if yesterday knocks on your door again.' },
      { vi: 'Yêu thương *bản thân* nhiều hơn, ngủ ngon hơn và cười rạng rỡ hơn mỗi sáng.', en: 'Sleeping deeper and smiling brighter over your own renewed mornings.' },
      { vi: 'Thật lòng chúc họ *bình yên* trên con đường chẳng còn bóng dáng mình.', en: 'Genuinely wishing them peace on a road separate from yours.' },
    ],
  },
  {
    id: 'top-study-anti-procrastination',
    topicKey: 'study',
    keywords: ['học tập', 'trì hoãn', 'tập trung', 'tự học', 'kỷ luật'],
    hookTemplate: '{N} MẸO NHỎ GIÚP BẠN BỎ TRÌ HOÃN VÀ TẬP TRUNG HỌC CỰC ĐỈNH',
    author: '— Góc Tự Học',
    items: [
      { vi: 'Áp dụng quy tắc *năm phút*, cứ ngồi vào bàn làm năm phút đầu không nghĩ nhiều.', en: 'Use the five-minute rule—start gently without overthinking the whole mountain.' },
      { vi: 'Cất điện thoại sang phòng khác hoặc bật chế độ *không làm phiền* khi học.', en: 'Put your phone in another room before opening a single book.' },
      { vi: 'Chia bài tập lớn thành từng đầu việc *cụ thể* làm xong trong nửa tiếng.', en: 'Break huge chapters into clear thirty-minute wins.' },
      { vi: 'Dọn dẹp *bàn học* gọn gàng trước khi bắt đầu để đầu óc bớt rối bời.', en: 'Clear clutter off your desk so your mind settles cleanly too.' },
      { vi: 'Dùng đồng hồ đếm ngược hai mươi lăm phút học sâu rồi nghỉ *năm phút* đứng dậy.', en: 'Work twenty-five focused minutes, then stretch calmly for five.' },
      { vi: 'Không học thuộc vẹt, hãy tập *giảng lại* kiến thức bằng lời của chính mình.', en: 'Explain concepts aloud in simple words rather than memorizing blindly.' },
      { vi: 'Viết ba mục tiêu *quan trọng* nhất của ngày hôm nay lên tờ giấy nhỏ trước mặt.', en: 'Write today’s three top priorities on one small note beside you.' },
      { vi: 'Uống một ly nước lọc và mở cửa đón *ánh sáng* tự nhiên để tỉnh táo hơn.', en: 'Drink cool water and let natural light wake your focus.' },
      { vi: 'Học vào khung giờ *vàng* buổi sáng khi não bộ còn minh mẫn và ít bị làm phiền.', en: 'Protect quiet morning hours for your hardest thinking tasks.' },
      { vi: 'Tự thưởng cho mình một món *nhỏ xinh* mỗi khi hoàn thành chuỗi bảy ngày đều đặn.', en: 'Celebrate a seven-day streak with one small guilt-free reward.' },
      { vi: 'Đừng so sánh tốc độ hiểu bài với ai, chỉ cần hôm nay *vững* hơn hôm qua.', en: 'Compare only against yesterday’s grasp, never anyone else’s speed.' },
      { vi: 'Kiên trì mỗi ngày một giờ, sau một năm bạn sẽ đứng ở *tầm cao* hoàn toàn khác.', en: 'One focused hour daily builds a completely different future within a year.' },
    ],
  },
  {
    id: 'top-suy-pretending-ok',
    topicKey: 'silent-pain',
    keywords: ['suy', 'cố tỏ ra ổn', 'mạnh mẽ', 'nước mắt', 'tổn thương', 'mệt mỏi'],
    hookTemplate: '{N} CẢM GIÁC CỦA NGƯỜI LUÔN PHẢI CỐ TỎ RA ỔN',
    author: '— Góc Tâm Trạng Suy',
    items: [
      { vi: 'Mỗi lần ai hỏi dạo này sao rồi, miệng luôn đáp rất *ổn* dù lòng rối bời.', en: 'Answering "I’m fine" on reflex while everything inside feels tangled.' },
      { vi: 'Cả ngày bận rộn cười nói với mọi người, đêm về đóng cửa mới dám *thở dài*.', en: 'Smiling through busy hours before finally exhaling behind locked doors.' },
      { vi: 'Nghe một bài nhạc nhẹ giữa đêm mưa bỗng thấy *sống mũi* cay cay lúc nào không hay.', en: 'One gentle rain-night melody suddenly brings tears behind your eyes.' },
      { vi: 'Có rất nhiều điều muốn tâm sự, nhưng mở danh bạ lên lại chẳng biết *gửi cho ai*.', en: 'Scrolling through your contacts at midnight and finding nobody to burden.' },
      { vi: 'Giấu hết mệt mỏi sau nụ cười vì sợ người thân nhìn thấy lại *lo lắng* thêm.', en: 'Hiding exhaustion behind smiles just so loved ones worry less.' },
      { vi: 'Tự mình vượt qua hết biến cố này đến biến cố khác đến mức quen luôn *cô đơn*.', en: 'Surviving one storm after another alone until solitude feels normal.' },
      { vi: 'Chỉ cần một câu hỏi thăm *chân thành* bất chợt cũng đủ làm bạn suýt bật khóc.', en: 'One unexpected gentle "are you okay?" nearly breaks all your armor.' },
      { vi: 'Nhìn ngoài mặt lạnh nhạt vững vàng, nhưng thật ra trái tim rất dễ *tổn thương*.', en: 'Looking unshakable outside while hurting quietly inside.' },
      { vi: 'Đeo tai nghe bật nhạc thật to chỉ để át đi tiếng *suy nghĩ* ồn ào trong đầu.', en: 'Turning music up at night just to drown out racing sadness.' },
      { vi: 'Sợ nhất không phải vất vả, mà là lúc yếu lòng chẳng có *bờ vai* nào bên cạnh.', en: 'Fearing not hard work, but collapsing with no shoulder nearby.' },
      { vi: 'Cố gắng tỏ ra bình thường suốt nhiều tháng liền khiến tâm hồn *kiệt sức*.', en: 'Performing strength month after month drains even the kindest soul.' },
      { vi: 'Ước gì có một ngày được *buông bỏ* hết gánh nặng mà ngủ một giấc thật yên.', en: 'Wishing for just one day without carrying the world alone.' },
    ],
  },
  {
    id: 'top-suy-unrequited-love',
    topicKey: 'unrequited',
    keywords: ['suy', 'đơn phương', 'thương thầm', 'người đến sau', 'tin nhắn'],
    hookTemplate: '{N} KHOẢNH KHẮC TỦI THÂN NHẤT KHI YÊU ĐƠN PHƯƠNG MỘT NGƯỜI',
    author: '— Trạm Suy Đơn Phương',
    items: [
      { vi: 'Thức khuya canh từng dòng *tin nhắn* của người coi mình chỉ là phương án phụ.', en: 'Staying up past midnight waiting on someone who treats you as optional.' },
      { vi: 'Phải giữ *khoảng cách* lịch sự dù trong lòng chỉ muốn chạy lại ôm lấy họ.', en: 'Keeping polite distance while longing silently just to hold them close.' },
      { vi: 'Nhìn họ mỉm cười rạng rỡ khi nhắc về *một cái tên* khác không phải mình.', en: 'Watching their eyes light up brightly over another name.' },
      { vi: 'Chủ động nhắn tin trước chín lần, lần thứ mười im lặng thì chẳng còn *cuộc trò chuyện* nào.', en: 'Initiating nine times, then watching silence settle the tenth day.' },
      { vi: 'Không có bất kỳ *tư cách* nào để buồn hay ghen khi thấy họ đi cùng ai.', en: 'Holding zero right to feel jealous whenever someone walks beside them.' },
      { vi: 'Nhớ từng món ăn, thói quen nhỏ của họ trong khi họ chẳng nhớ nổi *ngày sinh* của bạn.', en: 'Memorizing their favorite habits while they forget ordinary things about you.' },
      { vi: 'Gõ xong cả đoạn dài tâm sự rồi lại bấm *xóa sạch* vì sợ làm phiền.', en: 'Typing honest paragraphs before erasing every word out of hesitation.' },
      { vi: 'Tự an ủi rằng chỉ cần nhìn thấy họ *vui vẻ* từ xa như vậy cũng đủ rồi.', en: 'Telling yourself seeing them happy from afar ought to be enough.' },
      { vi: 'Từng định từ bỏ trăm lần, nhưng họ chỉ cần *nhắn một câu* lại mềm lòng ngay.', en: 'Promising to walk away a hundred times until one casual text melts your guard.' },
      { vi: 'Bầu bạn với những đêm *mất ngủ* chỉ vì một cái gật đầu hờ hững ban chiều.', en: 'Losing sleep all night over one distracted wave earlier that afternoon.' },
      { vi: 'Chậm rãi nhận ra sự *chân thành* của mình đặt nhầm chỗ cũng chẳng thể nở hoa.', en: 'Slowly learning that sincerity planted in stone still refuses to bloom.' },
      { vi: 'Đau đến tận cùng rồi mới học được cách *lặng lẽ* quay lưng trả lại bình yên.', en: 'Hurting enough until you finally turn away gently to save your heart.' },
    ],
  },
  {
    id: 'top-suy-nostalgia',
    topicKey: 'nostalgia',
    keywords: ['suy', 'hoài niệm', 'ngày xưa', 'người dưng', 'kỷ niệm', 'mùa mưa'],
    hookTemplate: '{N} ĐIỀU CHỢT NHỚ KHI NHỮNG NGƯỜI TỪNG RẤT THÂN HÓA NGƯỜI DƯNG',
    author: '— Mùa Ký Ức',
    items: [
      { vi: 'Mở khung chat cũ thấy ngày xưa từng nói chuyện tới *ba giờ sáng* không biết chán.', en: 'Scrolling old chats where both of you talked effortlessly till three in the morning.' },
      { vi: 'Đi ngang con đường quen bỗng nhớ lại tiếng *cười nói* của hai đứa nhiều năm trước.', en: 'Passing familiar sidewalks that still echo old laughter in your memory.' },
      { vi: 'Ảnh kỷ niệm vẫn nằm nguyên trong thư mục, chỉ là hai người không còn *nói chuyện*.', en: 'Old pictures still stay saved long after both voices went silent.' },
      { vi: 'Chạm mặt nhau ngoài phố chỉ dám gật đầu chào bằng ánh mắt *ngại ngùng*.', en: 'Crossing paths in the street and offering only a shy, distant nod.' },
      { vi: 'Biết rõ *thói quen* uống cà phê của nhau nhưng nay chẳng còn lý do mời nữa.', en: 'Still remembering their exact coffee order with no excuse left to call.' },
      { vi: 'Nhớ nhất không hẳn là người ấy, mà là phiên bản *ngây thơ* của chính mình năm đó.', en: 'Missing less the person themselves than your fearless younger self back then.' },
      { vi: 'Có những câu chuyện vui chợt muốn kể ngay cho họ, rồi sực nhớ mình đã *xa* lâu rồi.', en: 'Wanting to share funny news before remembering you no longer talk.' },
      { vi: 'Một mùi hương quen thoáng qua giữa đám đông cũng làm tim *chùng xuống* mất mấy giây.', en: 'One familiar scent in a crowd stops your breath for several seconds.' },
      { vi: 'Nhìn lịch sử tin nhắn kết thúc bằng một câu *chúc ngủ ngon* bình thường nhất.', en: 'Realizing your final chat ended on an ordinary "goodnight" neither suspected.' },
      { vi: 'Trưởng thành mang lại sự điềm tĩnh, nhưng trả giá bằng những lần *im lặng* chia xa.', en: 'Growing up hands us poise while quietly collecting silent goodbyes.' },
      { vi: 'Thỉnh thoảng vẫn lén xem xem người từng thân giờ có *hạnh phúc* không.', en: 'Quietly hoping from afar that an old friend found genuine warmth.' },
      { vi: 'Gấp gọn thanh xuân vào ngăn kéo ký ức và thầm cảm ơn vì đã từng *gặp gỡ*.', en: 'Folding those chapters neatly away with quiet gratitude we met.' },
    ],
  },
  {
    id: 'top-mood-storytelling-night',
    topicKey: 'mood-storytelling',
    keywords: ['kể chuyện', 'tâm trạng', 'mood', 'storytelling', 'đêm mưa', 'chuyến xe'],
    hookTemplate: '{N} KHOẢNH KHẮC ĐÊM KHUYA AI CŨNG TỪNG THẤY LÒNG CHÙNG XUỐNG',
    author: '— Radio Tâm Trạng',
    items: [
      { vi: 'Ngồi trên chuyến xe buýt cuối ngày, nhìn dòng đèn đường *nhòe* đi sau cơn mưa.', en: 'Sitting on the final night bus while streetlamps blur across wet glass.' },
      { vi: 'Cả toa xe đều đeo tai nghe, mỗi người mang một *câu chuyện* chẳng ai biết.', en: 'Every passenger wears headphones, guarding a private world behind tired eyes.' },
      { vi: 'Bước vào quán quen gọi đúng món cũ nhưng nay chỉ còn *một mình* ngồi đợi.', en: 'Ordering your usual at a quiet corner table now seated entirely alone.' },
      { vi: 'Đèn xanh chuyển đỏ giữa ngã tư đông người mà lòng bỗng thấy *lặng* như tờ.', en: 'Standing in rush-hour traffic while everything inside feels strangely still.' },
      { vi: 'Mở điện thoại lên thấy tin nhắn hỏi thăm của mẹ khiến mắt bỗng *cay* nhẹ.', en: 'Seeing one simple text from mom asking if you ate softens every ache.' },
      { vi: 'Đứng trước cửa phòng trọ loay hoay tìm chìa khóa sau một ngày *kiệt sức* vì công việc.', en: 'Fumbling for apartment keys after an exhausting ten-hour shift.' },
      { vi: 'Ngồi ngoài ban công nghe tiếng *mưa rơi* rả rích và chẳng muốn nói chuyện với ai.', en: 'Listening to steady rain on the balcony needing zero company tonight.' },
      { vi: 'Vô tình nghe lại giai điệu cũ phát ra từ quán nhỏ ven đường rồi *đứng lặng*.', en: 'Hearing an old melody drift from a street shop stops your steps cold.' },
      { vi: 'Đóng cửa sổ lại, pha một ly nước ấm cho tâm hồn *dịu* bớt sau ngày dài.', en: 'Pouring warm tea beside a quiet window to wash off today’s noise.' },
      { vi: 'Lật lại mấy trang nhật ký viết dở từ mùa đông năm trước vẫn còn *nguyên vẹn*.', en: 'Finding half-finished diary pages from last winter waiting quietly.' },
      { vi: 'Nhìn ánh đèn vàng ấm trong ngõ nhỏ, tự nhủ ngày mai rồi sẽ *ổn* thôi.', en: 'Watching soft amber alley lights, whispering tomorrow will turn kinder.' },
      { vi: 'Tắt đèn đi ngủ cùng một hơi thở *nhẹ nhõm* khép lại mọi lo toan hôm nay.', en: 'Turning off the lamp with one slow exhale to close today gently.' },
    ],
  },
  {
    id: 'top-unfinished-love-signs',
    topicKey: 'unfinished-love',
    keywords: ['dang dở', 'tình cảm', 'lỡ hẹn', 'sai thời điểm', 'suy'],
    hookTemplate: '{N} ĐIỀU KHIẾN MỘT ĐOẠN TÌNH CẢM DANG DỞ MÃI KHÔNG QUÊN ĐƯỢC',
    author: '— Góc Dang Dở',
    items: [
      { vi: 'Cả hai vẫn còn *thương* nhau rất nhiều nhưng lại không thể tiếp tục bước chung.', en: 'Both hearts still cared deeply yet timing refused to let them stay.' },
      { vi: 'Những lời hứa hẹn đi cùng nhau tới mấy thành phố khác mãi mãi *nằm yên*.', en: 'Promises to visit distant cities together remain forever unpacked.' },
      { vi: 'Chưa từng có một câu chia tay rõ ràng, chỉ là dần *im lặng* rồi xa nhau.', en: 'No dramatic goodbye ever sounded—silence simply widened into miles.' },
      { vi: 'Cuốn sách mua đôi hay món quà chuẩn bị sẵn vẫn chưa kịp *trao tận tay*.', en: 'A thoughtful gift waited wrapped for a birthday that never arrived.' },
      { vi: 'Cả hai gặp nhau đúng lúc chưa đủ *vững vàng* để bảo vệ đoạn tình cảm ấy.', en: 'You met before either soul had grown steady enough to weather storms.' },
      { vi: 'Đi qua những con đường từng hẹn ước vẫn tự hỏi giá như năm ấy *chậm* lại.', en: 'Passing old avenues still whispers what might have survived with patience.' },
      { vi: 'Chính vì chưa từng làm tổn thương nhau nặng nề nên lòng mới *tiếc* suốt nhiều năm.', en: 'Leaving without cruelty makes memory ache softly for years afterward.' },
      { vi: 'Còn giữ thói quen nhớ món ăn hay *thói quen* nhỏ của một người đã xa.', en: 'Still remembering how they took their coffee long after drifting apart.' },
      { vi: 'Mỗi lần nghe ai nhắc hai chữ *duyên phận*, lòng lại khẽ trùng xuống một nhịp.', en: 'Every mention of timing quietly pulls your chest back to that season.' },
      { vi: 'Ảnh chụp cùng nhau ít ỏi nhưng tấm nào cũng sáng bừng một thời *chân thành*.', en: 'Few photos survive, yet every frame glows with honest affection.' },
      { vi: 'Hiểu rằng có những câu chuyện đẹp nhất khi giữ nguyên sự *dang dở* ấy.', en: 'Learning that some stories stay purest left gently incomplete.' },
      { vi: 'Chúc người cũ một đời bình an, còn mình nhẹ nhàng bước tiếp *chặng mới*.', en: 'Wishing them quiet peace while stepping onward toward lighter days.' },
    ],
  },
  {
    id: 'top-quiet-letting-go',
    topicKey: 'quiet-letting-go',
    keywords: ['buông bỏ', 'lặng lẽ', 'im lặng', 'rời đi', 'suy'],
    hookTemplate: '{N} DẤU HIỆU CHO THẤY MỘT NGƯỜI ĐÃ CHỌN BUÔNG BỎ TRONG LẶNG LẼ',
    author: '— Lặng Lẽ Buông Tay',
    items: [
      { vi: 'Không còn cãi vã, không còn giải thích, chỉ *gật đầu* cho qua mọi chuyện.', en: 'No more late-night debates—just a calm nod letting everything pass.' },
      { vi: 'Không chặn số, không xóa kết bạn, chỉ là *ngừng* chủ động nhắn tin trước.', en: 'No blocking or drama—simply stopping the habit of reaching out first.' },
      { vi: 'Thấy họ trả lời hờ hững hay biến mất cả ngày cũng chẳng còn *bận tâm* hỏi han.', en: 'Long cold silences no longer trigger anxious follow-up messages.' },
      { vi: 'Không còn kể cho họ nghe hôm nay mình *mệt mỏi* hay gặp chuyện vui gì nữa.', en: 'Stopping the instinct to share today’s small joys or worries with them.' },
      { vi: 'Thu hồi lại từng chút kỳ vọng từng đặt lên lời *hứa hẹn* của đối phương.', en: 'Quietly gathering back every expectation built on empty promises.' },
      { vi: 'Nhìn thấy lỗi sai của họ nhưng không buồn *góp ý* hay sửa chữa giúp nữa.', en: 'Noticing careless behavior without wasting breath trying to fix it.' },
      { vi: 'Tập trung quay về chăm sóc *bản thân*, ngủ sớm và tìm lại niềm vui riêng.', en: 'Turning focus gently homeward toward sleep, hobbies, and calm mornings.' },
      { vi: 'Cất gọn những kỷ vật chung vào một góc khuất mà không hề *giận dữ*.', en: 'Tucking shared souvenirs out of sight without slamming a single door.' },
      { vi: 'Khi được bạn bè hỏi thăm, chỉ trả lời nhẹ nhàng rằng mọi chuyện đều *ổn*.', en: 'Answering friends softly that everything is fine without blaming anyone.' },
      { vi: 'Không còn thức khuya chờ đợi một dấu hiệu *hồi âm* nào từ màn hình tối.', en: 'No longer staying awake guarding a dark phone screen for replies.' },
      { vi: 'Biết ơn bản thân cuối cùng cũng đủ tỉnh táo để *rời khỏi* nơi không trân trọng mình.', en: 'Quietly grateful for finally choosing spaces that treasure your presence.' },
      { vi: 'Rời đi thật êm để giữ lại chút *tôn nghiêm* đẹp đẽ cuối cùng cho cả hai.', en: 'Walking away softly so dignity remains intact on both sides.' },
    ],
  },
  {
    id: 'top-time-nostalgia',
    topicKey: 'time-nostalgia',
    keywords: ['thời gian', 'hoài niệm', 'tuổi thơ', 'năm tháng', 'trôi nhanh', 'suy'],
    hookTemplate: '{N} KHOẢNH KHẮC NHẬN RA THỜI GIAN ĐÃ TRÔI QUA QUÁ NHANH RỒI',
    author: '— Dòng Chảy Thời Gian',
    items: [
      { vi: 'Nhìn lại tấm ảnh chụp hồi còn đi học mới giật mình thấy đã *mười năm* trôi qua.', en: 'Glancing at an old school photo shocks you with how ten years vanished.' },
      { vi: 'Một chiều thấy sợi tóc *bạc* trên đầu cha mẹ mới chợt thấy lòng chùng xuống.', en: 'Spotting new silver hair on your parents suddenly slows the whole room.' },
      { vi: 'Đám bạn năm nào hay tụ tập trước cổng trường nay đều bận *cơm áo* gia đình.', en: 'Friends who lingered by the school gate now carry jobs and homes.' },
      { vi: 'Những bài hát từng nghe thời sinh viên nay bỗng được gọi là *nhạc xưa*.', en: 'Songs from your college playlists are quietly called classics now.' },
      { vi: 'Mùa hè năm nay trời vẫn nắng thế, chỉ là không còn kỳ nghỉ *ba tháng* vô tư nữa.', en: 'Summer skies shine identical, minus carefree three-month vacations.' },
      { vi: 'Ngôi nhà cũ, góc phố quen nay đều đổi thay khiến tim chợt thấy *bâng khuâng*.', en: 'Old neighborhood corners changed shape, leaving a gentle ache behind.' },
      { vi: 'Ngày nhỏ mong lớn thật nhanh, lớn rồi lại ước được *bé lại* chỉ một ngày thôi.', en: 'Kids beg to grow up fast; adults pray for one carefree childhood day.' },
      { vi: 'Những buổi chiều hoàng hôn yên ả làm nhớ quay quắt tiếng *cười* thuở thiếu thời.', en: 'Quiet orange sunsets pull back echoes of younger afternoon laughter.' },
      { vi: 'Nhận ra cơ hội ngồi ăn cơm đầy đủ cả nhà mỗi năm ngày càng *ít dần*.', en: 'Noticing full family dinners around one table grow rarer every year.' },
      { vi: 'Mỗi tờ lịch rơi xuống nhắc nhở ta đừng *lãng phí* thời gian vào chuyện vô bổ.', en: 'Every falling calendar page warns against wasting hours on hollow noise.' },
      { vi: 'Trân trọng từng người vẫn còn *bên cạnh* hôm nay trước khi mọi thứ thành kỷ niệm.', en: 'Hold loved ones close today before ordinary moments become memories.' },
      { vi: 'Sống thật *trọn vẹn* hiện tại để sau này ngoảnh lại không còn hai chữ giá như.', en: 'Live fully right now so looking backward carries warmth instead of regret.' },
    ],
  },
  {
    id: 'top-two-person-anh-em',
    topicKey: 'two-person-confession',
    keywords: ['anh và em', 'tâm sự 2 người', 'gắn kết', 'thấu hiểu', 'cặp đôi'],
    hookTemplate: '{N} KHOẢNH KHẮC TÂM SỰ CHỈ ANH VÀ EM MỚI THẤU HIỂU ĐƯỢC',
    author: '— Tâm Sự 2 Người: Anh & Em',
    items: [
      { vi: 'Em à, cuối ngày mệt mỏi anh chỉ cần ngồi cạnh nghe em *kể chuyện* linh tinh.', en: 'After exhausting days, sitting quietly listening to your stories is *enough*.' },
      { vi: 'Anh à, chỉ một tin nhắn hỏi em ăn cơm chưa cũng đủ làm lòng em *ấm* lại.', en: 'One simple text asking whether I have eaten yet *warms* my whole evening.' },
      { vi: 'Những lần cãi vã xong, anh vẫn lặng lẽ đi pha cho em một ly *nước ấm*.', en: 'Even after quiet arguments, you still gently pour a warm cup of *tea*.' },
      { vi: 'Những lúc anh gặp áp lực công việc, em chọn *nắm tay* anh thay vì nói nhiều.', en: 'During stressful weeks, your steady hand speaks louder than *advice*.' },
      { vi: 'Anh luôn tự giác đi phía ngoài lề đường để *che chở* cho em giữa dòng xe.', en: 'Always walking on the traffic side quietly *protects* me without a word.' },
      { vi: 'Em nhớ từng món ăn anh thích và *thói quen* nhỏ anh hay quên mất.', en: 'Remembering your favorite meals and tiny *habits* you barely notice.' },
      { vi: 'Có những đêm anh đi phía sau em thật lặng lẽ để chắc chắn em *về nhà* an toàn.', en: 'Walking silently behind until you step safely through your front *door*.' },
      { vi: 'Khi em tủi thân bật khóc, cái *ôm* của anh luôn là câu trả lời dịu dàng nhất.', en: 'Whenever tears fall softly, your quiet *embrace* answers everything.' },
      { vi: 'Anh và em không cần khoe khoang ồn ào, chỉ cần cùng nhau *bình yên* mỗi tối.', en: 'No loud display required—just shared *calm* every quiet evening.' },
      { vi: 'Cả hai biết tự hạ cái tôi xuống trước để không làm *tổn thương* người kia.', en: 'Both hearts lower pride first before bruises reach the one they *love*.' },
      { vi: 'Đi đâu xa cũng muốn chụp một tấm ảnh *gửi* cho người còn lại xem đầu tiên.', en: 'Sending the first snapshot of any new place straight to *each other*.' },
      { vi: 'Sau tất cả giông bão, anh vẫn chọn em và em vẫn *tin* ở anh như ngày đầu.', en: 'After every passing storm, choosing *each other* remains effortless.' },
    ],
  },
  {
    id: 'top-stoicism-rules',
    topicKey: 'stoicism',
    keywords: ['stoicism', 'khắc kỷ', 'bình tâm', 'kiểm soát'],
    hookTemplate: '{N} NGUYÊN TẮC KHẮC KỶ GIÚP BẠN BÌNH TÂM TRƯỚC MỌI BIẾN CỐ',
    author: '— Daily Stoic',
    items: [
      { vi: 'Chỉ tập trung năng lượng vào những điều nằm trong *tầm kiểm soát* của bạn.', en: 'Spend energy solely on what sits inside your *control* today.' },
      { vi: 'Chấp nhận thực tế trước khi cố gắng *thay đổi* nó theo ý mình.', en: 'Accept reality cleanly before deciding how to *respond* wisely.' },
      { vi: 'Tạm dừng ba giây trước khi phản ứng với lời *khiêu khích* bất ngờ.', en: 'Pause three quiet seconds before replying to sudden *provocation*.' },
      { vi: 'Tách biệt hoàn toàn sự việc xảy ra và *suy diễn* bi quan trong đầu.', en: 'Separate raw facts from anxious stories your *mind* adds on top.' },
      { vi: 'Không giao quyền kiểm soát *tâm trạng* mình cho thái độ người khác.', en: 'Refuse to hand your daily mood over to someone else’s *temper*.' },
      { vi: 'Luyện thói quen nói ít lại và *lắng nghe* sâu hơn mỗi ngày.', en: 'Practice speaking less and *observing* calmly in every room.' },
      { vi: 'Coi mỗi trở ngại bất ngờ là cơ hội *rèn luyện* sự điềm tĩnh.', en: 'Treat every unexpected obstacle as quiet *training* for strength.' },
      { vi: 'Giữ lối sống giản dị để không bị *lệ thuộc* vào hào nhoáng bên ngoài.', en: 'Keep needs simple so outside chaos loses *leverage* over you.' },
      { vi: 'Nhắc mình mọi cảm xúc dữ dội rồi cũng sẽ *lắng xuống* theo thời gian.', en: 'Remind yourself every fierce emotion *passes* given enough stillness.' },
      { vi: 'Đừng phàn nàn về những việc bạn hoàn toàn có thể *lặng lẽ* sửa đổi.', en: 'Stop complaining about habits you have full *power* to fix.' },
      { vi: 'Biết ơn những điều nhỏ bé đang có ngay tại *hiện tại* này.', en: 'Appreciate ordinary blessings right in front of your *eyes* today.' },
      { vi: 'Đêm xuống ngủ ngon với một *lương tâm* nhẹ nhàng và thanh thản.', en: 'Fall asleep peacefully knowing you acted with *integrity* today.' },
    ],
  },
  {
    id: 'top-dark-psychology-signs',
    topicKey: 'dark-psychology',
    keywords: ['dark psychology', 'tâm lý', 'đọc vị', 'dấu hiệu'],
    hookTemplate: '{N} DẤU HIỆU TÂM LÝ GIÚP BẠN ĐỌC VỊ NGƯỜI ĐỐI DIỆN TRONG VÀI GIÂY',
    author: '— Human Nature',
    items: [
      { vi: 'Bàn chân họ hướng về phía cửa chứng tỏ họ muốn *rời khỏi* cuộc trò chuyện.', en: 'Feet angled toward the exit quietly show they want to *leave*.' },
      { vi: 'Im lặng ba giây sau câu trả lời vòng vo sẽ khiến họ *tự nói* thêm sự thật.', en: 'Three seconds of calm silence pulls hidden *truths* out naturally.' },
      { vi: 'Khen ngợi quá mức ở lần gặp đầu thường che giấu một *ý đồ* phía sau.', en: 'Excessive instant flattery often masks a quiet hidden *motive*.' },
      { vi: 'Người hay nói xấu bạn cũ trước mặt bạn cũng sẽ *nói xấu* bạn sau lưng.', en: 'Whoever gossips freely about old friends will gossip about *you*.' },
      { vi: 'Quan sát cách họ đối xử với nhân viên phục vụ để thấy *bản chất* thật.', en: 'Watch how someone treats service staff to read real *character*.' },
      { vi: 'Câu đùa lặp lại nhiều lần thực chất chứa *suy nghĩ thật* của đối phương.', en: 'Repeated sarcastic jokes usually carry *honest* feelings inside.' },
      { vi: 'Người tự tin thật sự không bao giờ cần *hạ thấp* người khác để nổi bật.', en: 'Real confidence never needs to belittle others to feel *tall*.' },
      { vi: 'Sự thúc ép quyết định gấp gáp thường nhằm ngăn bạn *suy nghĩ* thấu đáo.', en: 'Artificial urgency is meant to stop you from *thinking* clearly.' },
      { vi: 'Khi một người liên tục đổi vai thành *nạn nhân*, hãy cẩn trọng lời kể họ.', en: 'Be cautious when someone plays the *victim* in every single story.' },
      { vi: 'Ánh mắt lảng tránh khi nhắc đến chi tiết cụ thể thường dấu hiệu *che giấu*.', en: 'Sudden tension around specific details often signals hidden *truth*.' },
      { vi: 'Nhất quán hành động theo năm tháng đáng tin gấp trăm lần *lời hứa* đầu môi.', en: 'Repeated action over months outweighs polished *promises* every time.' },
      { vi: 'Tin vào *trực giác* ban đầu khi cơ thể bạn cảm thấy không thoải mái.', en: 'Trust your quiet gut whenever someone’s warmth feels *forced*.' },
    ],
  },
  {
    id: 'top-late-night-pov',
    topicKey: 'late-night-pov',
    keywords: ['2 am', 'pov', 'đêm khuya', 'suy ngẫm'],
    hookTemplate: '{N} CẢM GIÁC CHỈ AI THỨC LÚC 2 GIỜ SÁNG MỚI THẤY THẤM THÍA',
    author: '— 2 AM POV',
    items: [
      { vi: 'Mở điện thoại lên lúc nửa đêm rồi chợt nhận ra chẳng biết *nhắn* cho ai.', en: 'Unlocking your phone at 2 AM and realizing nobody feels *safe* to text.' },
      { vi: 'Nghe một bài nhạc cũ bỗng nhớ lại phiên bản từng rất *vô tư* của mình.', en: 'One familiar song pulls back a younger, *carefree* version of you.' },
      { vi: 'Ban ngày cười nói mạnh mẽ, chỉ đợi căn phòng tắt đèn mới dám *thở dài*.', en: 'Smiling steadily all day, waiting for darkness just to *exhale*.' },
      { vi: 'Đọc lại tin nhắn xưa mới thấy thời gian đã *thay đổi* mọi thứ quá nhanh.', en: 'Reading old chats shows how quietly two people can turn *distant*.' },
      { vi: 'Không còn giận ai nữa, chỉ thấy *lòng nhẹ* hơn khi biết giữ khoảng cách.', en: 'No longer angry at anyone—simply grateful for quieter *distance*.' },
      { vi: 'Chợt nhận ra mình đã tự bước qua bao nhiêu đêm *một mình* rất giỏi.', en: 'Realizing suddenly how many dark nights you carried *alone*.' },
      { vi: 'Không khí yên tĩnh đến mức nghe rõ tiếng *kim đồng hồ* và nhịp thở.', en: 'The room grows quiet enough to hear every soft breath and *heartbeat*.' },
      { vi: 'Thôi không còn muốn giải thích bất kỳ hiểu lầm nào với *đám đông* nữa.', en: 'Outgrowing the urge to explain yourself to people who never *listened*.' },
      { vi: 'Tự pha một ly nước ấm và vỗ về trái tim từng chịu nhiều *tổn thương*.', en: 'Sipping warm water quietly while making peace with your *scars*.' },
      { vi: 'Hiểu rằng bình yên đôi khi chỉ là không còn *mong đợi* quá nhiều.', en: 'Discovering calm often means releasing heavy *expectations*.' },
      { vi: 'Tự nhủ ngày mai thức dậy sẽ tiếp tục sống thật *tử tế* với bản thân.', en: 'Promising yourself gentler mornings starting right when you *wake*.' },
      { vi: 'Nhắm mắt ngủ ngon sau khi đã tha thứ cho những ngày *non nớt* cũ.', en: 'Falling asleep softly after forgiving your own younger *mistakes*.' },
    ],
  },
  {
    id: 'top-quiet-wealth-habits',
    topicKey: 'quiet-wealth',
    keywords: ['quiet wealth', 'giàu ngầm', 'thói quen', 'tài chính'],
    hookTemplate: '{N} THÓI QUEN ÂM THẦM TẠO NÊN SỰ GIÀU CÓ BỀN VỮNG',
    author: '— Quiet Wealth',
    items: [
      { vi: 'Mua *tài sản* và thời gian tự do trước khi mua những món đồ khoe mẽ.', en: 'Buy assets and quiet *freedom* long before buying flashy logos.' },
      { vi: 'Giữ lối sống gọn nhẹ kể cả khi thu nhập tăng lên *gấp đôi*.', en: 'Keep your lifestyle grounded even when your income *doubles*.' },
      { vi: 'Dậy sớm hơn một giờ để học và nâng cấp *kỹ năng* có giá trị cao.', en: 'Protect your first morning hour for building high-value *skills*.' },
      { vi: 'Xây quỹ dự phòng an toàn ít nhất sáu tháng để *ngủ ngon* mỗi tối.', en: 'Build six calm months of savings so anxiety never steals *sleep*.' },
      { vi: 'Kín tiếng về thu nhập và kế hoạch đầu tư *dài hạn* của bản thân.', en: 'Keep your income and long-term plans completely *private*.' },
      { vi: 'Tránh xa mọi lời mời gọi kiếm tiền *siêu tốc* thiếu minh bạch.', en: 'Walk past overnight shortcuts and respect steady *compounding*.' },
      { vi: 'Đọc sách chuyên môn và mở rộng *tư duy* ít nhất hai mươi phút mỗi ngày.', en: 'Read twenty minutes daily to avoid years of expensive *mistakes*.' },
      { vi: 'Chọn bạn đồng hành biết bàn về *giá trị* thay vì so đo đồ hiệu.', en: 'Choose rooms talking craft and ideas instead of shallow *status*.' },
      { vi: 'Trả tiền đúng hạn, giữ *chữ tín* tuyệt đối trong mọi giao dịch nhỏ.', en: 'Guard your reputation with spotless *reliability* in small promises.' },
      { vi: 'Chăm sóc sức khỏe đều đặn vì thể lực tốt là *tài sản* lớn nhất.', en: 'Invest daily in sleep and health as your highest *asset*.' },
      { vi: 'Tạo nhiều nguồn thu bền vững thay vì phụ thuộc vào *một* cửa duy nhất.', en: 'Build quiet extra income streams before comfort makes you *lazy*.' },
      { vi: 'Không vay mượn tương lai chỉ để làm hài lòng ánh nhìn *tạm thời*.', en: 'Never sacrifice tomorrow’s peace for temporary outside *applause*.' },
    ],
  },
  {
    id: 'top-unspoken-rules',
    topicKey: 'unspoken-rules',
    keywords: ['unspoken rules', 'quy tắc ngầm', 'sự thật', 'cuộc sống'],
    hookTemplate: '{N} QUY TẮC NGẦM CỦA CUỘC SỐNG CÀNG HIỂU SỚM CÀNG BÌNH AN',
    author: '— Unspoken Rules',
    items: [
      { vi: 'Không ai rảnh rỗi đến giải cứu bạn, hãy tự trở thành *điểm tựa* trước.', en: 'Nobody is coming to rescue you; become your own steady *anchor*.' },
      { vi: 'Giữ kín mọi kế hoạch quan trọng cho đến khi *kết quả* hoàn thành.', en: 'Keep big moves private until the finished *results* speak.' },
      { vi: 'Đừng bao giờ tin hoàn toàn một lời hứa được nói trong lúc *cao hứng*.', en: 'Never build expectations on promises made purely in *excitement*.' },
      { vi: 'Ranh giới cá nhân rõ ràng là thứ tạo ra sự *tôn trọng* lâu dài.', en: 'Clear personal boundaries teach people how to *respect* you.' },
      { vi: 'Hầu hết mọi người đều bận lo chuyện họ, đừng sợ *ánh nhìn* phán xét.', en: 'People think about you far less than anxiety makes you *believe*.' },
      { vi: 'Khen ngợi trước đám đông, góp ý thẳng thắn ở nơi *riêng tư*.', en: 'Praise people publicly and correct them gently in *private*.' },
      { vi: 'Lời xin lỗi không đi kèm thay đổi hành vi chẳng có *giá trị* gì.', en: 'Apologies without changed behavior are merely hollow *noise*.' },
      { vi: 'Ai nói xấu người khác với bạn hôm nay cũng sẽ nói xấu *bạn* ngày mai.', en: 'Anyone gossiping eagerly to you will soon gossip about *you*.' },
      { vi: 'Đừng cố đánh thức người đang giả vờ *ngủ say* trước sự thật.', en: 'Stop wasting breath trying to prove points to closed *ears*.' },
      { vi: 'Khi chọn lựa phân vân, hãy chọn điều giúp bạn *ngủ ngon* nhất đêm nay.', en: 'When torn between options, choose what leaves your conscience *clean*.' },
      { vi: 'Sức khỏe tinh thần đắt giá hơn mọi cuộc cãi vã *thắng thua* vô nghĩa.', en: 'Your peace is worth more than winning meaningless *arguments*.' },
      { vi: 'Học cách điềm tĩnh giữa biến cố và giữ trọn *phẩm giá* của riêng mình.', en: 'Stay calm inside chaos and protect your own quiet *dignity*.' },
    ],
  },
];
