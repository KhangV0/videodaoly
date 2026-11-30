import type {
  ChannelPreset,
  SceneItem,
  ViralSettings,
} from '../types/studio';
import { detectScriptIsPredominantlyEnglish } from './scriptPerspective';

export type QuoteTopicKey =
  | 'all'
  | 'two-person'
  | 'english-global'
  | 'discipline'
  | 'letting-go'
  | 'mindset'
  | 'wealth'
  | 'relationships'
  | 'suy';

export interface OfflineQuoteTemplate {
  id: string;
  topic: Exclude<QuoteTopicKey, 'all'>;
  title: string;
  hook: string;
  author: string;
  lines: string[];
}

export const QUOTE_TOPIC_LABELS: Array<{ key: QuoteTopicKey; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'english-global', label: 'English US/UK' },
  { key: 'two-person', label: 'Tâm sự 2 người: Anh & Em' },
  { key: 'suy', label: 'Tâm trạng Suy' },
  { key: 'mindset', label: 'Tỉnh ngộ' },
  { key: 'letting-go', label: 'Buông bỏ' },
  { key: 'discipline', label: 'Kỷ luật' },
  { key: 'relationships', label: 'Nhân sinh' },
  { key: 'wealth', label: 'Tài chính' },
];

export const OFFLINE_ENGLISH_HOOK_BANK: string[] = [
  'NOBODY TELLS YOU THIS ABOUT INNER PEACE',
  '5 QUIET SIGNS YOU ARE ACTUALLY GROWING',
  'POV: YOU STOPPED EXPLAINING YOURSELF AT 2 AM',
  'UNPOPULAR TRUTH ABOUT BEING TOO KIND',
  'A STOIC LESSON WORTH READING TWICE',
  'WHAT SILENCE TEACHES YOU AFTER 25',
  'STOP CHASING PEOPLE WHO ALREADY LEFT',
  '4 QUIET HABITS OF DISCIPLINED MINDS',
  'THE HARDEST LESSON IN MATURE LOVE',
  'REAL CONFIDENCE IS ALWAYS QUIET',
  'DARK PSYCHOLOGY: HOW TO READ SILENCE',
  'TWO HEARTS: STILL STANDING BESIDE YOU',
];

export const OFFLINE_HOOK_BANK: string[] = [
  'ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT MỎI...',
  'SỰ THẬT PHŨ PHÀNG SAU TUỔI 25',
  'CÀNG TRƯỞNG THÀNH, CÀNG PHẢI GIỮ IM LẶNG',
  '3 DẤU HIỆU CỦA NGƯỜI ĐANG ÂM THẦM MẠNH LÊN',
  'AI RỒI CŨNG PHẢI TỰ CHỮA LÀNH CHÍNH MÌNH',
  'ĐỌC CHẬM LẠI 10 GIÂY ĐỂ TỈNH NGỘ',
  'ĐỪNG CỐ LÀM HÀI LÒNG TẤT CẢ MỌI NGƯỜI',
  'KHOẢNH KHẮC BẠN BẮT ĐẦU SỰ NGHIỆP THẬT SỰ',
  'NGƯỜI THÔNG MINH KHÔNG BAO GIỜ KỂ LỂ NỖI ĐAU',
  'CỨ IM LẶNG MÀ LÀM, RỒI THỜI GIAN SẼ TRẢ LỜI',
  'NẾU HÔM NAY THẤY CHÔNG CHÊNH, HÃY NGHE CÂU NÀY',
  'ĐỪNG ĐỂ LÒNG TỐT BỊ XEM LÀ HIỂN NHIÊN',
  '2 GIỜ SÁNG LÀ LÚC ĐẦU ÓC TỰ LÀM KHỔ CHÍNH MÌNH',
  'NGOÀI MẶT CƯỜI NÓI BÌNH THƯỜNG, BÊN TRONG ĐÃ MỆT NHOÀI',
  'BUỒN NHẤT LÀ NGƯỜI TỪNG RẤT THÂN NAY HÓA NGƯỜI DƯNG',
  'ĐAU NHẤT LÀ THƯƠNG MỘT NGƯỜI CHỈ COI MÌNH LÀ BẠN',
  'BÌNH YÊN NHẤT LÀ KHI ANH VÀ EM CÙNG CHUNG MỘT NHỊP THỞ',
  'EM À, ANH MỆT RỒI, VÌ ANH MÃI LÀ NGƯỜI ĐI PHÍA SAU EM',
];

