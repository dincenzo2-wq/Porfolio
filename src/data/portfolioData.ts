import reelSaigonNeon from '../assets/images/reel_saigon_neon_1794581940924.jpg';
import reelHighlandMist from '../assets/images/reel_highland_mist_1794581940559.jpg';
import reelMonochromeStage from '../assets/images/reel_monochrome_stage_1794581942937.jpg';
import reelDesertSilhouette from '../assets/images/reel_desert_silhouette_1794581941944.jpg';
import projectAtelierGlass from '../assets/images/project_atelier_glass_1794581943445.jpg';
import directorPortrait from '../assets/images/director_portrait_1794581943181.jpg';
import frameCrimsonStage from '../assets/images/frame_crimson_stage_1794594695664.jpg';
import frameDuskMotion from '../assets/images/frame_dusk_motion_1794594695412.jpg';
import frameTwilightSmile from '../assets/images/frame_twilight_smile_1794594694410.jpg';
import frameAmberProfile from '../assets/images/frame_amber_profile_1794594695410.jpg';
import frameDoorwaySunbeam from '../assets/images/frame_doorway_sunbeam_1794594695283.jpg';

import type {
  AgencyServiceItem,
  EducationItem,
  ExperienceItem,
  PortfolioProject,
  ProjectCategory,
  SoftwareToolItem,
} from '../types/portfolio';

