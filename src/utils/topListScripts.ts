import type { BilingualLine, FreeScriptTopicKey } from './freeScriptGenerator.ts';
import { EXTRA_TOP_LIST_SCRIPT_POOL } from './trendingTopicsPack.ts';

export interface TopListScriptTemplate {
  id: string;
  topicKey: FreeScriptTopicKey;
  keywords: string[];
  hookTemplate: string;
  author: string;
  items: BilingualLine[];
}

export const TOP_LIST_SCRIPT_POOL: TopListScriptTemplate[] = [
  {
    id: 'top-love-long-distance',
    topicKey: 'love',
    keywords: ['yêu xa', 'tình yêu', 'cảm giác', 'nhớ', 'màn hình', 'cái ôm', 'xa nhau'],
    hookTemplate: '{N} CẢM GIÁC CHỈ NGƯỜI YÊU XA MỚI HIỂU',
    author: '— Góc Yêu Xa',
    items: [
      {
        vi: 'Nhớ phát điên nhưng chỉ gặp nhau qua *màn hình*.',
        en: 'Missing each other endlessly yet only meeting through a screen.',
      },
      {
        vi: 'Cãi nhau xong không có *cái ôm* nào giảng hòa.',
        en: 'Ending an argument with no warm hug left to make peace.',
      },
      {
        vi: 'Nhìn người ta tay trong tay đi dạo mà chỉ biết *tủi thân* một mình.',
        en: 'Seeing couples walk hand in hand while quietly holding back tears.',
      },
      {
        vi: 'Mọi lời yêu thương đều phải gói gọn trong vài dòng *tin nhắn* đêm muộn.',
        en: 'Squeezing deep affection into late-night text messages.',
      },
      {
        vi: 'Chỉ mong một lần *ốm đau* có người chạy sang mang cho bát cháo nóng.',
        en: 'Wishing just once someone could rush over when you feel unwell.',
      },
      {
        vi: 'Đếm từng *ngày* trên lịch chỉ để chờ một cái hẹn gặp lại ngắn ngủi.',
        en: 'Counting days on the calendar for one brief reunion.',
      },
      {
        vi: 'Giữ chặt điện thoại ngủ quên vì sợ lỡ mất *giọng nói* quen thuộc.',
        en: 'Falling asleep on call just to keep a familiar voice close.',
      },
      {
        vi: 'Học cách *tự lập* và mạnh mẽ gấp đôi chỉ để người kia yên tâm.',
        en: 'Growing twice as strong so your partner can worry a little less.',
      },
      {
        vi: 'Khoảng cách địa lý không đáng sợ bằng việc một người dần *im lặng*.',
        en: 'Miles hurt far less than one heart slowly growing silent.',
      },
      {
        vi: 'Mỗi lần chia tay ở sân bay đều giả vờ *cười* rồi quay lưng đi khóc.',
        en: 'Smiling bravely at the gate before crying all the way home.',
      },
      {
        vi: 'Một câu hẹn "đợi ngày gặp lại" trở thành động lực đi qua trăm *đêm dài*.',
        en: 'One promise to reunite carries you through a hundred lonely nights.',
      },
      {
        vi: 'Nếu cùng nhau vượt qua *yêu xa*, không sóng gió nào dễ dàng chia cắt được.',
        en: 'Surviving long distance proves few storms can break you apart.',
      },
    ],
  },
  {
    id: 'top-love-true-signs',
    topicKey: 'love',
    keywords: ['tình yêu', 'thật lòng', 'thương', 'yêu', 'dấu hiệu', 'quan tâm'],
    hookTemplate: '{N} DẤU HIỆU NGƯỜI ẤY YÊU BẠN THẬT LÒNG',
    author: '— Góc Tình Yêu',
    items: [
      {
        vi: 'Họ luôn dành *thời gian* cho bạn dù lịch trình có bận rộn đến đâu.',
        en: 'They always make time for you no matter how busy life gets.',
      },
      {
        vi: 'Họ nhớ những chi tiết *nhỏ nhặt* mà chính bạn cũng vô tình quên mất.',
        en: 'They remember the smallest details you casually mentioned.',
      },
      {
        vi: 'Khi cãi vã, họ chọn *hạ cái tôi* xuống thay vì nói lời làm bạn tổn thương.',
        en: 'During arguments, they lower their ego instead of wounding your heart.',
      },
      {
        vi: 'Họ công khai sự *hiện diện* của bạn với gia đình và bạn bè thân thiết.',
        en: 'They proudly introduce you to the people who matter most.',
      },
      {
        vi: 'Họ lắng nghe bạn bằng cả *kiên nhẫn* chứ không vội phán xét đúng sai.',
        en: 'They listen with genuine patience instead of rushing to judge.',
      },
      {
        vi: 'Mọi kế hoạch tương lai của họ luôn có *bóng dáng* của bạn ở trong đó.',
        en: 'Their future plans naturally include space for both of you.',
      },
      {
        vi: 'Họ tôn trọng *ranh giới* và không gian riêng tư của bạn mỗi ngày.',
        en: 'They honor your personal boundaries and quiet space.',
      },
      {
        vi: 'Khi bạn yếu lòng nhất, họ là người *ở lại* lâu nhất bên cạnh.',
        en: 'When you feel fragile, they stay steadier than anyone else.',
      },
      {
        vi: 'Họ không dùng sự *im lặng* lạnh lùng để trừng phạt cảm xúc của bạn.',
        en: 'They never weaponize cold silence to punish your feelings.',
      },
      {
        vi: 'Ở bên cạnh họ, bạn được làm *chính mình* mà không cần gồng gánh.',
        en: 'Beside them, you feel safe being completely yourself.',
      },
      {
        vi: 'Họ nói ít nhưng luôn chứng minh tình cảm bằng *hành động* cụ thể.',
        en: 'They speak less yet prove devotion through steady actions.',
      },
      {
        vi: 'Họ bảo vệ *danh dự* và cảm xúc của bạn ngay cả khi bạn không có mặt.',
        en: 'They protect your dignity even when you are not in the room.',
      },
    ],
  },
  {
    id: 'top-love-breakup-mistakes',
    topicKey: 'love',
    keywords: ['tình yêu', 'sai lầm', 'tan vỡ', 'chia tay', 'yêu sai', 'ghen tuông'],
    hookTemplate: '{N} SAI LẦM KHIẾN TÌNH YÊU DỄ TAN VỠ NHẤT',
    author: '— Tâm Lý Tình Yêu',
    items: [
      {
        vi: 'Hy sinh quá mức đến mức đánh mất luôn *giá trị* và bản sắc riêng.',
        en: 'Over-giving until you lose your own identity and self-worth.',
      },
      {
        vi: 'Im lặng chịu đựng rồi kỳ vọng đối phương phải tự *đoán ý* mình.',
        en: 'Staying silent while expecting your partner to read your mind.',
      },
      {
        vi: 'Lôi chuyện quá khứ ra *trách móc* mỗi khi cả hai có bất đồng nhỏ.',
        en: 'Dragging old mistakes back into every minor disagreement.',
      },
      {
        vi: 'Kiểm soát chặt chẽ khiến tình yêu biến thành một *chiếc lồng* ngột ngạt.',
        en: 'Controlling every step until love feels like a heavy cage.',
      },
      {
        vi: 'So sánh người thương của mình với những *hình mẫu* hào nhoáng trên mạng.',
        en: 'Comparing your partner to filtered illusions on social media.',
      },
      {
        vi: 'Luôn muốn phân định *thắng thua* thay vì cùng nhau gỡ rối vấn đề.',
        en: 'Fighting to win an argument instead of solving the issue together.',
      },
      {
        vi: 'Xem sự *tử tế* và nhường nhịn của đối phương là điều hiển nhiên.',
        en: 'Taking your partner’s patience and kindness for granted.',
      },
      {
        vi: 'Cố gắng *thay đổi* bản chất người khác thay vì học cách thấu hiểu.',
        en: 'Trying to force someone to change instead of accepting who they are.',
      },
      {
        vi: 'Mang *năng lượng* tiêu cực bên ngoài trút hết lên người thương ở nhà.',
        en: 'Pouring outside stress onto the one person waiting at home.',
      },
      {
        vi: 'Quên mất những lời *cảm ơn* và cử chỉ dịu dàng như ngày mới quen.',
        en: 'Forgetting the simple warmth and gratitude of the early days.',
      },
      {
        vi: 'Đem mâu thuẫn riêng tư đi *kể lể* khắp nơi trước khi nói với nhau.',
        en: 'Sharing private wounds with outsiders before talking heart to heart.',
      },
      {
        vi: 'Coi trọng chiếc *điện thoại* hơn ánh mắt của người đang ngồi đối diện.',
        en: 'Giving more attention to a screen than the person beside you.',
      },
    ],
  },
  {
    id: 'top-love-smart-rules',
    topicKey: 'love',
    keywords: ['tình yêu', 'thông minh', 'trưởng thành', 'tự trọng', 'chân thành'],
    hookTemplate: '{N} ĐIỀU NGƯỜI TRƯỞNG THÀNH KHÔNG LÀM KHI YÊU',
    author: '— Triết Lý Tình Yêu',
    items: [
      {
        vi: 'Không bao giờ *cầu xin* sự chú ý từ một người cố tình phớt lờ mình.',
        en: 'Never beg for attention from someone who chooses to ignore you.',
      },
      {
        vi: 'Không đánh đổi toàn bộ *ước mơ* và bạn bè chỉ để làm hài lòng một người.',
        en: 'Never abandon your own dreams and friendships just to please one person.',
      },
      {
        vi: 'Không dùng lời *chia tay* làm vũ khí dọa nạt mỗi lúc nóng giận.',
        en: 'Never weaponize breakup threats whenever tempers rise.',
      },
      {
        vi: 'Không ở lại một mối quan hệ chỉ vì tiếc *thời gian* đã bỏ ra.',
        en: 'Never stay in the wrong relationship simply because of sunk time.',
      },
      {
        vi: 'Không tin vào lời *hứa hẹn* ngọt ngào khi hành động đi ngược hoàn toàn.',
        en: 'Never trust sweet promises when actions tell the opposite story.',
      },
      {
        vi: 'Không tự *hạ thấp* tiêu chuẩn sống của mình chỉ vì sợ cô đơn.',
        en: 'Never lower your standards out of fear of walking alone.',
      },
      {
        vi: 'Không *kiểm tra* điện thoại trong bí mật để tự chuốc thêm nghi ngờ.',
        en: 'Never spy in secret when trust should be built in the open.',
      },
      {
        vi: 'Không lấy *tổn thương* từ người cũ để trút lên người đến sau.',
        en: 'Never punish someone new for scars left by the past.',
      },
      {
        vi: 'Không bỏ bê việc *nâng cấp* bản thân dù đang hạnh phúc đến mấy.',
        en: 'Never stop growing yourself even in the happiest chapter of love.',
      },
      {
        vi: 'Không ép buộc ai phải *yêu mình* khi duyên phận đã thực sự cạn.',
        en: 'Never force love when destiny has quietly run its course.',
      },
      {
        vi: 'Không im lặng chấp nhận sự *thiếu tôn trọng* dưới danh nghĩa bao dung.',
        en: 'Never confuse enduring disrespect with true forgiveness.',
      },
      {
        vi: 'Không biến *tình yêu* thành toàn bộ thế giới, mà là một phần tươi đẹp của nó.',
        en: 'Let love enrich your world rather than replace everything in it.',
      },
    ],
  },
  {
    id: 'top-love-harsh-truths',
    topicKey: 'love',
    keywords: ['tình yêu', 'sự thật', 'duyên phận', 'hết yêu', 'thực tế'],
    hookTemplate: '{N} SỰ THẬT THỰC TẾ TRONG TÌNH YÊU',
    author: '— Trạm Cảm Xúc',
    items: [
      {
        vi: 'Người thực sự *thương bạn* sẽ không bao giờ để bạn phải đoán xem họ có yêu không.',
        en: 'Someone who truly loves you never leaves you guessing how they feel.',
      },
      {
        vi: 'Hết duyên không đáng sợ bằng việc cả hai *cố chấp* làm khổ nhau thêm.',
        en: 'Growing apart hurts less than stubbornly hurting each other to stay.',
      },
      {
        vi: 'Khi một người muốn rời đi, mọi lý do *bận rộn* đều trở nên hợp lý.',
        en: 'When someone wants to walk away, every excuse sounds suddenly urgent.',
      },
      {
        vi: 'Tình yêu đẹp nhất không phải không cãi vã, mà là cãi xong vẫn chọn *nắm tay*.',
        en: 'Healthy love is not zero conflict, it is choosing repair afterward.',
      },
      {
        vi: 'Cảm xúc ban đầu đưa hai người lại gần, nhưng *tử tế* mới giữ được nhau lâu.',
        en: 'Chemistry sparks the start, yet daily kindness sustains the bond.',
      },
      {
        vi: 'Đừng yêu bằng *tai* qua lời đường mật, hãy nhìn cách họ đối xử lúc bạn khó khăn.',
        en: 'Do not fall for sweet words; watch how they treat you in hard seasons.',
      },
      {
        vi: 'Sự *bình yên* khi ở cạnh một người quan trọng hơn mọi cảm giác hồi hộp.',
        en: 'Peace beside someone matters far more than constant emotional chaos.',
      },
      {
        vi: 'Bạn không thể *chữa lành* một trái tim không muốn thay đổi vì bạn.',
        en: 'You cannot heal a heart that refuses to meet you halfway.',
      },
      {
        vi: 'Người đến đúng lúc sẽ tự biết cách khiến bạn *mỉm cười* nhẹ nhõm.',
        en: 'The right person naturally brings ease instead of constant tears.',
      },
      {
        vi: 'Yêu đúng người bạn sẽ trở nên *rực rỡ* và tự tin hơn mỗi ngày.',
        en: 'With the right partner, you glow brighter and trust yourself more.',
      },
      {
        vi: 'Tin nhắn *trả lời chậm* kéo dài đôi khi chính là câu trả lời rõ ràng nhất.',
        en: 'Consistent silence and cold replies are already an answer.',
      },
      {
        vi: 'Muốn gặp được người *tử tế*, trước tiên hãy trở thành phiên bản vững vàng nhất.',
        en: 'Become the steady version of yourself you wish to meet in love.',
      },
    ],
  },
  {
    id: 'top-relationships-heart',
    topicKey: 'relationships',
    keywords: ['lòng người', 'đối nhân xử thế', 'xã giao', 'bạn bè', 'nhân sinh'],
    hookTemplate: '{N} SỰ THẬT VỀ LÒNG NGƯỜI CÀNG SỚM HIỂU CÀNG TỐT',
    author: '— Cổ Nhân',
    items: [
      {
        vi: 'Đừng kể *bí mật* của mình cho người khác chỉ vì hôm nay họ tỏ ra thân thiện.',
        en: 'Never trade your secrets simply because someone seems warm today.',
      },
      {
        vi: 'Khi bạn *sa cơ*, số người hỏi thăm thật lòng chỉ đếm trên đầu ngón tay.',
        en: 'In difficult seasons, true friends fit on the fingers of one hand.',
      },
      {
        vi: 'Giúp người chín lần chưa chắc được nhớ, từ chối một lần dễ thành *kẻ xấu*.',
        en: 'Nine favors fade quickly when you finally say no just once.',
      },
      {
        vi: 'Đừng bao giờ *tranh luận* hơn thua với người vốn mang sẵn thành kiến.',
        en: 'Never waste breath debating someone determined to misunderstand.',
      },
      {
        vi: 'Mối quan hệ nào cũng cần sự *cân bằng*, cho đi mãi mà không nhận sẽ tự gãy.',
        en: 'Every bond requires balance; one-sided giving eventually breaks.',
      },
      {
        vi: 'Người hay nói *xấu* người khác trước mặt bạn, sau lưng cũng nói vậy về bạn.',
        en: 'Anyone who gossips to you will eventually gossip about you.',
      },
      {
        vi: 'Sự *im lặng* có giáo dưỡng luôn thắng thế trước mọi lời công kích ồn ào.',
        en: 'Dignified silence always outlasts noisy provocation.',
      },
      {
        vi: 'Hãy giữ *ranh giới* rõ ràng ngay từ đầu để tránh hiểu lầm về sau.',
        en: 'Set clear boundaries early so resentment never takes root.',
      },
      {
        vi: 'Đừng khoe *thành công* với người đang ghen tị, cũng đừng than nghèo với người lạ.',
        en: 'Never boast to the envious nor beg sympathy from strangers.',
      },
      {
        vi: 'Kết giao với người *tích cực*, cuộc đời bạn tự nhiên bớt đi nửa phần sóng gió.',
        en: 'Walk with grounded people and half of life’s drama fades away.',
      },
      {
        vi: 'Chân thành nhưng phải có *trí tuệ*, hiền lành nhưng không được nhu nhược.',
        en: 'Stay sincere with wisdom; stay gentle without becoming weak.',
      },
      {
        vi: 'Thời gian là bộ lọc *công bằng* nhất cho mọi mối quan hệ trên đời.',
        en: 'Time remains the fairest filter for every connection in life.',
      },
    ],
  },
  {
    id: 'top-wealth-habits',
    topicKey: 'wealth',
    keywords: ['tiền bạc', 'giàu', 'tài chính', 'sự nghiệp', 'kiếm tiền', 'thói quen'],
    hookTemplate: '{N} THÓI QUEN ÂM THẦM GIÚP BẠN GIÀU LÊN BỀN VỮNG',
    author: '— Tư Duy Tài Chính',
    items: [
      {
        vi: 'Luôn trích ít nhất một phần thu nhập để *tích lũy* trước khi chi tiêu.',
        en: 'Pay your savings first before spending on anything else.',
      },
      {
        vi: 'Không mua những món đồ *xa xỉ* chỉ để gây ấn tượng với người không quan tâm bạn.',
        en: 'Stop buying status items merely to impress people who do not care.',
      },
      {
        vi: 'Đầu tư đều đặn vào *kiến thức* và kỹ năng tạo ra thu nhập cao mỗi tháng.',
        en: 'Invest steadily in skills that raise your earning power.',
      },
      {
        vi: 'Tránh xa mọi cạm bẫy *làm giàu* nhanh chóng không có nền tảng thực tế.',
        en: 'Walk away from overnight wealth promises without real value.',
      },
      {
        vi: 'Ghi chép *dòng tiền* rõ ràng để biết tiền của mình đang chảy đi đâu.',
        en: 'Track your cash flow honestly so small leaks stop draining you.',
      },
      {
        vi: 'Xây dựng quỹ *dự phòng* an toàn để không hoảng loạn khi có biến cố.',
        en: 'Keep an emergency buffer so surprises never force panic choices.',
      },
      {
        vi: 'Quý trọng từng *giờ* rảnh rỗi buổi tối thay vì lãng phí vào tin tức vô bổ.',
        en: 'Protect your quiet evening hours from mindless scrolling.',
      },
      {
        vi: 'Kết nối với những người *giỏi giang* hơn để mở rộng tầm nhìn nghề nghiệp.',
        en: 'Learn around people ahead of you to stretch your standards.',
      },
      {
        vi: 'Giữ *chữ tín* tuyệt đối trong từng hợp đồng và lời hứa công việc nhỏ nhất.',
        en: 'Guard your reliability in every small promise and deal.',
      },
      {
        vi: 'Tạo nhiều hơn một nguồn *thu nhập* để cuộc sống luôn có điểm tựa vững chắc.',
        en: 'Build a second stream of income before you ever need it.',
      },
      {
        vi: 'Kiên nhẫn giữ *kỷ luật* nhiều năm thay vì bỏ cuộc sau vài tháng đầu tiên.',
        en: 'Stay patient for years instead of quitting after ninety days.',
      },
      {
        vi: 'Biết đủ trong *sinh hoạt* hàng ngày nhưng không ngừng tiến lên trong công việc.',
        en: 'Live simply at home while aiming boldly in your craft.',
      },
    ],
  },
  {
    id: 'top-selfworth-respect',
    topicKey: 'self-worth',
    keywords: ['giá trị', 'bản thân', 'tự trọng', 'nâng cấp', 'tôn trọng'],
    hookTemplate: '{N} NGUYÊN TẮC ĐỂ KHÔNG BAO GIỜ BỊ COI THƯỜNG',
    author: '— Đạo Lý Sống',
    items: [
      {
        vi: 'Nói là làm, giữ *lời hứa* với chính bản thân mình trước tiên.',
        en: 'Keep every promise you quietly make to yourself first.',
      },
      {
        vi: 'Biết nói *không* dứt khoát với những yêu cầu vượt quá giới hạn chịu đựng.',
        en: 'Say no cleanly whenever demands cross your healthy boundaries.',
      },
      {
        vi: 'Chăm chút cho *sức khỏe* và ngoại hình gọn gàng dù ở một mình.',
        en: 'Care for your body and posture even when nobody watches.',
      },
      {
        vi: 'Không chạy theo van xin khi bị ai đó *ghẻ lạnh* hay xem nhẹ.',
        en: 'Never chase warmth from anyone who chooses coldness.',
      },
      {
        vi: 'Không tự *bôi xấu* bản thân chỉ để mua tiếng cười cho đám đông.',
        en: 'Never belittle yourself merely to entertain a crowd.',
      },
      {
        vi: 'Giữ thái độ *điềm tĩnh* trước lời khen ngợi lẫn tiếng chê bai vô căn cứ.',
        en: 'Stay balanced through both sudden praise and hollow criticism.',
      },
      {
        vi: 'Không ngừng *học hỏi* để có tiếng nói chuyên môn vững vàng ở nơi làm việc.',
        en: 'Sharpen your craft daily so your competence speaks for itself.',
      },
      {
        vi: 'Tự chủ về *tài chính* để luôn có quyền lựa chọn cuộc sống mình muốn.',
        en: 'Build financial independence so you never lose your choices.',
      },
      {
        vi: 'Đứng thẳng lưng, nhìn thẳng và nói chuyện *rõ ràng* với sự tự tin.',
        en: 'Speak clearly and stand tall without shrinking to fit.',
      },
      {
        vi: 'Sẵn sàng rời khỏi bàn tiệc mà sự *tôn trọng* không còn được bày lên.',
        en: 'Leave any table gracefully the moment respect disappears.',
      },
      {
        vi: 'Tập trung giải quyết *vấn đề* thay vì đổ lỗi cho hoàn cảnh xung quanh.',
        en: 'Own the solution calmly instead of blaming circumstances.',
      },
      {
        vi: 'Giá trị của bạn nằm ở *bản lĩnh* bên trong chứ không phải lời đánh giá bên ngoài.',
        en: 'Your worth lives in your character, never in passing opinions.',
      },
    ],
  },
  {
    id: 'top-mindset-calm',
    topicKey: 'mindset',
    keywords: ['tỉnh thức', 'bình tâm', 'cảm xúc', 'điềm tĩnh', 'suy nghĩ'],
    hookTemplate: '{N} CÁCH GIỮ TÂM BÌNH AN GIỮA ĐỜI BÃO GIÔNG',
    author: '— Thiền Ngữ',
    items: [
      {
        vi: 'Nhận diện cơn *nóng giận* trong ba giây trước khi mở miệng đáp trả.',
        en: 'Pause three full seconds before answering out of anger.',
      },
      {
        vi: 'Buông bỏ nhu cầu phải *kiểm soát* những việc nằm ngoài tầm tay.',
        en: 'Release the urge to control outcomes beyond your reach.',
      },
      {
        vi: 'Giảm bớt thời gian đọc *tin tiêu cực* vào mỗi buổi sáng thức dậy.',
        en: 'Protect your morning mind from endless bad news.',
      },
      {
        vi: 'Chấp nhận rằng không phải ai trên đời cũng có nghĩa vụ *thích* mình.',
        en: 'Accept peacefully that not everyone is meant to like you.',
      },
      {
        vi: 'Sống trọn vẹn trong *hiện tại* thay vì dằn vặt mãi chuyện hôm qua.',
        en: 'Anchor your attention in today instead of yesterday’s regrets.',
      },
      {
        vi: 'Dành mười lăm phút *tĩnh lặng* mỗi ngày để lắng nghe hơi thở mình.',
        en: 'Spend fifteen quiet minutes daily just breathing without noise.',
      },
      {
        vi: 'Biết ơn những điều *bình dị* đang có trước khi chạy theo thứ xa vời.',
        en: 'Notice ordinary blessings before chasing distant milestones.',
      },
      {
        vi: 'Không suy diễn *quá mức* về những câu nói vô tình của người xung quanh.',
        en: 'Stop over-analyzing casual remarks made by passing people.',
      },
      {
        vi: 'Tha thứ cho *quá khứ* để trái tim bạn có chỗ cho niềm vui mới.',
        en: 'Forgive the past so your heart has room for fresh peace.',
      },
      {
        vi: 'Tin rằng mọi biến cố xảy đến đều mang theo một *bài học* trưởng thành.',
        en: 'Trust that every storm arrives carrying a quiet lesson.',
      },
      {
        vi: 'Ngủ đủ giấc và bước đi *chậm rãi* hơn giữa nhịp sống hối hả.',
        en: 'Rest deeply and slow your pace amidst a hurried world.',
      },
      {
        vi: 'Tâm càng *tĩnh lặng*, trí tuệ bên trong bạn càng trở nên sáng suốt.',
        en: 'The calmer your mind stays, the clearer every answer becomes.',
      },
    ],
  },
  {
    id: 'top-discipline-breakthrough',
    topicKey: 'discipline',
    keywords: ['kỷ luật', 'kiên trì', 'thành công', 'bứt phá', 'mục tiêu'],
    hookTemplate: '{N} THÓI QUEN KỶ LUẬT TẠO NÊN BỨT PHÁ NGOẠN MỤC',
    author: '— Triết Lý Thành Công',
    items: [
      {
        vi: 'Làm việc *quan trọng* nhất ngay từ đầu giờ sáng khi đầu óc còn minh mẫn.',
        en: 'Tackle your hardest task first thing in the fresh morning.',
      },
      {
        vi: 'Hành động đều đặn ngay cả trong những ngày không có chút *cảm hứng* nào.',
        en: 'Show up steadily even on days with zero motivation.',
      },
      {
        vi: 'Chia mục tiêu lớn thành từng bước *nhỏ gọn* hoàn thành mỗi ngày.',
        en: 'Break giant goals into small promises you can win daily.',
      },
      {
        vi: 'Tắt thông báo *điện thoại* khi bước vào khung giờ làm việc tập trung.',
        en: 'Silence phone alerts during deep focus blocks.',
      },
      {
        vi: 'Không trì hoãn sang *ngày mai* những việc chỉ mất năm phút để làm xong.',
        en: 'Never postpone to tomorrow what takes five minutes today.',
      },
      {
        vi: 'Đọc sách hoặc học kỹ năng mới tối thiểu *hai mươi* phút mỗi đêm.',
        en: 'Read or practice a useful skill for twenty minutes nightly.',
      },
      {
        vi: 'Rèn luyện *thể chất* đều đặn để có nguồn năng lượng bền bỉ suốt cả tuần.',
        en: 'Train your body consistently to sustain steady focus.',
      },
      {
        vi: 'Tổng kết lại *tiến độ* cuối tuần để điều chỉnh kịp thời thay vì chờ cuối năm.',
        en: 'Review your weekly progress instead of drifting all year.',
      },
      {
        vi: 'Dám *từ chối* những cuộc vui vô nghĩa để bảo vệ giấc ngủ và mục tiêu.',
        en: 'Decline empty distractions to guard your sleep and mission.',
      },
      {
        vi: 'Không so sánh *chặng đường* của mình với kết quả cuối của người khác.',
        en: 'Measure against yesterday’s self instead of someone else’s highlight.',
      },
      {
        vi: 'Âm thầm làm việc khi người khác còn đang *bận rộn* khoe kế hoạch.',
        en: 'Work quietly while others stay busy announcing plans.',
      },
      {
        vi: 'Giữ nhịp độ *bền bỉ* liên tục chín mươi ngày, kết quả sẽ khiến bạn bất ngờ.',
        en: 'Stay faithful for ninety days straight and watch everything shift.',
      },
    ],
  },
  {
    id: 'top-youth-lessons',
    topicKey: 'youth',
    keywords: ['tuổi trẻ', 'thời gian', 'bài học', 'thanh xuân', 'trưởng thành'],
    hookTemplate: '{N} BÀI HỌC TUỔI TRẺ CÀNG NHẬN RA SỚM CÀNG ĐỠ TIẾC',
    author: '— Thanh Xuân',
    items: [
      {
        vi: 'Thời gian trôi nhanh hơn bạn tưởng, đừng lãng phí vào những *chuyện vô bổ*.',
        en: 'Years pass faster than you think; spend them on what truly matters.',
      },
      {
        vi: 'Sức khỏe ở tuổi hai mươi là vốn liếng, đừng đem *bán rẻ* cho những đêm thức trắng.',
        en: 'Youthful health is capital—stop trading it away carelessly.',
      },
      {
        vi: 'Gọi điện về hỏi thăm *cha mẹ* nhiều hơn khi họ vẫn còn khỏe mạnh.',
        en: 'Call your parents often while they still wait cheerfully by the phone.',
      },
      {
        vi: 'Đừng ngại *thất bại* sớm ở tuổi trẻ, vì đó là học phí rẻ nhất đời người.',
        en: 'Never fear failing young; early lessons cost the least.',
      },
      {
        vi: 'Ngoại ngữ và kỹ năng *giao tiếp* sẽ mở ra hàng trăm cánh cửa cơ hội.',
        en: 'Clear communication and new languages unlock unexpected doors.',
      },
      {
        vi: 'Đừng chạy theo số đông chỉ vì sợ bị gọi là *khác biệt*.',
        en: 'Never follow the crowd merely out of fear of standing apart.',
      },
      {
        vi: 'Tình yêu tuổi trẻ rất đẹp, nhưng đừng quên xây *sự nghiệp* cho riêng mình.',
        en: 'Cherish young love without neglecting the work that builds your wings.',
      },
      {
        vi: 'Ít bạn cũng được, miễn đó là những người *chân thành* và cùng chí hướng.',
        en: 'A small circle of sincere friends beats a loud room of strangers.',
      },
      {
        vi: 'Học cách *tiết kiệm* từ đồng lương đầu tiên thay vì tiêu hết rồi mới nghĩ.',
        en: 'Learn to save from your first paycheck rather than waiting.',
      },
      {
        vi: 'Đọc nhiều sách hay và đi đến nhiều vùng đất mới để mở rộng *tâm trí*.',
        en: 'Read deeply and travel thoughtfully to widen your horizon.',
      },
      {
        vi: 'Đừng trì hoãn ước mơ chờ đến khi *đủ điều kiện*, hãy bắt đầu từ hôm nay.',
        en: 'Stop waiting for perfect timing—begin gently right where you stand.',
      },
      {
        vi: 'Hạnh phúc lớn nhất là nhìn lại tuổi trẻ không phải thốt lên hai chữ *giá như*.',
        en: 'Live brightly so your future self has fewer regrets.',
      },
    ],
  },
  {
    id: 'top-letting-go-peace',
    topicKey: 'letting-go',
    keywords: ['buông bỏ', 'chữa lành', 'nhẹ lòng', 'tổn thương', 'bình yên'],
    hookTemplate: '{N} THỨ NÊN BUÔNG BỎ ĐỂ CUỘC ĐỜI NHẸ NHÀNG HƠN',
    author: '— Chữa Lành',
    items: [
      {
        vi: 'Buông bỏ những mối quan hệ chỉ còn lại *trách móc* và mệt mỏi.',
        en: 'Let go of bonds that bring nothing left except exhaustion.',
      },
      {
        vi: 'Buông bỏ nỗi ám ảnh về *lỗi lầm* cũ không còn sửa lại được nữa.',
        en: 'Release the weight of old mistakes you can no longer rewrite.',
      },
      {
        vi: 'Buông bỏ thói quen *so sánh* cuộc đời mình với thành công của người khác.',
        en: 'Drop the habit of measuring your path against someone else’s clock.',
      },
      {
        vi: 'Buông bỏ mong muốn làm *hài lòng* tất cả mọi người xung quanh.',
        en: 'Let go of trying to keep everybody pleased at your own expense.',
      },
      {
        vi: 'Buông bỏ sự *oán giận* vì người đau khổ nhất khi giữ nó chính là bạn.',
        en: 'Release silent resentment—you are the one carrying its weight.',
      },
      {
        vi: 'Buông bỏ nỗi sợ bị *từ chối* khiến bạn chần chừ trước cơ hội tốt.',
        en: 'Let go of the fear of rejection holding back your next leap.',
      },
      {
        vi: 'Buông bỏ chiếc *mặt nạ* mạnh mẽ khi ở một mình để được thở thật nhẹ.',
        en: 'Take off the armor when alone and allow yourself to rest.',
      },
      {
        vi: 'Buông bỏ những *kỳ vọng* mù quáng vào người đã nhiều lần làm bạn thất vọng.',
        en: 'Stop expecting water from a well that repeatedly runs dry.',
      },
      {
        vi: 'Buông bỏ thói quen *thức khuya* suy nghĩ về chuyện không có lời giải.',
        en: 'Release midnight overthinking over questions time will settle.',
      },
      {
        vi: 'Buông bỏ áp lực phải *hoàn hảo* mới được phép bắt đầu lại.',
        en: 'Let go of perfectionism so you can finally begin again.',
      },
      {
        vi: 'Buông tay không phải là *thua cuộc*, mà là trao cho mình quyền được bình yên.',
        en: 'Letting go is not defeat—it is choosing peace over chaos.',
      },
      {
        vi: 'Bàn tay chỉ có thể đón *điều mới mẻ* khi bạn chịu mở ra buông thứ cũ.',
        en: 'Open hands can only welcome new blessings once they release the old.',
      },
    ],
  },
  {
    id: 'top-family-gratitude',
    topicKey: 'family',
    keywords: ['gia đình', 'cha mẹ', 'chữ hiếu', 'nhà', 'yêu thương'],
    hookTemplate: '{N} ĐIỀU Ý NGHĨA NHẤT VỀ CHA MẸ VÀ GIA ĐÌNH',
    author: '— Chữ Hiếu',
    items: [
      {
        vi: 'Cơm ngoài hàng ngon mấy cũng không bằng bữa cơm *ấm áp* bên mâm gia đình.',
        en: 'No fancy restaurant matches a simple warm meal back home.',
      },
      {
        vi: 'Cha mẹ già đi mỗi ngày nhanh hơn tốc độ *trưởng thành* của chúng ta.',
        en: 'Parents grow older faster than we notice while chasing dreams.',
      },
      {
        vi: 'Đừng dành giọng *cáu gắt* cho người thân còn lời dịu dàng lại cho người ngoài.',
        en: 'Never save patience for strangers while snapping at loved ones.',
      },
      {
        vi: 'Quà cáp đắt tiền không quý bằng một buổi chiều *ngồi nghe* cha mẹ kể chuyện.',
        en: 'Expensive gifts mean less than an unhurried afternoon listening.',
      },
      {
        vi: 'Ngoài kia có giông bão đến mấy, *cánh cửa* nhà vẫn luôn mở chờ bạn về.',
        en: 'No matter how fierce the storm outside, home waits with open doors.',
      },
      {
        vi: 'Tóc mẹ bạc thêm từng sợi chính là cái giá đổi lấy *bình yên* của con.',
        en: 'Every silver strand of hair carries years poured quietly into you.',
      },
      {
        vi: 'Đừng chờ đến khi *thành đạt* mới báo hiếu, hãy thương yêu từ hôm nay.',
        en: 'Do not wait until you feel rich to show warmth to your parents.',
      },
      {
        vi: 'Một câu hỏi thăm sức khỏe mỗi tuần đủ làm *cha mẹ* vui suốt nhiều ngày.',
        en: 'One gentle weekly phone call brightens their entire week.',
      },
      {
        vi: 'Anh em trong nhà nhường nhau một câu, *hòa khí* giữ trọn cả đời.',
        en: 'A single word of patience among siblings protects lifelong harmony.',
      },
      {
        vi: 'Gia đình không cần giàu sang, chỉ cần bước vào thấy *tiếng cười* là đủ.',
        en: 'A home needs no luxury—laughter at the door is wealth enough.',
      },
      {
        vi: 'Hãy kiên nhẫn với cha mẹ như cách họ từng *tập đi* cho bạn thuở bé.',
        en: 'Stay patient with aging parents just as they carried your first steps.',
      },
      {
        vi: 'Còn cha còn mẹ là còn *bầu trời* bình yên nhất trên thế gian này.',
        en: 'Having parents beside you remains life’s quietest shelter.',
      },
    ],
  },
  {
    id: 'top-karma-kindness',
    topicKey: 'karma',
    keywords: ['nhân quả', 'thiện lương', 'tử tế', 'gieo nhân', 'phúc đức'],
    hookTemplate: '{N} QUY LUẬT NHÂN QUẢ ĐỜI NGƯỜI AI CŨNG GẶP',
    author: '— Đạo Lý Nhân Quả',
    items: [
      {
        vi: 'Mỗi lời nói *tử tế* bạn trao đi đều âm thầm tích lại phúc lành cho chính mình.',
        en: 'Every gentle word you offer quietly returns as unseen grace.',
      },
      {
        vi: 'Thứ gì đạt được bằng cách *gian dối* sớm muộn cũng rời đi theo cách đau lòng.',
        en: 'Anything gained through deceit eventually leaves twice as painfully.',
      },
      {
        vi: 'Giúp người trong lúc *hoạn nạn*, trời xanh tự khắc an bài lối thoát cho bạn.',
        en: 'Lift others in dark hours and life opens quiet doors for you.',
      },
      {
        vi: 'Người hay *oán trách* càng dễ gặp trắc trở, người biết ơn càng đón nhiều may mắn.',
        en: 'Grateful hearts notice blessings that bitter minds walk right past.',
      },
      {
        vi: 'Đừng cười nhạo *khó khăn* của người khác, bởi cuộc đời luôn xoay vần không báo trước.',
        en: 'Never mock another’s struggle; seasons turn faster than you expect.',
      },
      {
        vi: 'Làm điều tốt không cần *khoe khoang*, tâm thanh thản đã là phần thưởng lớn nhất.',
        en: 'Quiet goodness needs no audience; inner peace is already its reward.',
      },
      {
        vi: 'Nợ *ân tình* nhớ trả sớm, tổn thương cũ nhớ tha thứ sớm cho nhẹ lòng.',
        en: 'Repay kindness promptly and release old grudges early.',
      },
      {
        vi: 'Sống *ngay thẳng* ban đầu có thể chậm hơn, nhưng đường dài luôn vững chãi nhất.',
        en: 'Walking honestly may start slower yet stands unshaken in the end.',
      },
      {
        vi: 'Phúc đức không nằm ở lời *khấn nguyện*, mà ở cách bạn đối đãi với từng sinh linh.',
        en: 'Blessing lives less in loud wishes than in how gently you treat others.',
      },
      {
        vi: 'Gieo *bình an* cho người khác, đêm về giấc ngủ của chính bạn tự nhiên sâu hơn.',
        en: 'Sow peace around you and your own nights grow restful.',
      },
      {
        vi: 'Trời không phụ người *lương thiện*, chỉ là quả ngọt cần thời gian để chín.',
        en: 'Kindness is never wasted; sweet fruit simply takes time to ripen.',
      },
      {
        vi: 'Giữ một trái tim *sáng trong* giữa cuộc đời phức tạp là bản lĩnh cao quý nhất.',
        en: 'Keeping a clean heart in a noisy world is true strength.',
      },
    ],
  },
  {
    id: 'top-loneliness-strong',
    topicKey: 'loneliness',
    keywords: ['cô đơn', 'độc lập', 'một mình', 'trưởng thành', 'mạnh mẽ'],
    hookTemplate: '{N} SỰ THẬT KHI BẠN TẬP SỐNG ĐỘC LẬP VÀ BẢN LĨNH',
    author: '— Góc Suy Ngẫm',
    items: [
      {
        vi: 'Một mình không đáng sợ bằng việc ở giữa *đám đông* mà vẫn thấy lạc lõng.',
        en: 'Being alone hurts less than feeling invisible in the wrong crowd.',
      },
      {
        vi: 'Khoảng thời gian *im lặng* một mình chính là lúc bạn trưởng thành nhanh nhất.',
        en: 'Quiet seasons of solitude shape your deepest clarity.',
      },
      {
        vi: 'Tự mình bước qua *bóng tối* xong, bạn chẳng còn sợ bất kỳ giông bão nào nữa.',
        en: 'Once you survive dark nights alone, few storms can shake you.',
      },
      {
        vi: 'Không cần *đi chung* cho có tụ, đi một mình đúng hướng còn quý hơn nhiều.',
        en: 'Walking alone in the right direction beats drifting with the wrong group.',
      },
      {
        vi: 'Khi tự làm điểm tựa cho chính mình, bạn không còn dễ *sụp đổ* vì ai.',
        en: 'When you become your own anchor, no departure ruins your peace.',
      },
      {
        vi: 'Đêm khuya là lúc hiểu rõ nhất bản thân thật sự *cần gì* trong cuộc đời.',
        en: 'Late silence reveals what your heart genuinely seeks.',
      },
      {
        vi: 'Cô đơn rèn cho bạn sự *tỉnh táo* để không chọn nhầm người chỉ vì trống trải.',
        en: 'Solitude sharpens wisdom so loneliness never picks the wrong company.',
      },
      {
        vi: 'Một tách trà nóng, một trang sách hay cũng đủ làm *cuối tuần* thật dịu êm.',
        en: 'Warm tea and a quiet book can turn an ordinary evening golden.',
      },
      {
        vi: 'Những người có *nội lực* lớn đều từng đi qua quãng đường dài chỉ có một mình.',
        en: 'Everyone with quiet depth once walked a long stretch alone.',
      },
      {
        vi: 'Yêu thương *bản thân* đủ đầy rồi, người xứng đáng tự nhiên sẽ bước vào.',
        en: 'Become whole in solitude first, and worthy company follows.',
      },
      {
        vi: 'Độc lập trong *suy nghĩ* giúp bạn không bị cuốn theo tin đồn ngoài kia.',
        en: 'Independent thinking keeps you steady amidst passing noise.',
      },
      {
        vi: 'Rồi bạn sẽ biết ơn những ngày *một mình* đã rèn giũa nên phiên bản hôm nay.',
        en: 'One day you will thank those quiet seasons for forging your strength.',
      },
    ],
  },
  ...EXTRA_TOP_LIST_SCRIPT_POOL,
];