export const OFFLINE_QUOTE_TEMPLATES: OfflineQuoteTemplate[] = [
  {
    id: 'q-silence-strength',
    topic: 'mindset',
    title: 'Sức mạnh của sự im lặng',
    hook: 'CÀNG TRƯỞNG THÀNH, CÀNG PHẢI GIỮ IM LẶNG',
    author: '— Cổ nhân',
    lines: [
      'Đừng bao giờ *giải thích* bản thân với người không muốn hiểu bạn.',
      'Sự *im lặng* đúng lúc [ngừng 0.6s] chính là câu trả lời mạnh mẽ nhất.',
      'Hãy tập trung xây dựng *giá trị* của riêng mình mỗi ngày.',
    ],
  },
  {
    id: 'q-letting-go-peace',
    topic: 'letting-go',
    title: 'Buông đúng lúc để nhẹ lòng',
    hook: 'ĐỪNG CỐ GIỮ NHỮNG GÌ KHÔNG THUỘC VỀ MÌNH',
    author: '— Thiền ngữ',
    lines: [
      'Có những người đi qua đời bạn [ngừng 0.5s] chỉ để dạy bạn cách *buông tay*.',
      'Cầm lên được thì *đặt xuống* được, đừng tự làm khổ trái tim mình.',
      'Khi bạn thôi cưỡng cầu, *bình yên* tự khắc tìm về.',
    ],
  },
  {
    id: 'q-discipline-quiet',
    topic: 'discipline',
    title: 'Kỷ luật trong âm thầm',
    hook: '3 THÁNG ÂM THẦM, 1 NĂM BỨT PHÁ',
    author: '— Triết lý sống',
    lines: [
      'Thành công không đến từ những lời *hứa hẹn* lúc nửa đêm.',
      'Nó đến từ những ngày bạn *mệt mỏi* nhất [ngừng 0.5s] nhưng vẫn không bỏ cuộc.',
      'Hãy *kỷ luật* trong im lặng, kết quả sẽ thay bạn lên tiếng.',
    ],
  },
  {
    id: 'q-kindness-boundary',
    topic: 'relationships',
    title: 'Lòng tốt cần có ranh giới',
    hook: 'ĐỪNG ĐỂ LÒNG TỐT BỊ XEM LÀ HIỂN NHIÊN',
    author: '— Nhân sinh',
    lines: [
      'Bạn giúp người chín lần, một lần từ chối [ngừng 0.5s] họ liền quên hết *ân tình*.',
      'Lòng tốt không có *ranh giới* chỉ khiến bản thân chịu nhiều tổn thương.',
      'Hãy *tử tế* đúng người, và kiên quyết nói không đúng lúc.',
    ],
  },
  {
    id: 'q-money-freedom',
    topic: 'wealth',
    title: 'Tiền bạc mua sự chủ động',
    hook: 'SỰ THẬT PHŨ PHÀNG SAU TUỔI 25',
    author: '— Thực tế',
    lines: [
      'Người ta nói tiền không mua được hạnh phúc [ngừng 0.5s] nhưng thiếu tiền mọi thứ đều *chông chênh*.',
      'Tiền không phải tất cả, nhưng là tấm khiên *bảo vệ* gia đình lúc biến cố.',
      'Hãy yêu thương bằng trái tim, và *kiếm tiền* bằng cái đầu tỉnh táo.',
    ],
  },
  {
    id: 'q-self-healing',
    topic: 'letting-go',
    title: 'Tự chữa lành giữa đêm',
    hook: 'AI RỒI CŨNG PHẢI TỰ CHỮA LÀNH CHÍNH MÌNH',
    author: '— Trạm Cảm Xúc',
    lines: [
      'Đừng chờ một ai đó đến *cứu rỗi* những ngày mưa trong lòng bạn.',
      'Áp lực hôm nay [ngừng 0.6s] chính là lớp áo giáp cho bạn của *ngày mai*.',
      'Thở thật sâu, lau nước mắt đi, rồi *bước tiếp* nhẹ nhàng thôi.',
    ],
  },
  {
    id: 'q-solo-focus',
    topic: 'discipline',
    title: 'Đừng so sánh đường đi',
    hook: 'MỖI NGƯỜI CÓ MỘT MÚI GIỜ RIÊNG',
    author: '— Khuyết danh',
    lines: [
      'Đừng nhìn tốc độ của người khác rồi tự *hoài nghi* bước chân mình.',
      'Cây tre mất bốn năm chỉ để *cắm rễ* [ngừng 0.6s] trước khi vươn cao thần tốc.',
      'Cứ *kiên trì* vun đắp mỗi ngày, mùa hoa của bạn nhất định sẽ tới.',
    ],
  },
  {
    id: 'q-people-circle',
    topic: 'relationships',
    title: 'Ít bạn nhưng chất lượng',
    hook: 'CÀNG LỚN, VÒNG TRÒN QUAN HỆ CÀNG THU HẸP',
    author: '— Góc nhìn trưởng thành',
    lines: [
      'Không phải bạn trở nên *lạnh lùng*, mà là bạn đã hiểu giá trị của bình yên.',
      'Thà một mình *tĩnh lặng* còn hơn ở giữa đám đông mà thấy cô đơn.',
      'Giữ lại bên cạnh những người *chân thành*, thế là đủ cho một đời.',
    ],
  },
  {
    id: 'q-mindset-perspective',
    topic: 'mindset',
    title: 'Đổi góc nhìn, đổi vận mệnh',
    hook: 'ĐỌC CHẬM LẠI 10 GIÂY ĐỂ TỈNH NGỘ',
    author: '— Đạo lý sống',
    lines: [
      'Chín mươi phần trăm nỗi buồn đến từ việc *nghĩ quá nhiều* về chuyện chưa xảy ra.',
      'Chuyện đã qua không thể sửa, chuyện chưa tới đừng *lo âu* [ngừng 0.6s].',
      'Sống trọn vẹn cho *hiện tại* chính là cách đối đãi tốt nhất với chính mình.',
    ],
  },
  {
    id: 'q-wealth-patience',
    topic: 'wealth',
    title: 'Tích lũy chậm mà chắc',
    hook: 'MUỐN GIÀU BỀN VỮNG PHẢI BIẾT CHỜ ĐỢI',
    author: '— Kinh nghiệm sống',
    lines: [
      'Mọi con đường *làm giàu* quá nhanh thường đi kèm cái giá rất đắt.',
      'Nâng cấp *năng lực* bản thân mới là khoản đầu tư không bao giờ lỗ.',
      'Khi bạn đủ *giỏi*, cơ hội và tiền bạc sẽ tự tìm đến bạn.',
    ],
  },
  {
    id: 'q-top6-long-distance',
    topic: 'relationships',
    title: '6 cảm giác chỉ người yêu xa mới hiểu',
    hook: '6 CẢM GIÁC CHỈ NGƯỜI YÊU XA MỚI HIỂU',
    author: '— Góc Yêu Xa',
    lines: [
      'Nhớ phát điên nhưng chỉ gặp nhau qua *màn hình*.',
      'Cãi nhau xong không có *cái ôm* nào giảng hòa.',
      'Nhìn người ta tay trong tay đi dạo mà chỉ biết *tủi thân* một mình.',
      'Mọi lời yêu thương đều phải gói gọn trong vài dòng *tin nhắn* đêm muộn.',
      'Chỉ mong một lần *ốm đau* có người chạy sang bên cạnh.',
      'Đếm từng *ngày* trên lịch chỉ để chờ một cái hẹn gặp lại ngắn ngủi.',
    ],
  },
  {
    id: 'q-top5-love-signs',
    topic: 'relationships',
    title: '5 dấu hiệu người ấy yêu thật lòng',
    hook: '5 DẤU HIỆU NGƯỜI ẤY YÊU BẠN THẬT LÒNG',
    author: '— Góc Tình Yêu',
    lines: [
      'Họ luôn dành *thời gian* cho bạn dù lịch trình có bận rộn đến đâu.',
      'Họ nhớ những chi tiết *nhỏ nhặt* mà chính bạn cũng vô tình quên mất.',
      'Khi cãi vã, họ chọn *hạ cái tôi* xuống thay vì nói lời làm bạn tổn thương.',
      'Mọi kế hoạch tương lai của họ luôn có *bóng dáng* của bạn ở trong đó.',
      'Ở bên cạnh họ, bạn được làm *chính mình* mà không cần gồng gánh.',
    ],
  },
  {
    id: 'q-top8-love-mistakes',
    topic: 'relationships',
    title: '8 sai lầm khiến tình yêu tan vỡ',
    hook: '8 SAI LẦM KHIẾN TÌNH YÊU DỄ TAN VỠ NHẤT',
    author: '— Tâm Lý Tình Yêu',
    lines: [
      'Hy sinh quá mức đến mức đánh mất luôn *giá trị* và bản sắc riêng.',
      'Im lặng chịu đựng rồi kỳ vọng đối phương phải tự *đoán ý* mình.',
      'Lôi chuyện quá khứ ra *trách móc* mỗi khi cả hai có bất đồng nhỏ.',
      'Kiểm soát chặt chẽ khiến tình yêu biến thành một *chiếc lồng* ngột ngạt.',
      'So sánh người thương của mình với những *hình mẫu* hào nhoáng trên mạng.',
      'Luôn muốn phân định *thắng thua* thay vì cùng nhau gỡ rối vấn đề.',
      'Xem sự *tử tế* và nhường nhịn của đối phương là điều hiển nhiên.',
      'Quên mất những lời *cảm ơn* và cử chỉ dịu dàng như ngày mới quen.',
    ],
  },
  {
    id: 'q-top10-love-truths',
    topic: 'relationships',
    title: '10 sự thật thực tế trong tình yêu',
    hook: '10 SỰ THẬT THỰC TẾ TRONG TÌNH YÊU',
    author: '— Trạm Cảm Xúc',
    lines: [
      'Người thực sự *thương bạn* sẽ không để bạn phải đoán xem họ có yêu không.',
      'Hết duyên không đáng sợ bằng việc cả hai *cố chấp* làm khổ nhau thêm.',
      'Khi một người muốn rời đi, mọi lý do *bận rộn* đều trở nên hợp lý.',
      'Tình yêu đẹp là cãi xong vẫn chọn *nắm tay* sửa lại cùng nhau.',
      'Cảm xúc đưa hai người lại gần, nhưng *tử tế* mới giữ được nhau lâu.',
      'Đừng yêu qua lời đường mật, hãy nhìn cách họ đối xử lúc bạn *khó khăn*.',
      'Sự *bình yên* khi ở cạnh một người quan trọng hơn mọi cảm giác hồi hộp.',
      'Bạn không thể *chữa lành* một trái tim không muốn thay đổi vì bạn.',
      'Yêu đúng người bạn sẽ trở nên *rực rỡ* và tự tin hơn mỗi ngày.',
      'Muốn gặp người *tử tế*, hãy trở thành phiên bản vững vàng trước tiên.',
    ],
  },
  {
    id: 'q-suy-pretending-ok',
    topic: 'suy',
    title: '6 cảm giác của người cố tỏ ra ổn',
    hook: '6 CẢM GIÁC CỦA NGƯỜI LUÔN PHẢI CỐ TỎ RA ỔN',
    author: '— Góc Tâm Trạng Suy',
    lines: [
      'Mỗi lần ai hỏi dạo này sao rồi, miệng luôn đáp rất *ổn* dù lòng rối bời.',
      'Cả ngày bận rộn cười nói với mọi người, đêm về đóng cửa mới dám *thở dài*.',
      'Nghe một bài nhạc nhẹ giữa đêm mưa bỗng thấy *sống mũi* cay cay lúc nào không hay.',
      'Có rất nhiều điều muốn tâm sự, nhưng mở danh bạ lên lại chẳng biết *gửi cho ai*.',
      'Chỉ cần một câu hỏi thăm *chân thành* bất chợt cũng đủ làm bạn suýt bật khóc.',
      'Đeo tai nghe bật nhạc thật to chỉ để át đi tiếng *suy nghĩ* ồn ào trong đầu.',
    ],
  },
  {
    id: 'q-suy-2am-overthinking',
    topic: 'suy',
    title: '5 suy nghĩ lúc 2 giờ sáng',
    hook: '5 SUY NGHĨ LÚC 2 GIỜ SÁNG AI HAY OVERTHINKING CŨNG HIỂU',
    author: '— Trạm Đêm Khuya',
    lines: [
      'Nhớ lại một câu nói *vô tình* từ tuần trước rồi tự hỏi mình có làm sai gì không.',
      'Thấy người ta trả lời tin nhắn ngắn hơn bình thường liền nghĩ họ đang *giận* mình.',
      'Đọc đi đọc lại tin nhắn ba lần trước khi bấm *gửi* chỉ vì sợ làm phiền.',
      'Tưởng tượng sẵn mười tình huống *xấu nhất* cho một chuyện sáng mai mới diễn ra.',
      'Mắt díu lại buồn ngủ lắm rồi nhưng não vẫn chạy *hết công suất* không chịu tắt.',
    ],
  },
  {
    id: 'q-suy-unrequited',
    topic: 'suy',
    title: 'Thương một người không thuộc về mình',
    hook: 'ĐAU NHẤT LÀ THƯƠNG MỘT NGƯỜI CHỈ COI MÌNH LÀ BẠN',
    author: '— Trạm Suy Đơn Phương',
    lines: [
      'Mình đứng rất gần thế giới của người ấy [ngừng 0.5s] nhưng lại chẳng có *tư cách* gì để ghen.',
      'Chủ động nhắn tin chín lần, lần thứ mười im lặng thì chẳng còn *cuộc trò chuyện* nào.',
      'Chờ mãi một câu hồi đáp trong vô vọng, hóa ra sự *im lặng* đã là câu trả lời.',
    ],
  },
  {
    id: 'q-suy-nostalgia',
    topic: 'suy',
    title: 'Người từng rất thân nay hóa người dưng',
    hook: 'BUỒN NHẤT LÀ NHỮNG NGƯỜI TỪNG RẤT THÂN NAY HÓA NGƯỜI DƯNG',
    author: '— Mùa Ký Ức',
    lines: [
      'Chẳng ai ngờ đoạn tin nhắn dài nhất ngày xưa nay lại dừng ở chữ *đã xem*.',
      'Ảnh cũ vẫn còn trong máy [ngừng 0.6s] chỉ là hai nhân vật trong ảnh chẳng còn *liên lạc*.',
      'Gặp lại nhau giữa phố đông, chỉ dám gật đầu chào như *hai người lạ* từng quen.',
    ],
  },
  {
    id: 'q-suy-mood-story',
    topic: 'suy',
    title: 'Chuyện đêm muộn trên chuyến xe cuối',
    hook: 'CHUYỆN ĐÊM MUỘN: NGỒI TRÊN CHUYẾN XE BUÝT CUỐI CÙNG VỀ NHÀ',
    author: '— Radio Tâm Trạng',
    lines: [
      'Chín giờ tối, cơn mưa phùn lất phất ngoài ô kính làm ánh đèn đường *nhòe* đi.',
      'Trên chuyến xe buýt cuối ngày chỉ còn vài người lạ đang *ngủ gật* sau giờ làm.',
      'Ai cũng đeo tai nghe [ngừng 0.6s] mang theo một câu chuyện chẳng biết *kể* cùng ai.',
      'Về đến ngõ nhỏ thấy ánh đèn hiên nhà còn sáng, lòng bỗng thấy *ấm* lạ thường.',
    ],
  },
  {
    id: 'q-suy-unfinished-love',
    topic: 'suy',
    title: '6 điều khiến tình cảm dang dở khó quên',
    hook: '6 ĐIỀU KHIẾN MỘT ĐOẠN TÌNH CẢM DANG DỞ MÃI KHÔNG QUÊN ĐƯỢC',
    author: '— Góc Dang Dở',
    lines: [
      'Cả hai vẫn còn *thương* nhau rất nhiều nhưng lại không thể tiếp tục bước chung.',
      'Những lời hứa hẹn đi cùng nhau tới mấy thành phố khác mãi mãi *nằm yên*.',
      'Chưa từng có một câu chia tay rõ ràng, chỉ là dần *im lặng* rồi xa nhau.',
      'Cả hai gặp nhau đúng lúc chưa đủ *vững vàng* để bảo vệ đoạn tình cảm ấy.',
      'Chính vì chưa từng làm tổn thương nhau nặng nề nên lòng mới *tiếc* suốt nhiều năm.',
      'Hiểu rằng có những câu chuyện đẹp nhất khi giữ nguyên sự *dang dở* ấy.',
    ],
  },
  {
    id: 'q-suy-quiet-letting-go',
    topic: 'suy',
    title: 'Buông bỏ trong lặng lẽ',
    hook: 'BUÔNG BỎ ĐAU NHẤT LÀ KHÔNG CHẶN SỐ, CHỈ LẶNG LẼ RỜI ĐI',
    author: '— Lặng Lẽ Buông Tay',
    lines: [
      'Khi còn thương, người ta sẵn sàng cãi nhau cả đêm chỉ để tìm lại *chút ấm áp*.',
      'Nhưng khi đã mệt đến tận cùng [ngừng 0.6s] người ta chọn *rời đi* trong im lặng.',
      'Không cần xóa kết bạn, không cần trách móc nặng lời, chỉ là *thôi* không nhắn nữa.',
      'Buông bỏ trong lặng lẽ là cách kết thúc *dịu dàng* nhất cho trái tim đã mỏi.',
    ],
  },
  {
    id: 'q-suy-time-nostalgia',
    topic: 'suy',
    title: 'Hoài niệm dòng chảy thời gian',
    hook: 'THỜI GIAN TRÔI NHANH ĐẾN MỨC CHƯA KỊP GIÀU ĐÃ THẤY TÓC CHA MẸ BẠC',
    author: '— Dòng Chảy Thời Gian',
    lines: [
      'Ngày bé cứ mong mau lớn thật nhanh để được tự do đi khắp *chân trời*.',
      'Nào ngờ trưởng thành rồi mới nhận ra hai chữ *ngày xưa* đắt giá đến nhường nào.',
      'Quay đầu nhìn lại, dáng cha còng xuống còn nếp nhăn nơi *khóe mắt* mẹ sâu thêm.',
      'Hãy ôm lấy hiện tại hôm nay, trước khi nó lại trở thành *hoài niệm* của ngày mai.',
    ],
  },
  {
    id: 'q-two-person-anh-em-bond',
    topic: 'two-person',
    title: 'Tâm sự 2 người: Anh & Em (Gắn kết)',
    hook: 'BÌNH YÊN NHẤT LÀ KHI ANH VÀ EM CÙNG CHUNG MỘT NHỊP THỞ',
    author: '— Tâm Sự 2 Người: Anh & Em',
    lines: [
      'Em à, giữa thế giới vội vã ngoài kia [ngừng 0.5s] anh chỉ mong cuối ngày vẫn có thể ngồi thật lâu nghe em *kể chuyện*.',
      'Anh à, em không cần những lời hứa xa xôi, chỉ cần mỗi lần quay đầu lại đều thấy ánh mắt anh *chờ đợi*.',
      'Những lúc em mệt nhoài chẳng muốn nói gì, bờ vai anh vẫn luôn ở đây làm nơi em *tựa vào* bình yên.',
      'Những ngày anh chênh vênh trước áp lực cuộc đời, bàn tay nhỏ của em lại khẽ siết chặt giữ anh *vững vàng* bước tiếp.',
      'Hạnh phúc của anh và em chẳng cần ai chứng minh [ngừng 0.6s] chỉ cần hai trái tim còn biết *lắng nghe* nhau.',
      'Đi qua bao mùa nắng mưa đổi thay, điều quý giá nhất vẫn là anh còn thương em và em vẫn chọn *ở lại* bên anh.',
    ],
  },
  {
    id: 'q-two-person-anh-di-phia-sau',
    topic: 'two-person',
    title: 'Tâm sự 2 người: Anh & Em (Lặng lẽ)',
    hook: 'EM À, ANH MỆT RỒI, VÌ ANH MÃI LÀ NGƯỜI ĐI PHÍA SAU EM',
    author: '— Tâm Sự 2 Người: Anh & Em',
    lines: [
      'Em à, anh *mệt* rồi, vì anh mãi là người luôn đi phía sau em giữa những ngày chẳng nói thành lời.',
      'Anh à, có những điều em giấu kín sau nụ cười [ngừng 0.5s] chỉ sợ nói ra lại làm lòng anh thêm *bận tâm*.',
      'Anh từng chạy theo nhịp bước của em rất lâu, còn em lại mãi mải miết nhìn về một *khoảng trời* khác.',
      'Nếu còn thương nhau đủ nhiều, xin đừng để anh phải *đoán* tâm tư của em qua những lần im lặng.',
      'Còn nếu cả hai đều đã mỏi, anh và em hãy nhẹ nhàng ngồi lại *lắng nghe* nhau thêm một lần nữa.',
    ],
  },
  {
    id: 'q-en-stoic-silence',
    topic: 'english-global',
    title: 'EN · Stoic Silence & Boundaries',
    hook: 'NOBODY TELLS YOU THIS ABOUT INNER PEACE',
    author: '— Daily Stoic Notes',
    lines: [
      'Never waste your *breath* explaining your heart to people committed to misunderstanding you.',
      'Silence at the right moment [pause 0.6s] speaks *louder* than any argument ever could.',
      'Real strength is staying *composed* when nobody is watching how hard you try.',
      'Protect your peace like a rare *treasure*, because not everyone deserves access to it.',
    ],
  },
  {
    id: 'q-en-2am-overthinking',
    topic: 'english-global',
    title: 'EN · 5 Quiet Truths at 2 AM',
    hook: 'POV: 5 QUIET TRUTHS THAT HIT AT 2 AM',
    author: '— 2 AM Journal',
    lines: [
      'You keep *replaying* an old conversation hoping to change an ending that already happened.',
      'Sometimes people grow *distant* without a fight, just one shorter reply at a time.',
      'You carry everyone else cleanly [pause 0.5s] while secretly hoping someone checks on *you*.',
      'Missing someone does not mean you should *return* to a space that broke your calm.',
      'Breathe slowly tonight—healing rarely announces itself before it *arrives*.',
    ],
  },
  {
    id: 'q-en-quiet-habits',
    topic: 'english-global',
    title: 'EN · Quiet Wealth & Discipline',
    hook: '4 SILENT HABITS OF DISCIPLINED MINDS',
    author: '— Quiet Wealth Club',
    lines: [
      'Keep your biggest *plans* private until your daily work speaks louder than promises.',
      'Show up on the ordinary *mornings* when motivation refuses to wake up with you.',
      'Measure progress against who you were *yesterday*, not against curated feeds online.',
      'True freedom is quiet mornings, clear *boundaries*, and a mind nobody can easily rattle.',
    ],
  },
  {
    id: 'q-en-two-hearts-pov',
    topic: 'english-global',
    title: 'EN · Two Hearts: Quiet Devotion',
    hook: 'TWO HEARTS: WHAT MATURE LOVE FEELS LIKE',
    author: '— Late Night Letters',
    lines: [
      'When the world feels too *heavy*, I still want to be the quiet corner where you rest.',
      'You never have to *perform* happiness around me [pause 0.5s] when your heart feels tired.',
      'Even on the quiet nights between us, I choose *patience* over walking away in pride.',
      'Love is rarely loud—mostly, it is two tired souls still reaching for each other’s *hand*.',
    ],
  },
  {
    id: 'q-en-unspoken-rules',
    topic: 'english-global',
    title: 'EN · Unspoken Rules After 25',
    hook: 'UNPOPULAR TRUTH ABOUT OUTGROWING PEOPLE',
    author: '— Modern Clarity',
    lines: [
      'Outgrowing an old circle hurts only until you notice how *calm* your mornings feel.',
      'Watch how people treat you when you have *nothing* to offer them in return.',
      'Not every closed door is a loss [pause 0.6s]—some doors are quiet *protection*.',
      'Keep your circle *small*, your standards steady, and your words deliberate.',
    ],
  },
];