export const ARTIST_PROFILE = {
  fullName: 'TRẦN QUỐC VINH',
  shortMark: 'Quốc Vinh',
  roleTitle: 'VIDEOGRAPHER · VIDEO EDITOR',
  location: 'TP. Hồ Chí Minh',
  portraitUrl: directorPortrait,
  positioning:
    'Chuyên quay phim và dựng phim thực chiến cho sự kiện, thương hiệu và nội dung mạng xã hội tại TP.HCM.',
  bioDetail:
    'Tập trung vào bố cục khung hình rõ ràng, nhịp dựng chắc tay và tiến độ bàn giao đúng hẹn. Nhận quay trực tiếp tại TP.HCM hoặc nhận source dựng từ xa (Remote) chuẩn ngang 16:9 và dọc 9:16.',
  email: 'dincenzo2@gmail.com',
  phone: '[Số Zalo thực tế]',
  zalo: '[Số Zalo thực tế]',
  telegram: '@quocvinhfilm',
  behance: 'behance.net/quocvinhfilm',
  vimeo: 'vimeo.com/quocvinhfilm',
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Tất cả',
  'TVC',
  'Social 9:16',
  'Motion',
  'Event Recap',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'pepsi-summer',
    title: 'Pepsi Electric Blue — Summer Launch',
    clientOrAgency: 'Dentsu Redder · PepsiCo Vietnam',
    category: 'TVC',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-8',
    year: '2025',
    duration: '00:45',
    deliverableRole: 'Quay phim & Dựng phim',
    coverImage: reelSaigonNeon,
    videoUrl: '/videos/dem-khong-ngu.mp4',
    galleryImages: [reelSaigonNeon, frameCrimsonStage, frameAmberProfile],
    agencyBrief:
      'Quay và dựng video ra mắt dòng sản phẩm mới với nhịp cắt nhanh, tận dụng ánh sáng hiện trường hiện đại.',
  },
  {
    id: 'vinfast-vf7',
    title: 'VinFast VF7 — Sắc Màu Đô Thị',
    clientOrAgency: 'Havas Vietnam · VinFast',
    category: 'Social 9:16',
    aspectRatio: '9:16',
    gridSpan: 'col-span-12 sm:col-span-6 md:col-span-4',
    year: '2025',
    duration: '00:30',
    deliverableRole: 'Dựng phim 9:16',
    coverImage: reelDesertSilhouette,
    videoUrl: '/videos/chuyen-xe-cuoi-ngay.mp4',
    galleryImages: [reelDesertSilhouette, frameDuskMotion, frameDoorwaySunbeam],
    agencyBrief:
      'Dựng video ngắn chuẩn tỷ lệ 9:16 tối ưu cho TikTok và Reels, nhấn mạnh nhịp chuyển cảnh mượt và thông điệp rõ ràng.',
  },
  {
    id: 'genz-street-energy',
    title: 'Gen Z Energy — Sound of Street',
    clientOrAgency: 'Ogilvy Vietnam · Heineken Silver',
    category: 'Social 9:16',
    aspectRatio: '9:16',
    gridSpan: 'col-span-12 sm:col-span-6 md:col-span-4',
    year: '2025',
    duration: '00:25',
    deliverableRole: 'Dựng phim 9:16',
    coverImage: reelMonochromeStage,
    videoUrl: '/videos/nhip-be-tong.mp4',
    galleryImages: [reelMonochromeStage, frameCrimsonStage, reelSaigonNeon],
    agencyBrief:
      'Dựng theo nhịp nhạc sôi động, cắt chuyển cảnh đúng beat tạo cảm giác cuốn hút trên các nền tảng video ngắn.',
  },
  {
    id: 'atelier-lang',
    title: 'Atelier Lặng — Nghệ Thuật Thủy Tinh',
    clientOrAgency: 'Studio 09 · Thương hiệu Thủ công Mỹ nghệ',
    category: 'TVC',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-8',
    year: '2025',
    duration: '01:15',
    deliverableRole: 'Quay phim & Dựng phim',
    coverImage: projectAtelierGlass,
    videoUrl: '/videos/thuy-tinh-nang-chieu.mp4',
    galleryImages: [projectAtelierGlass, frameAmberProfile, frameDoorwaySunbeam],
    agencyBrief:
      'Quay cận cảnh sản phẩm với ánh sáng tự nhiên và chuyển động máy mượt mà, dựng thành phim giới thiệu thương hiệu.',
  },
  {
    id: 'techfest-kinetic',
    title: 'Techfest Vietnam — Kinetic Identity',
    clientOrAgency: 'VNG Games & Tech In Asia',
    category: 'Motion',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-6',
    year: '2024',
    duration: '00:40',
    deliverableRole: 'Motion Graphics 2D · Typography động',
    coverImage: frameDuskMotion,
    videoUrl: '/videos/dusk-motion.mp4',
    agencyBrief:
      'Thiết kế gói intro/outro, lower-thirds và chữ động phục vụ chuỗi livestream và sự kiện công nghệ trực tuyến.',
  },
  {
    id: 'highland-brand',
    title: 'Highland Mist — Triền Núi Cao Nguyên',
    clientOrAgency: 'T&A Ogilvy · Tourism Campaign',
    category: 'TVC',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-6',
    year: '2024',
    duration: '01:30',
    deliverableRole: 'Quay phim chính & Colorist',
    coverImage: reelHighlandMist,
    videoUrl: '/videos/mua-gio-nguoc.mp4',
    agencyBrief:
      'Ghi hình đại cảnh phong cảnh kết hợp chân dung nghệ nhân bản địa, chỉnh màu chuẩn cinematic tôn trọng thiên nhiên.',
  },
  {
    id: 'lofficiel-autumn',
    title: "L'OFFICIEL Autumn Glow — Fashion Reel",
    clientOrAgency: "L'OFFICIEL Vietnam · Fashion House",
    category: 'Social 9:16',
    aspectRatio: '9:16',
    gridSpan: 'col-span-12 sm:col-span-6 md:col-span-4',
    year: '2024',
    duration: '00:30',
    deliverableRole: 'Dựng Fashion Reel 9:16 & Color Grading',
    coverImage: frameTwilightSmile,
    videoUrl: '/videos/twilight-smile.mp4',
    agencyBrief:
      'Video ngắn thời trang cao cấp với tông màu ấm, dựng nhịp nhàng tôn vinh chất liệu trang phục cho chiến dịch Thu-Đông.',
  },
  {
    id: 'tiger-remix-recap',
    title: 'Tiger Remix Live — Aftermovie Recap',
    clientOrAgency: 'Vibe Nation · Tiger Beer Vietnam',
    category: 'Event Recap',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-8',
    year: '2024',
    duration: '01:45',
    deliverableRole: 'Dựng Recap sân khấu & Audio Sync',
    coverImage: frameCrimsonStage,
    videoUrl: '/videos/crimson-stage.mp4',
    agencyBrief:
      'Ghi hình đa góc máy tại đại nhạc hội 30.000 khán giả, dựng bản aftermovie năng lượng cao xuất xưởng ngay trong 24h.',
  },
];