export type ReadingPaceLevel = 'comfortable' | 'brisk' | 'too-fast';

export interface SceneReadingPaceItem {
  sceneIndex: number;
  wordCount: number;
  charCount: number;
  durationSec: number;
  wordsPerSec: number;
  wordsPerMin: number;
  level: ReadingPaceLevel;
  suggestion: string | null;
}

export interface ReadingPaceSummary {
  items: SceneReadingPaceItem[];
  tooFastCount: number;
  briskCount: number;
  averageWps: number;
  averageWpm: number;
  isEnglish: boolean;
}

export function analyzeScenesReadingPace(
  scenes: SceneItem[],
  options: { isEnglish?: boolean } = {}
): ReadingPaceSummary {
  const isEnglish =
    options.isEnglish !== undefined
      ? options.isEnglish
      : detectScriptIsPredominantlyEnglish(
          '',
          scenes.map((sc) => sc.text)
        );

  const items: SceneReadingPaceItem[] = scenes.map((sc) => {
    const cleanText = sc.text.trim();
    const wordCount =
      sc.words.length > 0
        ? sc.words.length
        : cleanText
        ? cleanText.split(/\s+/).filter(Boolean).length
        : 0;
    const charCount = cleanText.length;
    const durationSec = Math.max(0.5, sc.duration || sc.audioDuration || 1);
    const wordsPerSec = Number((wordCount / durationSec).toFixed(2));
    const wordsPerMin = Math.round(wordsPerSec * 60);

    let level: ReadingPaceLevel = 'comfortable';
    let suggestion: string | null = null;

    if (isEnglish) {
      if (wordCount > 17 || wordsPerSec > 4.2) {
        level = 'too-fast';
        suggestion =
          wordCount > 17
            ? `Long line (${wordCount} words) — split into 2 scenes for easy reading`
            : `Fast pace (${wordsPerMin} WPM) — target 130–160 WPM`;
      } else if (wordCount > 13 || wordsPerSec > 3.3) {
        level = 'brisk';
        suggestion = `Brisk pace (${wordsPerMin} WPM) — consider adding [pause 0.6s]`;
      }
    } else {
      if (wordCount > 19 || wordsPerSec > 4.8) {
        level = 'too-fast';
        suggestion =
          wordCount > 19
            ? `Câu dài (${wordCount} chữ) — nên tách làm 2 cảnh để dễ đọc`
            : `Tốc độ ${wordsPerSec.toFixed(1)} chữ/s — hơi nhanh cho mắt đọc`;
      } else if (wordCount > 15 || wordsPerSec > 3.8) {
        level = 'brisk';
        suggestion = 'Nhịp khá nhanh — có thể thêm [ngừng 0.6s]';
      }
    }

    return {
      sceneIndex: sc.index,
      wordCount,
      charCount,
      durationSec,
      wordsPerSec,
      wordsPerMin,
      level,
      suggestion,
    };
  });

  const tooFastCount = items.filter((it) => it.level === 'too-fast').length;
  const briskCount = items.filter((it) => it.level === 'brisk').length;
  const avg =
    items.length > 0
      ? Number(
          (
            items.reduce((acc, it) => acc + it.wordsPerSec, 0) / items.length
          ).toFixed(2)
        )
      : 0;
  const averageWpm =
    items.length > 0
      ? Math.round(
          items.reduce((acc, it) => acc + it.wordsPerMin, 0) / items.length
        )
      : 0;

  return {
    items,
    tooFastCount,
    briskCount,
    averageWps: avg,
    averageWpm,
    isEnglish,
  };
}

/**
 * Splits a single long script line cleanly into 2 shorter lines while preserving
 * Vietnamese | English bilingual structure if present.
 */
export function splitOverlongLine(rawLine: string): [string, string] | null {
  const trimmed = rawLine.trim();
  if (!trimmed) return null;

  const pipeIdx = trimmed.indexOf('|');
  const viPart = (pipeIdx >= 0 ? trimmed.slice(0, pipeIdx) : trimmed).trim();
  const enPart = pipeIdx >= 0 ? trimmed.slice(pipeIdx + 1).trim() : '';

  const splitSingle = (text: string): [string, string] | null => {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length < 6) return null;

    // Try natural punctuation near the middle (30%..70%)
    const midChar = text.length / 2;
    let bestBreak = -1;
    let bestDist = Infinity;
    for (let i = Math.floor(text.length * 0.28); i <= Math.ceil(text.length * 0.72); i++) {
      const ch = text[i];
      if (ch === ',' || ch === ';' || ch === '—' || ch === '.') {
        const dist = Math.abs(i - midChar);
        if (dist < bestDist) {
          bestDist = dist;
          bestBreak = i + 1;
        }
      }
    }
    if (bestBreak > 0) {
      const left = text.slice(0, bestBreak).replace(/[,;—]+$/, '').trim();
      const right = text.slice(bestBreak).trim();
      if (left.length > 0 && right.length > 0) {
        return [left, right];
      }
    }

    const half = Math.ceil(words.length / 2);
    return [words.slice(0, half).join(' '), words.slice(half).join(' ')];
  };

  const viSplit = splitSingle(viPart);
  if (!viSplit) return null;

  if (!enPart) {
    return viSplit;
  }
  const enSplit = splitSingle(enPart);
  if (!enSplit) {
    return [`${viSplit[0]} | ${enPart}`, viSplit[1]];
  }
  return [`${viSplit[0]} | ${enSplit[0]}`, `${viSplit[1]} | ${enSplit[1]}`];
}