export const AGENCY_SERVICES: AgencyServiceItem[] = [
  {
    id: 'service-shoot',
    index: '01',
    title: 'Chỉ Quay phim (Shooting)',
    tagline: 'Linh hoạt theo buổi / ngày, bàn giao source gọn gàng',
    description:
      'Ghi hình trực tiếp tại TP.HCM với bộ thiết bị gọn nhẹ, chủ động bố cục, ánh sáng cơ bản và thu âm hiện trường rõ nét.',
    deliverables: [
      'Quay sự kiện, sản phẩm, phỏng vấn & video ngắn',
      'Setup máy quay, gimbal chống rung & micro không dây',
      'Bàn giao toàn bộ source gốc phân loại rõ ràng',
      'Phối hợp linh hoạt theo kịch bản hoặc ekip có sẵn',
    ],
    timeline: 'Nửa ngày – 1 ngày quay',
    startingPrice: 'Báo giá theo buổi',
    sampleImages: [reelSaigonNeon, projectAtelierGlass],
  },
  {
    id: 'service-edit',
    index: '02',
    title: 'Chỉ Dựng phim (Editing)',
    tagline: 'Nhận source từ xa (Remote), dựng chắc nhịp',
    description:
      'Biến source quay thô thành video hoàn chỉnh có nhịp điệu rõ ràng, âm thanh sạch và tối ưu đúng tỷ lệ nền tảng đăng tải.',
    deliverables: [
      'Trả bản dựng nháp (Offline cut) trong 24–48 giờ',
      'Cắt dựng nhịp điệu, ghép nhạc, SFX & phụ đề cơ bản',
      'Xuất chuẩn ngang 16:9 (YouTube) & dọc 9:16 (TikTok/Reels)',
      'Hỗ trợ 2 vòng chỉnh sửa theo góp ý thực tế',
    ],
    timeline: '2 – 4 ngày',
    startingPrice: 'Báo giá theo độ dài',
    sampleImages: [reelDesertSilhouette, reelMonochromeStage],
  },
  {
    id: 'service-full',
    index: '03',
    title: 'Quay & Dựng trọn gói',
    tagline: 'Một đầu mối từ lúc bấm máy đến file thành phẩm',
    description:
      'Giải pháp trọn gói giúp bạn tiết kiệm thời gian trao đổi: cùng thống nhất ý tưởng, trực tiếp đi quay và hoàn thiện dựng phim.',
    deliverables: [
      'Tư vấn góc quay & danh sách cảnh quay (Shotlist)',
      'Ghi hình trực tiếp đầy đủ thiết bị cơ bản',
      'Dựng hoàn thiện, ghép nhạc, text & cân chỉnh sáng màu',
      'Bàn giao 1 bản Master 4K + phiên bản cắt dọc 9:16',
    ],
    timeline: '3 – 7 ngày',
    startingPrice: 'Báo giá theo dự án',
    sampleImages: [frameCrimsonStage, reelHighlandMist],
  },
];

export const STUDIO_SOFTWARE_TOOLS: SoftwareToolItem[] = [
  {
    id: 'davinci',
    name: 'DaVinci Resolve Studio',
    shortName: 'DaVinci',
    discipline: 'Chỉnh màu & Dựng phim',
    brandColor: '#E63946',
    bgColor: '#FFF5F5',
    borderColor: '#FED7D7',
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    shortName: 'Ae',
    discipline: 'Motion Graphics & VFX',
    brandColor: '#9999FF',
    bgColor: '#F5F5FF',
    borderColor: '#E2E2FE',
  },
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    shortName: 'Ps',
    discipline: 'Key Visual & Retouching',
    brandColor: '#31A8FF',
    bgColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  {
    id: 'illustrator',
    name: 'Adobe Illustrator',
    shortName: 'Ai',
    discipline: 'Vector Assets & Typography',
    brandColor: '#FF9A00',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  {
    id: 'capcut',
    name: 'CapCut Desktop / Pro',
    shortName: 'CapCut',
    discipline: 'Dựng nhanh Social 9:16',
    brandColor: '#00C896',
    bgColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
];

export const EXPERIENCE_MILESTONES: ExperienceItem[] = [
  {
    id: 'exp-current',
    period: '2024 – Nay',
    role: 'Videographer & Video Editor (Freelance)',
    companyOrClients: 'Thương hiệu, Agency & Khách hàng tại TP.HCM',
    scope: 'Nhận quay trực tiếp và dựng video sự kiện, doanh nghiệp, sản phẩm và chuỗi video ngắn 9:16 cho mạng xã hội.',
  },
  {
    id: 'exp-studio09',
    period: '2022 – 2024',
    role: 'Quay phim & Dựng phim · Studio 09',
    companyOrClients: 'Studio 09 Production',
    scope: 'Tham gia quay hiện trường, quản lý source đa máy và dựng hoàn thiện các dự án quảng cáo, sự kiện và phóng sự.',
  },
  {
    id: 'exp-producer',
    period: '2020 – 2022',
    role: 'Video Editor & Content Videographer',
    companyOrClients: 'Digital Media Agency',
    scope: 'Quay dựng trọn gói video truyền thông mạng xã hội, setup ánh sáng cơ bản và trả bản dựng nhanh trong 24–48h.',
  },
];

export const EDUCATION_MILESTONES: EducationItem[] = [
  {
    id: 'edu-bachelor',
    period: '2018 – 2022',
    degree: 'Cử nhân Thiết kế Đồ họa & Truyền thông Đa phương tiện',
    institution: 'Chuyên ngành Thiết kế & Truyền thông',
    description: 'Nền tảng bố cục khung hình, nhịp điệu cắt dựng thị giác và tư duy kể chuyện thương mại.',
  },
  {
    id: 'edu-cert',
    period: '2022',
    degree: 'Chứng chỉ Chuyên nghiệp DaVinci Resolve Colorist',
    institution: 'Blackmagic Design Certified Training',
    description: 'Thực hành Color Management, ACES workflow và cân chỉnh màu sắc DaVinci Resolve chuẩn broadcast.',
  },
];