export interface CuratedStyleCombo {
  id: string;
  label: string;
  patch: Partial<ViralSettings>;
}

export const CURATED_STYLE_COMBOS: CuratedStyleCombo[] = [
  {
    id: 'warm-philosopher',
    label: 'Trầm Ấm Triết Lý',
    patch: {
      colorMood: 'vintage-amber',
      atmosphereEffect: 'golden-dust',
      layoutMode: 'fullscreen',
      subtitlePreset: 'gold-serif',
      subtitleBoxStyle: 'none',
      hookStyle: 'capcut-dark-gold',
      progressBarStyle: 'gold-bottom',
      visualizerEnabled: true,
      visualizerStyle: 'bars',
    },
  },
  {
    id: 'noir-awakening',
    label: 'Đen Trắng Tỉnh Ngộ',
    patch: {
      colorMood: 'noir-bw',
      atmosphereEffect: 'rain',
      layoutMode: 'blur-frame',
      subtitlePreset: 'tiktok-bold',
      subtitleBoxStyle: 'dark-pill',
      hookStyle: 'capcut-white-pill',
      progressBarStyle: 'white-bottom',
      visualizerEnabled: true,
      visualizerStyle: 'wave',
    },
  },
  {
    id: 'editorial-magazine',
    label: 'Thẻ Tạp Chí Sâu Lắng',
    patch: {
      colorMood: 'matte-film',
      atmosphereEffect: 'none',
      layoutMode: 'quote-card',
      subtitlePreset: 'minimal-calm',
      subtitleBoxStyle: 'none',
      hookStyle: 'capcut-serif-quote',
      authorAttributionEnabled: true,
      progressBarStyle: 'gold-bottom',
      visualizerEnabled: false,
    },
  },
  {
    id: 'golden-sunset-viral',
    label: 'Hoàng Hôn Chữa Lành',
    patch: {
      colorMood: 'golden-sunset',
      atmosphereEffect: 'golden-dust',
      layoutMode: 'fullscreen',
      subtitlePreset: 'gold-serif',
      subtitleBoxStyle: 'frost-glass',
      hookStyle: 'capcut-clean-serif',
      progressBarStyle: 'gold-bottom',
      visualizerEnabled: true,
      visualizerStyle: 'wave',
    },
  },
  {
    id: 'lonely-rain-teal',
    label: 'Đêm Mưa Tâm Trạng',
    patch: {
      colorMood: 'moody-teal',
      atmosphereEffect: 'rain',
      layoutMode: 'fullscreen',
      subtitlePreset: 'minimal-calm',
      subtitleBoxStyle: 'dark-pill',
      hookStyle: 'capcut-white-shadow',
      progressBarStyle: 'red-top',
      visualizerEnabled: true,
      visualizerStyle: 'bars',
    },
  },
  {
    id: 'us-minimal-noir',
    label: 'US Editorial Minimal (Global)',
    patch: {
      colorMood: 'matte-film',
      atmosphereEffect: 'none',
      layoutMode: 'fullscreen',
      subtitlePreset: 'minimal-calm',
      subtitleBoxStyle: 'none',
      hookStyle: 'capcut-clean-serif',
      authorAttributionEnabled: true,
      progressBarStyle: 'white-bottom',
      visualizerEnabled: false,
    },
  },
];

export function pickRandomCuratedStyleCombo(
  currentSettings: Pick<
    ViralSettings,
    'colorMood' | 'layoutMode' | 'subtitlePreset' | 'hookStyle'
  >,
  rngValue = Math.random()
): CuratedStyleCombo {
  const candidates = CURATED_STYLE_COMBOS.filter(
    (c) =>
      !(
        c.patch.colorMood === currentSettings.colorMood &&
        c.patch.layoutMode === currentSettings.layoutMode &&
        c.patch.subtitlePreset === currentSettings.subtitlePreset
      )
  );
  const pool = candidates.length > 0 ? candidates : CURATED_STYLE_COMBOS;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rngValue * pool.length)));
  return pool[idx];
}

export function serializeChannelPresetJson(preset: ChannelPreset): string {
  return JSON.stringify(
    {
      format: 'daoly-channel-preset-v1',
      name: preset.name,
      ttsRate: preset.ttsRate,
      ttsPitch: preset.ttsPitch,
      selectedBgmId: preset.selectedBgmId,
      settings: preset.settings,
      exportedAt: preset.updatedAt,
    },
    null,
    2
  );
}

export function parseChannelPresetJson(
  rawJson: string,
  fallbackSettings: ViralSettings
): ChannelPreset | null {
  try {
    const parsed = JSON.parse(rawJson) as {
      format?: unknown;
      name?: unknown;
      ttsRate?: unknown;
      ttsPitch?: unknown;
      selectedBgmId?: unknown;
      settings?: Partial<ViralSettings>;
    };
    if (!parsed || typeof parsed !== 'object' || !parsed.settings || typeof parsed.settings !== 'object') {
      return null;
    }
    const name =
      typeof parsed.name === 'string' && parsed.name.trim()
        ? parsed.name.trim().slice(0, 60)
        : `Kênh nhập ${new Date().toLocaleDateString('vi-VN')}`;
    const ttsRate =
      typeof parsed.ttsRate === 'number' && parsed.ttsRate >= 0.5 && parsed.ttsRate <= 2
        ? parsed.ttsRate
        : 0.94;
    const ttsPitch =
      typeof parsed.ttsPitch === 'number' && parsed.ttsPitch >= 0.5 && parsed.ttsPitch <= 2
        ? parsed.ttsPitch
        : 0.95;
    const selectedBgmId =
      typeof parsed.selectedBgmId === 'string' && parsed.selectedBgmId.trim()
        ? parsed.selectedBgmId
        : 'builtin-piano';

    return {
      name,
      ttsRate,
      ttsPitch,
      selectedBgmId,
      settings: {
        ...fallbackSettings,
        ...parsed.settings,
      },
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

/**
 * Computes deterministic normalized equalizer bar values [0.08..1.0] for any timestamp
 * so the Audio Visualizer animates smoothly both in live preview and offline 30fps export.
 */
export function computeVisualizerFrameValues(options: {
  timeSec: number;
  activeScene: SceneItem | null;
  hasBgm: boolean;
  barCount?: number;
}): number[] {
  const { timeSec, activeScene, hasBgm, barCount = 20 } = options;
  const count = Math.max(4, Math.min(48, Math.round(barCount)));

  const speaking = Boolean(
    activeScene &&
      activeScene.words.some((w) => timeSec >= w.start && timeSec <= w.end)
  );
  const inSceneBody = Boolean(
    activeScene &&
      timeSec >= activeScene.startTime &&
      timeSec <= activeScene.startTime + activeScene.audioDuration
  );

  const baseFloor = speaking ? 0.24 : inSceneBody ? 0.14 : hasBgm ? 0.12 : 0.08;
  const energyGain = speaking ? 0.72 : inSceneBody ? 0.36 : hasBgm ? 0.28 : 0.12;

  const bars: number[] = [];
  const center = (count - 1) / 2;
  for (let i = 0; i < count; i++) {
    const distFromCenter = Math.abs(i - center) / Math.max(1, center);
    const bellShape = 1 - distFromCenter * 0.42;
    const waveA = Math.sin(timeSec * 7.4 + i * 0.68);
    const waveB = Math.cos(timeSec * 11.2 - i * 1.15);
    const beat = 0.5 + 0.3 * waveA + 0.2 * waveB;
    const val = Math.max(0.08, Math.min(1, baseFloor + energyGain * bellShape * beat));
    bars.push(Number(val.toFixed(3)));
  }
  return bars;
}
